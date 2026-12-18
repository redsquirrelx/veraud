#!/usr/bin/env python3
"""Sanea rutas personales y nombres demasiado largos de los artefactos de tests/agents.

Idempotente: una segunda pasada no encuentra nada que cambiar. No ejecuta agentes
ni pruebas: solo renombra archivos/directorios ya generados y actualiza las
referencias de texto que apuntan a ellos (ledger, registros, manifests, informes).

Se ejecuta dentro del pipeline (después de enriquecer métricas y antes de
construir el informe) para que las corridas futuras también nazcan limpias.

Uso (desde agent-server):
    uv run python ../tests/agents/scripts/clean-artifact-paths.py --dry-run
    uv run python ../tests/agents/scripts/clean-artifact-paths.py
"""

import argparse
import os
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
AGENTS_ROOT = HERE.parent
REPO_ROOT = AGENTS_ROOT.parents[1]
HOME = Path.home()

SHORT_REPOSITORY_ID = "Cesar-Sanchez-sof/Polleria"
SUITES = ["maintainability", "architecture-context", "finding-test-generation", "testability-probe"]
TEXT_SUFFIXES = {".json", ".jsonl", ".md", ".log", ".txt", ".py", ".ts", ".tsx", ".js", ".mjs", ".yaml", ".yml", ".csv"}
SKIP_PARTS = {"local-llm-simulado", "fixtures", "__pycache__", ".venv", "node_modules"}

# Directorio legado de suite de probe: testability-probe-<slug personal>-<stamp>-<hash>
LEGACY_DIR = re.compile(r"^testability-probe-(?P<slug>.+)-(?P<stamp>\d{8}T\d{9,}Z)-(?P<hash>[0-9a-f]{8})$")
# Archivo de test de probe: test_<uuid>_<secuencia>.<ext>
LONG_TEST = re.compile(r"^test_(?P<finding>[0-9a-f]{8})_[0-9a-f]{4}_[0-9a-f]{4}_[0-9a-f]{4}_[0-9a-f]{12}_(?P<seq>\d+)\.(?P<ext>test\.tsx|py)$")
# Log de ejecución de probe con slug personal: probe-<slug>-<epoch>-execution-log.jsonl
LONG_LOG = re.compile(r"^probe-c_users_.+?-(?P<stamp>\d+)-execution-log\.jsonl$")
# suite_id legado: probe-<slug personal>-<uuid8>
LEGACY_SUITE_ID = re.compile(r"(probe-c--users-[a-z0-9-]+?)-([0-9a-f]{8})")


def slug(text, limit=40):
    value = "".join(ch if ch.isalnum() else "-" for ch in (text or "repo")).strip("-").lower() or "repo"
    return value[:limit]


def is_text(path):
    return path.is_file() and path.suffix.lower() in TEXT_SUFFIXES and not any(part in SKIP_PARTS for part in path.parts)


def discover():
    """Mapa de renombrados: directorios de suite y archivos de test largos."""
    dir_renames = {}
    file_renames = {}
    for suite in SUITES:
        root = AGENTS_ROOT / suite
        if not root.exists():
            continue
        for path in root.rglob("testability-probe-*"):
            if not path.is_dir():
                continue
            match = LEGACY_DIR.match(path.name)
            # Solo el slug personal heredado (contiene la ruta del usuario), no el del repo.
            if match and ("users" in match["slug"] or match["slug"].startswith("c_")):
                dir_renames[path] = path.with_name(f"testability-probe-{match['stamp']}-{match['hash']}")
        for path in root.rglob("*"):
            if not path.is_file():
                continue
            match = LONG_TEST.match(path.name)
            if match:
                file_renames[path] = path.with_name(f"test_{match['seq']}-{match['finding']}.{match['ext']}")
                continue
            match = LONG_LOG.match(path.name)
            if match:
                file_renames[path] = path.with_name(f"probe-{match['stamp']}-execution-log.jsonl")
    targets = list(dir_renames.values()) + list(file_renames.values())
    if len(targets) != len(set(targets)):
        raise SystemExit("Colisión de nombres al renombrar: abortado sin cambios.")
    return dir_renames, file_renames


def build_rules(dir_renames, file_renames):
    rules = []
    old_repo = HOME / "Desktop" / "Taller" / "veraud" / "appdata" / "workspace" / "1373928788-Cesar-Sanchez-sof-Polleria"
    for variant in (str(old_repo), str(old_repo).replace("\\", "/"), str(old_repo).replace("\\", "\\\\")):
        rules.append((variant, SHORT_REPOSITORY_ID, "repository_id absoluto"))
    temp = HOME / "AppData" / "Local" / "Temp"
    for variant in (str(temp), str(temp).replace("\\", "/"), str(temp).replace("\\", "\\\\")):
        rules.append((variant, "%TEMP%", "temporal del sistema"))
    # Primero las variantes con separador (dejan la ruta relativa) y al final la raíz sola.
    rules.append((str(REPO_ROOT) + "\\", "", "raíz del repo"))
    rules.append((str(REPO_ROOT) + "/", "", "raíz del repo"))
    rules.append((str(REPO_ROOT).replace("\\", "\\\\") + "\\\\", "", "raíz del repo"))
    rules.append((str(REPO_ROOT), "", "raíz del repo"))
    rules.append((str(REPO_ROOT).replace("\\", "\\\\"), "", "raíz del repo"))
    rules.append((str(HOME), "~", "home del usuario"))
    rules.append((str(HOME).replace("\\", "\\\\"), "~", "home del usuario"))
    for old, new in dir_renames.items():
        rules.append((old.name, new.name, "directorio de suite"))
    for old, new in file_renames.items():
        rules.append((old.name, new.name, "archivo de test"))
    for sep in ("\\", "/"):
        prefix = sep.join(["maintainability", "artifacts", "polleria-best-audit", "probe"])
        replacement = sep.join(["testability-probe", "artifacts", "probe"])
        rules.append((prefix, replacement, "ubicación previa"))
        if sep == "\\":
            # En JSON las barras van escapadas: se reemplaza la forma escapada por otra escapada.
            rules.append((prefix.replace("\\", "\\\\"), replacement.replace("\\", "\\\\"), "ubicación previa"))
    return rules


def apply_rules(text, rules):
    changes = []
    for old, new, label in rules:
        count = text.count(old)
        if count:
            text = text.replace(old, new)
            changes.append((label, count))
    text, count = LEGACY_SUITE_ID.subn(lambda m: f"probe-{slug(SHORT_REPOSITORY_ID)}-{m.group(2)}", text)
    if count:
        changes.append(("suite_id heredado", count))
    return text, changes


def move(old, new, dry_run):
    print(f"  {'(dry)' if dry_run else 'mueve'} {old.relative_to(REPO_ROOT)} -> {new.name}")
    if dry_run:
        return
    try:
        subprocess.run(["git", "mv", str(old.relative_to(REPO_ROOT)), str(new.relative_to(REPO_ROOT))],
                       cwd=REPO_ROOT, check=True, capture_output=True)
    except (subprocess.CalledProcessError, FileNotFoundError):
        os.rename(old, new)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true", help="Solo muestra los cambios, sin aplicarlos")
    args = parser.parse_args()

    dir_renames, file_renames = discover()
    rules = build_rules(dir_renames, file_renames)

    print(f"Directorio de suites a renombrar: {len(dir_renames)}")
    print(f"Archivos de test a renombrar: {len(file_renames)}")

    edited = 0
    replacements = 0
    for suite in SUITES:
        root = AGENTS_ROOT / suite
        if not root.exists():
            continue
        for path in sorted(root.rglob("*")):
            if not is_text(path):
                continue
            raw = path.read_bytes()
            text = raw.decode("utf-8", "surrogateescape")
            cleaned, changes = apply_rules(text, rules)
            if not changes:
                continue
            edited += 1
            replacements += sum(count for _, count in changes)
            labels = ", ".join(f"{label} x{count}" for label, count in changes)
            print(f"  {'(dry)' if args.dry_run else 'edita'} {path.relative_to(AGENTS_ROOT)}: {labels}")
            if not args.dry_run:
                path.write_bytes(cleaned.encode("utf-8", "surrogateescape"))

    for old, new in sorted(file_renames.items()):
        move(old, new, args.dry_run)
    for old, new in sorted(dir_renames.items()):
        move(old, new, args.dry_run)

    print(f"Total: {edited} archivos editados, {replacements} reemplazos, {len(file_renames)} archivos y {len(dir_renames)} directorios renombrados.")
    if args.dry_run:
        print("Dry run: no se modificó nada.")
    elif edited == 0 and not file_renames and not dir_renames:
        print("Nada que limpiar: los artefactos ya están saneados.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
