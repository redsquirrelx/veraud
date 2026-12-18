# SecurityVerifierAgent

Reviewer de los hallazgos de seguridad. Decide si cada hallazgo **persiste** (vulnerabilidad
confirmada), está **resuelto** o **no se pudo verificar**, y documenta con qué prueba se
fundamenta cada vulnerabilidad. Determinista: no invoca modelos (0 tokens).

## Cómo verifica

| Hallazgo | Prueba que lo fundamenta | Tipo |
| --- | --- | --- |
| Inyección SQL (Python) | Llama a la función real con un cursor espía y un payload; falla si el payload llega al SQL | Integración |
| Deserialización insegura (Python) | Pasa un objeto pickle inocuo que crea un testigo; falla si se ejecuta | Caja negra |
| Dependencia vulnerable (`requirements.txt`, `package.json`) | Contrasta la versión declarada con la versión corregida del aviso (CVE) | Integración |
| Credenciales en el código (Python) | Importa el módulo con un entorno controlado; falla si el valor no proviene del entorno (nunca lo imprime) | Caja negra |
| SAST y SCA (todos los lenguajes) | Reproduce la detección aplicando la misma regla del escáner a la línea | Reproducción |

Sin plantilla dinámica (por ejemplo, JS o Java), el estado se decide volviendo a ejecutar el
escáner sobre una copia aislada del archivo. No se ejecuta DAST por HTTP.

Solo las vulnerabilidades confirmadas conservan el código y la salida de sus pruebas; los
hallazgos resueltos o no verificados guardan solo estado, método y justificación.

## Solo lectura y sandbox

El repositorio auditado nunca se modifica: los archivos se copian a un directorio temporal y
las pruebas corren allí con `pytest` en un subproceso con tiempo límite, entorno mínimo (sin
credenciales del servidor) y sin plugins. No es un contenedor: el código auditado se ejecuta
con aislamiento de proceso y archivos.

## Semilla (reverificación incremental)

`create_seed(findings, ruta)` guarda hallazgos, pruebas generadas, fundamento y la huella
SHA-256 de cada archivo. `review_from_seed(ruta)` parte de ese contexto: no vuelve a escanear,
reutiliza el resultado de los archivos sin cambios y solo vuelve a ejecutar las pruebas de los
archivos modificados.

## Informe de evidencias (Word)

```bash
uv run python -m server.agents.security.security_verifier.evidence_report <repositorio> \
    --salida informe-evidencias-seguridad.docx --json evidencias.json --semilla semilla.json
```

Las rutas de salida deben quedar fuera del repositorio auditado. Con `--semilla` existente se
reverifica partiendo de ella.

## Contrato con el pipeline

- `SecurityVerifierAgent()` se construye sin argumentos.
- `filter_false_positives(list[Finding]) -> list[Finding]` conserva los hallazgos vigentes y
  adjunta la revisión en `finding.remediation["review"]`.

## Archivos

- `agent.py`: reviewer, lotes de verificación y semilla.
- `test_generation.py`: plantillas de pruebas dinámicas.
- `detection_evidence.py`: reproducción de la detección (SAST y SCA).
- `sandbox.py`: ejecución aislada con pytest.
- `seed.py`: lectura y escritura de la semilla.
- `evidence_report.py`: informe Word de evidencias.

Pruebas: `../tests/units/agent-server/security/test_security_verifier.py`.
