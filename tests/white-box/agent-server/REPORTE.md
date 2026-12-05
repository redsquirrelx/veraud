# Reporte de pruebas de caja blanca · agent-server

Generado: 2026-12-05T05:17:08+00:00 · Herramientas: pytest, coverage.py 7.18.0 (modo ramas), Ruff C901 (McCabe).

## Metodología

- **Selección:** en cada agente y módulo se eligió la función determinista (sin llamadas a modelos ni a la red) de mayor complejidad ciclomática V(G), medida con Ruff (McCabe).
- **Caminos básicos:** V(G) es el número de caminos independientes de la función; para cada una se escribieron al menos V(G) casos de prueba (columna *Pruebas ≥ V(G)*). El docstring de cada prueba indica el camino que recorre (C1, C2, …).
- **Cobertura:** se mide la cobertura de sentencias y de ramas con coverage.py en modo `--cov-branch`.
- **Valores límite:** se prueban los bordes de las condiciones (longitudes mínimas, timeouts 0/negativos, límites exactos, commits de 39/41 caracteres).
- **Solo lectura:** las pruebas importan el código del proyecto sin modificarlo.

## Resumen

| Funciones | Pruebas | Pasan | Fallan | Omitidas | Cobertura de sentencias | Cobertura de ramas |
|---|---|---|---|---|---|---|
| 17 | 181 | 181 | 0 | 0 | 99.3 % | 97.3 % |

## Pruebas por función

| Módulo | Función | V(G) | Pruebas | Pruebas ≥ V(G) | Resultado | Sentencias | Ramas | Archivo de pruebas |
|---|---|---|---|---|---|---|---|---|
| Seguridad · SAST | `SASTScannerAgent.scan_path` | 7 | 7 | ✅ | ✅ pasan | 20/20 (100.0 %) | 10/10 (100.0 %) | `tests/white-box/agent-server/test_wb_security.py::TestSASTScanPath` |
| Seguridad · Secretos | `SecretScannerAgent.scan_path` | 7 | 8 | ✅ | ✅ pasan | 20/20 (100.0 %) | 10/10 (100.0 %) | `tests/white-box/agent-server/test_wb_security.py::TestSecretScanPath` |
| Seguridad · SCA | `SCADependencyAgent.scan_dependencies` | 5 | 5 | ✅ | ✅ pasan | 13/13 (100.0 %) | 6/6 (100.0 %) | `tests/white-box/agent-server/test_wb_security.py::TestSCAScanDependencies` |
| Seguridad · SecurityVerifier | `generate_test` | 12 | 15 | ✅ | ✅ pasan | 45/45 (100.0 %) | 20/20 (100.0 %) | `tests/white-box/agent-server/test_wb_security.py::TestGenerateTest` |
| FindingTestGeneration | `parse_audit_payload` | 11 | 12 | ✅ | ✅ pasan | 29/29 (100.0 %) | 18/18 (100.0 %) | `tests/white-box/agent-server/test_wb_input_adapters.py::TestParseAuditPayload` |
| TestabilityProbe | `parse_probe_payload` | 9 | 9 | ✅ | ✅ pasan | 26/26 (100.0 %) | 14/14 (100.0 %) | `tests/white-box/agent-server/test_wb_input_adapters.py::TestParseProbePayload` |
| FunctionalAdequacy | `_looks_like_stub` | 18 | 21 | ✅ | ✅ pasan | 43/43 (100.0 %) | 33/34 (97.1 %) | `tests/white-box/agent-server/test_wb_agents_core.py::TestLooksLikeStub` |
| FindingResolution | `error_details` | 9 | 12 | ✅ | ✅ pasan | 27/27 (100.0 %) | 16/16 (100.0 %) | `tests/white-box/agent-server/test_wb_agents_core.py::TestErrorDetails` |
| ArchitectureContext | `route_after_extraction` | 9 | 11 | ✅ | ✅ pasan | 27/27 (100.0 %) | 16/16 (100.0 %) | `tests/white-box/agent-server/test_wb_agents_core.py::TestRouteAfterExtraction` |
| Maintainability | `_domain_match` | 6 | 7 | ✅ | ✅ pasan | 16/16 (100.0 %) | 10/10 (100.0 %) | `tests/white-box/agent-server/test_wb_agents_core.py::TestDomainMatch` |
| Contratos | `public_error_fields` | 11 | 13 | ✅ | ✅ pasan | 27/27 (100.0 %) | 18/18 (100.0 %) | `tests/white-box/agent-server/test_wb_platform.py::TestPublicErrorFields` |
| Infraestructura · LLM | `retry_hints` | 13 | 15 | ✅ | ✅ pasan | 32/32 (100.0 %) | 18/18 (100.0 %) | `tests/white-box/agent-server/test_wb_platform.py::TestRetryHints` |
| Runtimes | `normalize_record_arrays` | 13 | 13 | ✅ | ✅ pasan | 37/37 (100.0 %) | 20/20 (100.0 %) | `tests/white-box/agent-server/test_wb_platform.py::TestNormalizeRecordArrays` |
| Runtimes | `parse_json_value` | 6 | 6 | ✅ | ✅ pasan | 12/12 (100.0 %) | 6/6 (100.0 %) | `tests/white-box/agent-server/test_wb_platform.py::TestParseJsonValue` |
| Servicios · Indexación | `split_sections` | 11 | 11 | ✅ | ✅ pasan | 25/28 (89.3 %) | 16/20 (80.0 %) | `tests/white-box/agent-server/test_wb_platform.py::TestSplitSections` |
| AgentServices · Presupuesto | `source_in_tool_message` | 6 | 6 | ✅ | ✅ pasan | 16/16 (100.0 %) | 8/8 (100.0 %) | `tests/white-box/agent-server/test_wb_platform.py::TestSourceInToolMessage` |
| App · Configuración | `resolve_model_settings` | 9 | 10 | ✅ | ✅ pasan | 25/25 (100.0 %) | 12/14 (85.7 %) | `tests/white-box/agent-server/test_wb_platform.py::TestResolveModelSettings` |

## Caminos no factibles

- `split_sections`: Líneas 33, 37 y 57: comprobaciones defensivas que solo se activan si la librería MarkdownHeaderTextSplitter cambia su forma de dividir el texto (fail-closed).

## Observaciones

- **SCA (`scan_dependencies`)** compara el nombre del paquete por subcadena: `requests-oauthlib` se reporta como `requests` vulnerable (posible falso positivo). La prueba `TestSCAScanDependencies::test_c4_coincidencia_por_subcadena` documenta el comportamiento actual; no se modificó el código.

## Cómo ejecutar

```bash
cd agent-server
uv run pytest ../tests/white-box/agent-server -q                       # solo las pruebas
uv run --with pytest-cov python ../tests/white-box/agent-server/generate_report.py   # pruebas + reporte
```

El detalle de cada prueba (nombre, estado y tiempo) está en `reporte.json`.
