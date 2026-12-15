# Artefacto: mejor output de mantenibilidad (Polleria) + contexto

Paquete autocontenido para re-ejecutar la verificación de forma reproducible, fuera
del repositorio auditado y sin sobrescribir ningún JSON existente.

## Origen

- Artefacto de auditoría: `appdata/workspace/.veraud-artifacts/125ec5336f6b4f77b11abcb1dcacb3c0/`
  (auditoría de mantenibilidad de Polleria, estado `partial`, 32 hallazgos).
- Repositorio auditado: `appdata/workspace/1373928788-Cesar-Sanchez-sof-Polleria`
  en el commit `b516646312b44b24c42b608fa9d379922b34ee08`.
- Es el output completo de mantenibilidad con **más hallazgos** almacenado
  localmente. La corrida de parceldesk con 36 hallazgos
  (`20261214T031239-1e219e`) no guardó su resultado completo: LangSmith no
  conserva la salida del manager y el registro local solo tiene el resumen, así
  que no puede alimentar a los agentes verificadores.

## Contenido

| Archivo | Origen | Qué es |
| --- | --- | --- |
| `audit-export.json` | `verification-suite-input.json` del artefacto | Export de auditoría adaptado: `auditId`, `commitHash`, `project_name` y los 32 findings con sus 31 campos |
| `architecture-context.json` | `polleria/architecture_context.json` | Contexto de arquitectura del mismo commit (274 claims) para que la prueba sea determinista |

## Consumidores

- `finding_test_generation`: `--findings audit-export.json --repo <polleria>`.
- `testability_probe`: su input se deriva con
  `server.agents.testability_probe.audit_input.convert_audit_export` y se pasa
  `--architecture-context architecture-context.json`.

Las corridas se acumulan en `tests/agents/maintainability/verification-suite-runs.jsonl`
y `verification-suite-runs/<run_id>.json`; nunca se reescribe un intento anterior.
