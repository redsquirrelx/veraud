"""Ejecución reproducible del agente de Adecuación Funcional sobre un caso fijado.

Uso (desde la raíz del repositorio):

    uv run --project agent-server python scripts/functional_adequacy/run_functional_adequacy.py --case flask-3.1.0

Genera:
    logs/run_<caso>.log            log completo (INFO)
    results/<caso>.json            resultado, claves ordenadas
    results/<caso>_metrics.json    métricas, claves ordenadas

No usa LLM ni red (salvo la descarga del repositorio y, la primera vez, del
modelo SBERT). Misma entrada => mismos bytes en results/.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import logging
import os
import platform
import random
import sys
import time
from importlib import metadata
from pathlib import Path

from fa_common import (
    DEFAULT_CACHE_DIR,
    ROOT,
    case_dir,
    fetch_repository,
    load_case,
    read_json,
    repository_tree_hash,
    result_paths,
    sha256_bytes,
    sha256_canonical,
    veraud_revision,
    versioned_file_count,
    write_canonical,
)
from fa_metrics import compute_metrics

# Antes de importar torch/transformers: sin barras de progreso ni paralelismo
# del tokenizador, que ensucian el log y no aportan nada a la reproducibilidad.
os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
os.environ.setdefault("HF_HUB_DISABLE_PROGRESS_BARS", "1")
os.environ.setdefault("TQDM_DISABLE", "1")
os.environ.setdefault("CUBLAS_WORKSPACE_CONFIG", ":4096:8")

logger = logging.getLogger("functional-adequacy-run")
PACKAGES = (
    "agent-server", "torch", "sentence-transformers", "transformers",
    "huggingface-hub", "langgraph", "pydantic", "numpy",
)
SEED = 0


def _configure_logging(log_path: Path, level: str) -> None:
    log_path.parent.mkdir(parents=True, exist_ok=True)
    root = logging.getLogger()
    for handler in list(root.handlers):
        root.removeHandler(handler)
    formatter = logging.Formatter("%(asctime)s [%(levelname)s] [%(name)s] %(message)s")
    for handler in (
        logging.FileHandler(log_path, mode="w", encoding="utf-8"),
        logging.StreamHandler(sys.stdout),
    ):
        handler.setFormatter(formatter)
        root.addHandler(handler)
    root.setLevel(getattr(logging, level))
    logging.captureWarnings(True)
    # Las peticiones HEAD de Hugging Face no aportan al log de la auditoría.
    for noisy in ("httpx", "httpx2", "urllib3", "filelock"):
        logging.getLogger(noisy).setLevel(logging.WARNING)


def _display(path: Path) -> str:
    """Ruta relativa a la raíz de VERAUD para no exponer rutas personales en el log."""
    resolved = path.resolve()
    if resolved.is_relative_to(ROOT):
        return resolved.relative_to(ROOT).as_posix()
    return f"<externa>/{resolved.name}"


def _package_versions() -> dict[str, str]:
    versions = {}
    for name in PACKAGES:
        try:
            versions[name] = metadata.version(name)
        except metadata.PackageNotFoundError:
            versions[name] = "no instalado"
    return versions


def _seed_everything(threads: int) -> None:
    random.seed(SEED)
    try:
        import numpy

        numpy.random.seed(SEED)
    except ImportError:
        pass
    import torch

    torch.manual_seed(SEED)
    torch.use_deterministic_algorithms(True)
    # Un número fijo de hilos fija el orden de las reducciones en coma flotante.
    torch.set_num_threads(threads)


def _sanitize(text: str, replacements: dict[str, str]) -> str:
    for absolute, placeholder in replacements.items():
        if absolute and absolute in text:
            logger.warning("Se reemplazó una ruta absoluta en la salida por %s", placeholder)
            text = text.replace(absolute, placeholder)
    return text


async def _run_agent(repository: Path, requirements_payload: dict, agent_settings: dict) -> dict:
    # Importar después de configurar logging y semillas.
    from server.agents.functional_adequacy.agent import FunctionalAdequacyAgent
    from server.agents.functional_adequacy.config import FunctionalAdequacyConfig
    from server.agents.functional_adequacy.repository_adapter import (
        MAX_FRAGMENTS,
        prepare_snapshot_input,
    )
    from server.agents.functional_adequacy.schemas import FunctionalRequirement
    from server.config.schemas import AgentSettings
    from server.services.repository_analysis import RepositoryAnalysisService

    config = FunctionalAdequacyConfig(
        verifier=agent_settings["verifier"],
        embedding_model=agent_settings["embedding_model"],
        embedding_revision=agent_settings.get("embedding_revision"),
        embedding_device=agent_settings["embedding_device"],
        retrieval_top_k=agent_settings["retrieval_top_k"],
        similarity_decimals=agent_settings["similarity_decimals"],
        max_fragments=agent_settings.get("max_fragments", MAX_FRAGMENTS),
    )
    logger.info("Configuración efectiva del agente: %s", config.model_dump(mode="json"))

    requirements = [
        FunctionalRequirement.model_validate(item)
        for item in requirements_payload.get("requirements", [])
    ]
    started = time.perf_counter()
    snapshot = await RepositoryAnalysisService().analyze(str(repository))
    logger.info(
        "Análisis del repositorio: %d archivos (%.2fs, no determinista)",
        len(snapshot.files), time.perf_counter() - started,
    )

    def build_agent():
        settings = AgentSettings(agent_id="functional_adequacy", timeout_seconds=config.timeout_seconds)
        # model=None: el verificador determinista no usa LLM.
        return FunctionalAdequacyAgent(settings, model=None, config=config)

    output = {}
    started = time.perf_counter()
    max_fragments = config.max_fragments
    prepared = prepare_snapshot_input(snapshot, requirements, max_fragments)
    logger.info(
        "Entrada preparada: %d requisitos, %d fragmentos (límite %d), %d capacidades",
        len(prepared.requirements), len(prepared.code_fragments), max_fragments,
        len(prepared.repository_context.capabilities) if prepared.repository_context else 0,
    )
    if len(prepared.code_fragments) >= max_fragments:
        logger.warning(
            "Se alcanzó el límite de %d fragmentos: el resto de archivos no se analiza. "
            "Suba agent.max_fragments en case.json si el código del paquete quedó fuera.",
            max_fragments,
        )
    requirements_result = await build_agent().run(prepared)
    output["requirements_based"] = requirements_result.model_dump(mode="json")
    logger.info("Modo basado en requisitos completado (%.2fs, no determinista)", time.perf_counter() - started)
    for item in requirements_result.results:
        logger.info(
            "Requisito %s => %s | evidencias: %s",
            item.requirement_id, item.status,
            ", ".join(evidence.file_path for evidence in item.evidence) or "ninguna",
        )

    if agent_settings.get("include_exploratory", False):
        started = time.perf_counter()
        exploratory_input = prepare_snapshot_input(snapshot, [], max_fragments)
        exploratory = await build_agent().run(exploratory_input)
        output["exploratory"] = exploratory.model_dump(mode="json")
        logger.info(
            "Modo exploratorio completado: %d capacidades, %d hallazgos (%.2fs, no determinista)",
            len(exploratory.capabilities), len(exploratory.findings), time.perf_counter() - started,
        )
    return output


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--case", required=True, help="Identificador del caso en datasets/functional_adequacy/.")
    parser.add_argument("--output-dir", type=Path, default=ROOT,
                        help="Directorio donde se crean logs/ y results/ (por defecto, la raíz del repositorio).")
    parser.add_argument("--cache-dir", type=Path, default=DEFAULT_CACHE_DIR,
                        help="Caché del repositorio descargado (por defecto, .cache/functional_adequacy).")
    parser.add_argument("--threads", type=int, default=1,
                        help="Hilos de torch. Debe ser el mismo en todas las ejecuciones que se comparen (por defecto, 1).")
    parser.add_argument("--log-level", default="INFO", choices=("DEBUG", "INFO", "WARNING"))
    args = parser.parse_args(argv)

    case = load_case(args.case)
    paths = result_paths(args.output_dir.resolve(), args.case)
    _configure_logging(paths["log"], args.log_level)
    started = time.perf_counter()

    logger.info("=== Adecuación Funcional: ejecución reproducible ===")
    logger.info("Caso: %s — %s", case["case_id"], case.get("description", ""))
    logger.info("Parámetros CLI: case=%s output_dir=%s cache_dir=%s threads=%d log_level=%s",
                args.case, _display(args.output_dir), _display(args.cache_dir), args.threads, args.log_level)
    logger.info("Parámetros del agente: %s", case["agent"])
    logger.info("VERAUD commit: %s", veraud_revision())
    logger.info("Python: %s (%s) | Plataforma: %s", platform.python_version(),
                platform.python_implementation(), platform.platform())
    logger.info("Versiones: %s", _package_versions())
    logger.info("PYTHONHASHSEED=%s | semilla=%d", os.environ.get("PYTHONHASHSEED", "(aleatoria)"), SEED)

    _seed_everything(args.threads)

    repository_spec = case["repository"]
    repository = fetch_repository(
        repository_spec["url"], repository_spec["commit"],
        args.cache_dir.resolve() / "repos" / case["case_id"], log=logger.info,
        exclude_paths=repository_spec.get("exclude_paths"),
    )
    tree_hash, file_count = repository_tree_hash(repository)
    requirements_payload = read_json(case_dir(args.case) / case["requirements_file"])
    ground_truth_path = case.get("ground_truth_file")
    ground_truth = read_json(case_dir(args.case) / ground_truth_path) if ground_truth_path else None
    input_hashes = {
        "repository_tree": tree_hash,
        "requirements": sha256_canonical(requirements_payload),
        "case": sha256_canonical(case),
    }
    input_hashes["combined"] = sha256_bytes(
        "".join(f"{key}={input_hashes[key]}\n" for key in sorted(input_hashes)).encode("utf-8")
    )
    logger.info("Repositorio: %s @ %s (%d archivos versionados)",
                repository_spec["url"], repository_spec["commit"], file_count)
    if repository_spec.get("exclude_paths"):
        total = versioned_file_count(repository)
        logger.info("Exclusiones %s: se analizan %d de %d archivos versionados (%d excluidos)",
                    repository_spec["exclude_paths"], file_count, total, total - file_count)
    for key in sorted(input_hashes):
        logger.info("SHA256 entrada [%s]: %s", key, input_hashes[key])

    agent_output = asyncio.run(_run_agent(repository, requirements_payload, case["agent"]))
    result = {
        "case_id": case["case_id"],
        "repository": repository_spec,
        "agent": case["agent"],
        "input_sha256": input_hashes,
        **agent_output,
    }

    replacements = {str(repository): "<repositorio>", str(ROOT): "<veraud>"}
    result = json.loads(_sanitize(json.dumps(result, ensure_ascii=False), replacements))
    metrics = compute_metrics(result, ground_truth)

    result_hash = write_canonical(paths["result"], result)
    metrics_hash = write_canonical(paths["metrics"], metrics)

    coverage = metrics["requirements_coverage"]
    logger.info("Cobertura: %d implementados, %d parciales, %d no implementados (de %d)",
                coverage["implementado"], coverage["parcial"], coverage["no_implementado"], coverage["total"])
    logger.info("Hallazgos por severidad: %s", metrics["findings"]["by_severity"])
    logger.info("Trazabilidad archivo:línea: %s/%s = %s",
                metrics["traceability"]["findings_with_file_line_evidence"],
                metrics["traceability"]["findings_total"], metrics["traceability"]["ratio"])
    if metrics["ground_truth"]:
        gt = metrics["ground_truth"]
        logger.info("Ground truth: accuracy=%s precision=%s recall=%s f1=%s (clase positiva: %s)",
                    gt["accuracy"], gt["precision"], gt["recall"], gt["f1"], gt["positive_class"])
    logger.info("SHA256 salida [result] %s: %s", paths["result"].relative_to(args.output_dir.resolve()), result_hash)
    logger.info("SHA256 salida [metrics] %s: %s", paths["metrics"].relative_to(args.output_dir.resolve()), metrics_hash)
    logger.info("Duración total: %.2fs (no determinista)", time.perf_counter() - started)
    logger.info("=== Fin ===")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
