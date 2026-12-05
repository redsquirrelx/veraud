# Seguridad en el flujo de auditoría

El pipeline `quality-audit` acepta `attributes: ["security"]` y una configuración
de modelo/credencial con la clave `security`. También acepta
`attributes: ["maintainability", "security"]`: una única ejecución comparte
instantánea, `run_id`, Blackboard y presupuesto global de tokens y produce un solo
análisis exportable y un informe JSON/Word con ambos atributos. Cada análisis tiene
su propia identidad de invocación y sus límites de ejecución. Un fallo de uno deja
su recibo explícito y conserva los resultados del otro; la cancelación detiene ambos.
`["maintainability"]` conserva la jerarquía existente. El frontend permite elegir
el atributo y configurar su acceso al modelo en **Configuración → Auditoría**.

La API directa `POST /api/audits` admite la misma lista `attributes`. Para ambos:

```json
{
  "repository_path": "C:/workspace/repositorio",
  "attributes": ["maintainability", "security"],
  "request": {"objective": "Evaluar mantenibilidad", "targets": []},
  "security_request": {"objective": "Evaluar seguridad", "targets": []}
}
```

Se puede proporcionar un `config` de modelo común o `agent_configs` con los nueve
IDs de mantenibilidad y `security` con su propia selección. El backend prepara
ambas selecciones antes de crear la única ejecución; la lista seleccionada se
conserva también durante el seguimiento previo al informe.

Por compatibilidad, omitir `attributes` y enviar `security_request: {}` selecciona
solo seguridad. Admite objetivo y rutas objetivo en ese contrato. El
pipeline admite el mismo contrato mediante `security_request`.

`audit.py` adapta los componentes de `SecuritySupervisorAgent`: SAST, secretos,
dependencias, enriquecimiento, propuestas de remediación, validador de parches y
filtro legacy. Los escáneres leen copias temporales de los fragmentos autorizados
por el toolset de la instantánea; no modifican el checkout. Los límites de lectura
y archivos dejan cobertura parcial explícita. `SecurityAuditConfig`, en
`config.py`, compone los controles comunes de ejecución y añade `max_scan_files`.
`SecurityConfig` conserva la política del módulo legacy.

## Configuración operativa

La API directa, el input del pipeline `quality-audit` y
`POST /api/projects/{projectId}/audits` aceptan las mismas opciones operativas:

- `agent_defaults`: contexto, tokens personales, llamadas al modelo y llamadas a
  herramientas. En seguridad se aplican directamente. En mantenibilidad se conserva
  la semántica de la jerarquía: los límites comunes de llamadas se aplican a los
  investigadores y `call_limits` ajusta los presupuestos agregados.
- `security_config`: campos específicos que sobrescriben los comunes solo para
  seguridad. Los campos omitidos conservan los valores resueltos. Las cuotas
  `provider_rate_limits` también se combinan por campo, incluido `null` para
  desactivar una cuota concreta. Requiere seleccionar `security`.
- `audit_budget.max_total_tokens`: presupuesto global compartido, independiente del
  límite local `max_total_tokens` de seguridad. Se respetan ambos; aumentar uno no
  aumenta el otro. Su omisión conserva el presupuesto global predeterminado del
  servidor, independientemente de `agent_defaults` y `security_config`.
- `call_limits`: exclusivo de la jerarquía de mantenibilidad. Para seguridad se
  utilizan `agent_defaults` o `security_config`.

Por omisión, seguridad escanea todo el alcance: `max_scan_files = 2000`,
`max_retrieved_characters = 10.000.000`, `max_tool_calls = 5000`,
`max_source_lines = 2000` y `max_source_characters = 200.000`, con
`timeout_seconds = 1800` y `max_wall_time_seconds = 3600`. Estos valores son
presets de `SecurityAuditConfig` sobre campos heredados, no redeclaraciones.
Seguridad admite hasta **10.000 llamadas a herramientas** mediante
`security_config.max_tool_calls` y hasta 5000 archivos por `max_scan_files`.
El esquema y la validación del catálogo derivan estos techos del preset
exclusivo de seguridad.
Los límites comunes de `agent_defaults` y los de investigadores de mantenibilidad
conservan su máximo de 200; para presupuestos mayores de seguridad debe utilizarse
`security_config`. Un límite explícito de 200 sigue significando 200 lecturas,
incluidos los reintentos, y no aumenta automáticamente por el tamaño del alcance.

Antes de iniciar el escaneo se publica una evidencia de metadatos
`security_read_plan`, conservada también en
`details.security_analysis.read_plan`. Incluye el mínimo de llamadas por líneas
para todo el alcance y para los archivos programados según `max_scan_files`, las
llamadas disponibles y si el presupuesto es insuficiente para esos mínimos.
Cada archivo conserva `coverage.files[path].minimum_tool_calls`. La previsión es
una cota inferior: los límites de caracteres/respuesta y los reintentos pueden
requerir más lecturas. La previsión no consume herramientas ni modifica el límite
solicitado. Si se agota, el diagnóstico registra consumo, límite y mínimo previsto,
y los rangos pendientes se conservan explícitamente.

Por ejemplo, este body ya es válido para la API directa:

```json
{
  "repository_path": "C:/workspace/repositorio",
  "agent_config": "dummy",
  "attributes": ["security"],
  "agent_defaults": {
    "max_context_characters": 20000000,
    "max_total_tokens": 80000000,
    "max_model_calls": 20,
    "max_tool_calls": 30
  },
  "audit_budget": {"max_total_tokens": 3000000000},
  "security_config": {
    "max_scan_files": 30,
    "max_source_lines": 200
  }
}
```

`security_config` deriva su esquema y restricciones de `SecurityAuditConfig`, y
la configuración completa se revalida con el catálogo antes de aceptar la tarea.
Incluye los cuatro límites comunes, `max_output_tokens`, `max_scan_files`,
`max_source_lines`, `max_source_characters`, `max_retrieved_characters`, duración, cuotas y política de
reintentos del proveedor. Las opciones sin consumidor en seguridad, prompts y
credenciales no se aceptan como controles. Los paneles de usuario continúan usando
`describe_agent_config`/`validate_agent_config` con nivel `user`; estas opciones de
auditoría de bajo nivel se identifican como configuración de desarrollador.

Los límites de contexto del modelo, archivos, herramientas y fragmentos de código
son independientes. El toolset también conserva sus límites de respuesta y de
recuperación acumulada. Seguridad lee rangos consecutivos hasta completar cada
archivo y reconstruye una copia temporal antes de ejecutar los escáneres, conservando
las líneas originales. Si una respuesta no cabe, reduce el rango y reintenta dentro
del mismo presupuesto de herramientas. `max_source_lines` y `max_source_characters`
limitan cada fragmento, no el archivo completo. Cada lectura consume una llamada.
`Assessment.coverage.files` registra los rangos leídos con sus evidencias, los rangos
pendientes y si la lectura está completa; `completed_files` enumera los archivos
completados. Solo los archivos que quedan incompletos después de alguna lectura
generan `security_source_truncated`; sus fragmentos disponibles conservan resultados.
`details.security_analysis.read_errors` conserva archivo, rango solicitado, ID de
llamada, código y mensaje del toolset, consumo de herramientas/contenido y presupuesto
de recuperación restante. Los intentos que se recuperan reduciendo el rango quedan
marcados con `retrying: true` y no convierten por sí solos la ejecución en parcial.
Los fallos terminales distinguen una línea demasiado larga
(`security_source_line_limit`), una respuesta mínima demasiado grande
(`security_source_response_limit`), recuperación acumulada insuficiente
(`security_retrieval_limit`), acceso denegado (`security_source_access_denied`) y
rango no disponible (`security_source_range_invalid`). Los errores desconocidos
conservan `security_source_read_failed` junto con su detalle. Estos diagnósticos
viajan al seguimiento y al informe JSON/Word con el archivo y las líneas afectadas.
`security_config.max_retrieved_characters` controla el presupuesto acumulado de
respuestas serializadas del toolset (10.000.000 caracteres por defecto), tanto en
auditorías individuales como conjuntas. Para reducir el alcance, por ejemplo, se
puede enviar `"max_retrieved_characters": 2000000` junto con un presupuesto
suficiente de `max_tool_calls`. Los archivos vacíos se omiten sin producir
`security_source_range_invalid`. No es un límite de tokens del modelo:
aumentar `max_total_tokens` o `max_context_characters` no lo modifica.
El timeout de `config` acota la ejecución completa; un timeout específico menor en
`security_config` puede acortar seguridad. En ejecución conjunta, cada atributo
conserva su propio límite y ambos están acotados por el plazo global.

`Assessment.details.security_analysis.effective_config` conserva los valores
resueltos y `audit_token_limit` conserva el presupuesto global, sin credenciales.
Estos datos viajan con el análisis exportado y con la trazabilidad documental.

Las propuestas usan el modelo seleccionado, pacing/reintentos acotados, cuotas y
el presupuesto compartido; los fallos conservan el parche local. Los intentos sin
consumo comunicado retienen su reserva estimada. La cancelación conserva evidencia,
el candidato en curso y un recibo terminal de consumo.

La preparación del cliente usa `prepare_chat_model`, compartida con los
investigadores: respeta el límite de salida del modelo seleccionado, el del agente
y el del presupuesto por llamada, y configura el timeout sobre una copia del
cliente. En Gemini aplica `max_output_tokens` en el modelo y no envía el argumento
incompatible `max_tokens` en la invocación. No se modifica el cliente original.
Las peticiones usan mensajes de sistema/usuario y salida estructurada nativa cuando
el adaptador la soporta; los adaptadores sin esa capacidad usan JSON validado con
el mismo parser compartido. `security_config.max_schema_retries` permite corregir
una respuesta inválida (una corrección por defecto); cada intento sigue consumiendo
el presupuesto de llamadas y tokens y respetando cuotas, contexto y duración.

`details.security_analysis.remediation_errors` registra la etapa, el candidato y
diagnósticos seguros de los fallos de configuración, proveedor o esquema. No publica
payloads ni entradas de validación del proveedor. Si el proveedor queda detenido por
un error terminal, los siguientes candidatos conservan su propuesta local y quedan
marcados como omitidos, vinculados mediante `cause_path`/`cause_finding_id` al fallo
inicial, sin generar nuevos errores genéricos `RuntimeError`. Los fallos ya
recuperados del esquema permanecen como historial y no convierten por sí solos la
ejecución en parcial. `effective_output_tokens` registra el límite de salida resuelto.

Blackboard conserva reglas, severidad, OWASP, CWE, remediación, resultado del filtro
y el campo `verified` legacy en `details.security_finding`. Ese campo no equivale
a validación técnica: los candidatos se publican como `insufficient_evidence`,
incluidos los descartados por el filtro, cuyo resultado queda identificado en
`legacy_filter_kept`. Las credenciales detectadas se redactan en fragmentos y
campos enviados al modelo/publicados; los hashes siguen identificando el contenido
original de la instantánea.

La ejecución queda `completed` cuando termina todas las lecturas y etapas previstas,
con motivo `security_scope_completed`. Queda `partial` si hay alcance vacío, límites
de archivos/lecturas, errores de lectura, fragmentos truncados o propuestas del modelo
sin completar, con sus motivos específicos en `security_analysis.incomplete_reasons`.
La cancelación conserva el motivo `security_interrupted`.

El escáner SAST aplica sus dos reglas a `.py`, `.js`, `.java`, `.ts` y `.tsx`;
los candidatos siguen siendo heurísticos. El alcance heurístico se conserva como
limitación independiente del estado de ejecución: SCA compara nombres sin resolver
versiones y DAST no se ejecuta. Completar
la ejecución no verifica los candidatos ni certifica seguridad. JSON y Word documentan
estas limitaciones. El análisis se exporta e importa con los mismos endpoints/CLI del
flujo existente; el generador documental no necesita acceso al repositorio ni al
proveedor para reconstruir el informe de diez secciones.
## Code map

`audit.py` owns the snapshot-backed, async audit lifecycle and publication. `security_manager/`
composes the existing SAST, secret, dependency, enrichment, remediation, validation and
filtering components. Their implementations remain in their named sibling packages; they are
not separate FastAPI routes. The older synchronous supervisor API remains supported.

The managed audit stages controlled excerpts in a temporary tree for the existing scanners;
it does not modify the checkout. Keep API credentials out of the legacy synchronous
remediation path. DAST is a placeholder and is reported as not executed. A remediation is a
proposal, not proof of a fix; the legacy filter is not technical verification.

See [`../../../../docs/architecture.md`](../../../../docs/architecture.md) and
[`../../../../docs/contracts.md`](../../../../docs/contracts.md). Focused verification:
`../tests/units/agent-server/security/test_security_audit.py`, plus the relevant repository tool/budget tests when changing
source staging or tool limits.
