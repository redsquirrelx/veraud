"""Reviewer de hallazgos de seguridad.

Por cada hallazgo genera una prueba estandarizada (pytest de integración o de caja
negra, a partir de plantillas deterministas) y la ejecuta en un sandbox para decidir
si el hallazgo PERSISTE o fue RESUELTO. El código de la prueba, el comando y su
salida quedan como evidencia en la auditoría. Si no existe plantilla para el
hallazgo, re-ejecuta el escáner de origen sobre una copia aislada del archivo.
No invoca modelos (0 tokens).

Contrato con el resto del pipeline (sin cambios):
- ``SecurityVerifierAgent()`` se construye sin argumentos.
- ``filter_false_positives(list[Finding]) -> list[Finding]`` devuelve los hallazgos
  que siguen vigentes (persisten o no se pudieron verificar); descarta los resueltos.

Semilla (reverificación incremental): ``create_seed`` guarda hallazgos, pruebas y
huellas de archivo; ``review_from_seed`` parte de ese contexto sin volver a escanear.
"""

import json
import re
import shutil
import tempfile
from pathlib import Path
from typing import Any

from ..sast_scanner.agent import SAST_RULES, SASTScannerAgent
from ..sca_dependency.agent import VULN_DEPS, SCADependencyAgent
from ..schemas import Finding
from ..secret_scanner.agent import SECRET_PATTERNS, SecretScannerAgent
from . import sandbox
from .detection_evidence import build_detection
from .seed import file_digest, finding_snapshot, now, read_seed, write_seed
from .test_generation import generate_test, report_excerpt

PERSISTS = "PERSISTS"
RESOLVED = "RESOLVED"
NOT_VERIFIED = "NOT_VERIFIED"

_SAST_IDS = {rule["id"] for rule in SAST_RULES}
_SECRET_IDS = {rule["id"] for rule in SECRET_PATTERNS}
_SCA_IDS = {dep["cve"] for dep in VULN_DEPS}
_MANIFESTS = {"requirements.txt", "package.json"}
_OUTCOME_STATUS = {sandbox.PASSED: RESOLVED, sandbox.FAILED: PERSISTS}


def _redact(text: str) -> str:
    """Normaliza credenciales igual que la publicación, para comparar fragmentos redactados."""
    for pattern in SECRET_PATTERNS:
        text = re.sub(pattern["regex"], "[CREDENCIAL REDACTADA]", text)
    return text.strip()


def _basis(review: dict) -> dict:
    """Fundamento persistido en la semilla: evidencia, detección o ubicación (solo si existen)."""
    return {key: review[key] for key in ("evidence", "detection") if key in review}


def _first_line(message: str) -> str:
    line = next((line.strip() for line in (message or "").splitlines() if line.strip()), "")
    return re.sub(r"^(Failed|Skipped|AssertionError):\s*", "", line)


class SecurityVerifierAgent:
    """Reviewer que verifica cada hallazgo con una prueba generada y ejecutada en sandbox."""

    def __init__(self, target_repo_path: str | None = None, *, execute_tests: bool = True,
                 timeout_seconds: float = 60):
        # Raíz del repositorio para resolver rutas relativas. Sin ella, una ruta
        # relativa inaccesible queda NOT_VERIFIED en vez de declararse resuelta.
        self.target_repo_path = target_repo_path
        self.execute_tests = execute_tests
        self.timeout_seconds = timeout_seconds
        self._sast = SASTScannerAgent()
        self._secret = SecretScannerAgent()
        self._sca = SCADependencyAgent()

    # ------------------------------------------------------------ resolución
    def _scanner_for(self, rule_id: str) -> str | None:
        if rule_id in _SAST_IDS:
            return "sast"
        if rule_id in _SECRET_IDS:
            return "secret"
        if rule_id in _SCA_IDS:
            return "sca"
        return None

    def _resolve(self, file_path: str) -> tuple[Path | None, bool]:
        """Devuelve (ruta existente o None, si la ausencia es concluyente)."""
        path = Path(file_path)
        if path.is_absolute():
            return (path if path.is_file() else None), True
        if self.target_repo_path:
            candidate = Path(self.target_repo_path) / path
            return (candidate if candidate.is_file() else None), True
        return None, False

    def _base(self, finding: Finding) -> dict[str, Any]:
        return {"finding_id": finding.finding_id, "rule_id": finding.rule_id, "severity": finding.severity,
                "file_path": finding.file_path, "line_number": finding.line_number}

    # ------------------------------------------------------- reescaneo (respaldo)
    def _rescan(self, source: Path, scanner: str) -> list[Finding]:
        with tempfile.TemporaryDirectory(prefix="veraud-verifier-") as box:
            copy = Path(box) / source.name
            shutil.copyfile(source, copy)
            if scanner == "sca":
                return self._sca.scan_dependencies(box) if copy.name in _MANIFESTS else []
            agent = self._sast if scanner == "sast" else self._secret
            return agent.scan_path(str(copy))

    def _rescan_review(self, finding: Finding, source: Path, cache: dict) -> dict[str, Any]:
        scanner = self._scanner_for(finding.rule_id)
        location = f"{finding.file_path}:{finding.line_number}"

        def close(status, justification, extra=None):
            return {**self._base(finding), "status": status, "justification": justification,
                    "evidence": {"method": "sandbox_rescan", "scanner": scanner, **(extra or {})}}

        if scanner is None:
            return close(NOT_VERIFIED, f"La regla {finding.rule_id} no pertenece a ningún escáner conocido.")
        key = (str(source), scanner)
        if key not in cache:
            try:
                cache[key] = self._rescan(source, scanner)
            except Exception as error:  # noqa: BLE001 - un archivo problemático no debe detener la auditoría
                cache[key] = error
        matches = cache[key]
        if isinstance(matches, Exception):
            return close(NOT_VERIFIED, f"No se pudo re-escanear {finding.file_path} ({type(matches).__name__}).",
                         {"executed": False})

        same_rule = [m for m in matches if m.rule_id == finding.rule_id]
        snippet = _redact(finding.snippet)
        at_line = next((m for m in same_rule if m.line_number == finding.line_number), None)
        same_code = next((m for m in same_rule if _redact(m.snippet) == snippet), None)
        extra = {"executed": True, "rule_matches_in_file": len(same_rule)}
        if scanner == "sca" and same_rule:
            return close(PERSISTS, f"La dependencia vulnerable ({finding.rule_id}) sigue declarada en "
                         f"{finding.file_path}.", extra)
        if at_line and _redact(at_line.snippet) == snippet:
            return close(PERSISTS, f"La regla {finding.rule_id} sigue detectándose en {location} con el mismo código.",
                         {**extra, "current_line": at_line.line_number})
        if same_code:
            return close(PERSISTS, f"El mismo código vulnerable sigue presente en {finding.file_path}, ahora en la "
                         f"línea {same_code.line_number} (antes {finding.line_number}).",
                         {**extra, "current_line": same_code.line_number})
        if at_line:
            return close(PERSISTS, f"El código de {location} cambió, pero la regla {finding.rule_id} sigue "
                         "detectándose en esa línea.", {**extra, "current_line": at_line.line_number})
        others = f" La regla aún detecta {len(same_rule)} coincidencia(s) distintas en el archivo." if same_rule else ""
        return close(RESOLVED, f"Al re-ejecutar el escáner, la regla {finding.rule_id} ya no detecta el código "
                     f"original de {location}.{others}", extra)

    # ------------------------------------------------------- pruebas generadas
    def generate_test(self, finding: Finding, source: Path | None = None):
        """Prueba pytest para el hallazgo, o None si no hay plantilla aplicable."""
        source = source or self._resolve(finding.file_path)[0]
        if source is None:
            return None
        try:
            text = source.read_text(encoding="utf-8", errors="ignore")
            return generate_test(finding, text, Path(finding.file_path).as_posix().lstrip("/"))
        except Exception:  # noqa: BLE001 - sin plantilla se recurre al reescaneo
            return None

    def _test_review(self, finding, test, result, fallback) -> dict[str, Any]:
        outcome = result["outcome"]
        evidence = {"method": "generated_test", "test_kind": test.kind, "technique": test.technique,
                    "test_code": test.code, "report_excerpt": report_excerpt(test.code), "command": result["command"],
                    "outcome": outcome, "output": result["message"], "seconds": result["seconds"]}
        detail = _first_line(result["message"])
        if outcome in _OUTCOME_STATUS:
            status = _OUTCOME_STATUS[outcome]
            justification = (f"La prueba de {test.kind} generada reproduce el defecto: {detail}" if status == PERSISTS
                             else f"La prueba de {test.kind} generada ya no reproduce el defecto ({test.technique}).")
            return {**self._base(finding), "status": status, "justification": justification, "evidence": evidence}
        review = fallback()
        review["justification"] = (f"La prueba de {test.kind} generada no pudo concluir ({detail or outcome}); "
                                   f"se usó el reescaneo como respaldo. {review['justification']}")
        review["evidence"] = {**review["evidence"], "generated_test": evidence}
        return review

    # ------------------------------------------------------------ revisión
    def _review_batch(self, findings: list[Finding], tests: dict[int, Any] | None = None) -> list[dict[str, Any]]:
        """Revisa un lote: genera (o reutiliza) pruebas, las ejecuta juntas y decide cada estado.

        Solo las vulnerabilidades confirmadas (PERSISTS) conservan el fundamento completo:
        código de la prueba, salida y reproducción de la detección. Los demás estados
        guardan únicamente estado, método y justificación.
        """
        cache: dict = {}
        reviews: list[dict | None] = [None] * len(findings)
        pending, detections = {}, {}
        can_run = self.execute_tests and sandbox.pytest_available()
        for index, finding in enumerate(findings):
            try:
                source, conclusive = self._resolve(finding.file_path)
                if source is None:
                    status = RESOLVED if conclusive else NOT_VERIFIED
                    text = (f"El archivo {finding.file_path} ya no existe; el código afectado fue eliminado o movido."
                            if conclusive else f"El archivo {finding.file_path} no es accesible desde el reviewer "
                            "(ruta relativa sin raíz de repositorio); el hallazgo se conserva.")
                    reviews[index] = {**self._base(finding), "status": status, "justification": text,
                                      "evidence": {"method": "file_resolution", "executed": False}}
                    continue
                text = source.read_text(encoding="utf-8", errors="ignore")
                target = Path(finding.file_path).as_posix().lstrip("/")
                if can_run and (detection := build_detection(finding, text, target)) is not None:
                    detections[index] = (f"test_detection_{index:03d}", source, detection)
                test = (tests or {}).get(index) or (self.generate_test(finding, source) if self.execute_tests else None)
                if test is not None and can_run:
                    pending[f"test_finding_{index:03d}"] = (index, finding, source, test)
                else:
                    reviews[index] = self._rescan_review(finding, source, cache)
            except Exception as error:  # noqa: BLE001 - un hallazgo nunca detiene la auditoría
                reviews[index] = {**self._base(finding), "status": NOT_VERIFIED,
                                  "justification": f"Error inesperado al revisar el hallazgo ({type(error).__name__}).",
                                  "evidence": {"method": "error"}}
        batch = {name: (source, test.target, test.code) for name, (_, _, source, test) in pending.items()}
        batch.update({name: (source, detection.target, detection.code)
                      for name, source, detection in detections.values()})
        results = {}
        if batch:
            try:
                results = sandbox.run_tests(batch, self.timeout_seconds)
            except Exception as error:  # noqa: BLE001
                results = {name: {"outcome": sandbox.ERROR, "message": type(error).__name__, "seconds": 0,
                                  "command": ""} for name in batch}
        for name, (index, finding, source, test) in pending.items():
            reviews[index] = self._test_review(finding, test, results[name],
                                               lambda f=finding, s=source: self._rescan_review(f, s, cache))
        for index, review in enumerate(reviews):
            if review["status"] != PERSISTS:
                self._compact(review)
            elif index in detections:
                name, _, detection = detections[index]
                result = results.get(name, {})
                review["detection"] = {
                    "scanner": detection.scanner, "rule_id": detection.rule_id, "rule_name": detection.rule_name,
                    "pattern": detection.pattern, "line_number": detection.line_number, "line": detection.line,
                    "code": detection.code, "command": result.get("command"), "outcome": result.get("outcome"),
                    "output": result.get("message")}
        return reviews

    @staticmethod
    def _compact(review: dict[str, Any]) -> None:
        """Quita el código y la salida de pruebas de los hallazgos que no son vulnerabilidades confirmadas."""
        for evidence in (review["evidence"], review["evidence"].get("generated_test") or {}):
            for key in ("test_code", "report_excerpt", "output"):
                evidence.pop(key, None)

    def verify_finding(self, finding: Finding, cache: dict | None = None) -> dict[str, Any]:
        """Determina si un hallazgo persiste o fue resuelto, con justificación y evidencia."""
        return self._review_batch([finding])[0]

    @staticmethod
    def _summary(reviews, **extra) -> dict[str, Any]:
        return {"total_findings_reviewed": len(reviews),
                "persisting": sum(r["status"] == PERSISTS for r in reviews),
                "resolved": sum(r["status"] == RESOLVED for r in reviews),
                "not_verified": sum(r["status"] == NOT_VERIFIED for r in reviews),
                "verified_by_generated_test": sum(r["evidence"].get("method") == "generated_test" for r in reviews),
                **extra}

    def review_all_findings(self, findings: list[Finding]) -> dict[str, Any]:
        """Revisa cada hallazgo y devuelve el informe completo del reviewer."""
        reviews = self._review_batch(findings)
        return {"reviewer_agent": "SecurityVerifierAgent", "summary": self._summary(reviews),
                "findings_status": reviews}

    def filter_false_positives(self, findings: list[Finding]) -> list[Finding]:
        """Interfaz usada por el pipeline: conserva los hallazgos vigentes y adjunta su revisión."""
        kept = []
        for finding, review in zip(findings, self._review_batch(findings)):
            finding.verified = review["status"] == PERSISTS
            if isinstance(finding.remediation, dict):
                # remediation es un dict del contrato Finding: así la revisión viaja en to_dict().
                finding.remediation["review"] = {key: review[key] for key in
                                                 ("status", "justification", "evidence", "detection")
                                                 if key in review}
            if review["status"] != RESOLVED:
                kept.append(finding)
        return kept

    # ------------------------------------------------------------ semilla
    def create_seed(self, findings: list[Finding], seed_path: str | Path) -> dict[str, Any]:
        """Primera verificación: genera y ejecuta las pruebas y guarda el contexto en la semilla."""
        tests = {i: self.generate_test(f) for i, f in enumerate(findings)}
        reviews = self._review_batch(findings, {i: t for i, t in tests.items() if t is not None})
        entries = []
        for index, (finding, review) in enumerate(zip(findings, reviews)):
            source = self._resolve(finding.file_path)[0]
            test = tests.get(index)
            entries.append({
                "finding": {**finding_snapshot(finding), "snippet": _redact(finding.snippet)},
                "file_sha256": file_digest(source) if source else None,
                "test": {"kind": test.kind, "technique": test.technique, "target": test.target, "code": test.code}
                if test else None,
                "status": review["status"], "justification": review["justification"], "basis": _basis(review),
                "history": [{"at": now(), "status": review["status"], "method": review["evidence"].get("method"),
                             "justification": review["justification"]}],
            })
        write_seed(Path(seed_path), entries)
        return {"reviewer_agent": "SecurityVerifierAgent", "seed_path": str(seed_path),
                "summary": self._summary(reviews), "findings_status": reviews}

    def review_from_seed(self, seed_path: str | Path) -> dict[str, Any]:
        """Reverificación incremental a partir de la semilla, sin volver a escanear el repositorio."""
        from .test_generation import GeneratedTest

        seed = read_seed(Path(seed_path))
        entries = seed["entries"]
        reviews: list[dict | None] = [None] * len(entries)
        changed, changed_index, changed_tests = [], [], {}
        for index, entry in enumerate(entries):
            data = entry["finding"]
            finding = Finding(**{k: data.get(k, "") for k in ("finding_id", "file_path", "rule_id", "rule_name",
                                                               "severity", "category", "owasp_category", "snippet")},
                              line_number=data.get("line_number", 0), matched_text="")
            source = self._resolve(finding.file_path)[0]
            digest = file_digest(source) if source else None
            if digest is not None and digest == entry.get("file_sha256") and entry.get("status"):
                reviews[index] = {**self._base(finding), "status": entry["status"],
                                  "justification": "Sin cambios desde la semilla (misma huella SHA-256); se conserva "
                                                   "el resultado anterior sin volver a ejecutar. " + entry["justification"],
                                  "evidence": {"method": "seed_unchanged", "file_sha256": digest,
                                               "reused_from": entry["history"][-1]["at"],
                                               "previous": (entry.get("basis") or {}).get("evidence")},
                                  **{k: v for k, v in (entry.get("basis") or {}).items() if k != "evidence"}}
                continue
            if entry.get("test"):
                test = entry["test"]
                changed_tests[len(changed)] = GeneratedTest(test["kind"], test["technique"], test["target"], test["code"])
            changed.append(finding)
            changed_index.append(index)
        for index, review in zip(changed_index, self._review_batch(changed, changed_tests)):
            reviews[index] = review
        for entry, review in zip(entries, reviews):
            source = self._resolve(entry["finding"]["file_path"])[0]
            if review["evidence"].get("method") != "seed_unchanged":
                entry["file_sha256"] = file_digest(source) if source else None
                entry["status"], entry["justification"] = review["status"], review["justification"]
                entry["basis"] = _basis(review)
                entry["history"].append({"at": now(), "status": review["status"],
                                         "method": review["evidence"].get("method"),
                                         "justification": review["justification"]})
        write_seed(Path(seed_path), entries, seed.get("created_at"))
        return {"reviewer_agent": "SecurityVerifierAgent", "seed_path": str(seed_path),
                "summary": self._summary(reviews, reused_from_seed=sum(
                    r["evidence"].get("method") == "seed_unchanged" for r in reviews),
                    re_executed=len(changed)),
                "findings_status": reviews}


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as repo:
        target = Path(repo) / "app.py"
        target.write_text("import pickle\n\ndef load(data):\n    return pickle.loads(data)\n", encoding="utf-8")
        found = SASTScannerAgent().scan_path(str(target))
        reviewer = SecurityVerifierAgent()
        print(json.dumps(reviewer.review_all_findings(found)["summary"], indent=2, ensure_ascii=False))
