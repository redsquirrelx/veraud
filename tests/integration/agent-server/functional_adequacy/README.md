# Pruebas de integración — Adecuación Funcional

Verifican que `FunctionalAdequacyAgent` funciona integrado en Veraud: desde la
entrada (CLI u orquestador) hasta el reporte consolidado. No usan red ni LLM y
no modifican código de producción ni de otros agentes.

## Ejecución

Desde la raíz del repositorio:

```bash
make test-integration
```

Equivale a ejecutar `pytest` sobre esta carpeta con el entorno de `agent-server/`
y después `generate_report.py`, que escribe `integration-tests-report.html`
(el JUnit intermedio queda en `.cache/integration/`, ignorado por git). El
comando termina con error si falla alguna prueba, pero el informe se genera igual.

## Qué se prueba

| Requisito | Pruebas |
|---|---|
| Flujo CLI → orquestador → agente → reporte | `test_cli_routes_through_the_orchestrator_to_the_agent`, `test_orchestrator_runs_the_agent_and_consolidates_its_results_in_the_report` |
| La salida cumple el esquema compartido | `test_cli_output_conforms_to_the_agent_output_schema`, `test_report_and_blackboard_conform_to_the_shared_schemas` |
| Los hallazgos tienen evidencia archivo:línea | `test_cli_findings_cite_existing_file_and_line_evidence`, `test_every_functional_finding_has_file_and_line_evidence` |
| Dos ejecuciones dan la misma salida | `test_two_cli_runs_produce_byte_identical_output`, `test_two_orchestrator_runs_produce_the_same_report` |
| Integración con otro agente | `test_security_and_functional_adequacy_share_one_consolidated_report`, `test_functional_result_does_not_depend_on_the_other_agents` |
| Salida estandarizada para reportes | `test_requirement_findings_carry_severity_and_real_validation_status`, `test_exploratory_findings_share_the_same_detail_keys_and_severity_scale`, `test_every_exploratory_finding_publishes_file_and_line_evidence`, `test_published_evidence_declares_its_role`, `test_fragment_limit_is_configurable_in_the_shared_audit` |

- **CLI** (`test_cli_pipeline.py`): ejecuta `main()` de `server/run_functional_adequacy.py`
  como proceso aparte. Sin requisitos, el pipeline `functional-adequacy` de
  `GenericPipelineService` ejecuta el modo exploratorio, que no construye modelo.
  El modo con requisitos de este CLI necesita un LLM, por eso el flujo con
  requisitos se prueba a través del orquestador.
- **Orquestador** (`test_quality_audit_report.py`): pipeline `quality-audit` con
  `functional_config.verifier = "deterministic"` y los 5 requisitos del fixture.
  Comprueba la clasificación contra el ground truth, el informe
  `SoftwareAuditReport`, el blackboard (`Finding`, `Evidence`, `Assessment`) y el DOCX.
- **Multi-agente** (`test_multi_agent.py`): `security` + `functional_adequacy`
  en la misma auditoría, sobre la misma revisión y con un único informe.
- **Salida estandarizada** (`test_shared_report_contract.py`): en los dos modos,
  cada hallazgo publica `severity` (escala de la entrega EP-004), un
  `validation_status` coherente con su estado y las mismas claves comunes en
  `details`; `functional_config.max_fragments` llega al agente.

## Entorno controlado

- **Repositorio auditado:** `fixtures/shelf/repo`, una librería mínima de
  inventario. `fixtures/shelf/requirements.json` define 5 requisitos con
  términos de aceptación y `fixtures/shelf/ground_truth.json` sus etiquetas
  (3 implementados, 1 parcial, 1 no implementado), con la evidencia archivo:línea.
  Cada prueba lo copia a un checkout git temporal.
- **Sin red:** SBERT se sustituye por un codificador léxico determinista. Estas
  pruebas verifican la integración entre componentes, no la calidad de los
  embeddings (eso lo cubren los casos reales de `datasets/functional_adequacy/`).
- **Sin LLM:** el modelo de chat es un doble que falla si se invoca; las pruebas
  comprueban que no se llamó.
- **Configuración:** se usa siempre `agent-server/config/dev-agents.yaml.template`
  (versionado) en lugar del `dev-agents.yaml` local, que está en `.gitignore`.
- **Aislamiento:** los eventos de ejecución no se envían a ningún backend y la
  cuota de proveedores usa una base temporal.

## Determinismo

- El CLI se ejecuta dos veces con `PYTHONHASHSEED` distinta: los archivos de
  salida son idénticos byte a byte.
- El orquestador se ejecuta dos veces: la salida del agente es idéntica; en el
  blackboard y en `quality_results` del informe solo cambian las marcas de
  tiempo y los IDs derivados del `run_id` de cada ejecución, que la prueba
  renombra de forma canónica antes de comparar.

## Fuera de alcance

Mantenibilidad no participa en la prueba multi-agente: su manager es un agente
LLM, y probarlo sin red exigiría sustituir la clase del agente por un doble, lo
que ya no sería una prueba de integración del componente real. Seguridad se
ejecuta sin cambios (escáneres estáticos, sin LLM).
