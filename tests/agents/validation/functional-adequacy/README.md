# Validación de Adecuación Funcional

Notebook de Colab que reproduce, desde un entorno limpio, la validación del agente
`FunctionalAdequacyAgent` (entrega EP-004) y comprueba que sus salidas coinciden
byte a byte con las versionadas en `expected/`.

## Escenario

- Cinco repositorios Python reales, cada uno en un commit fijo:
  `django-5.1.4`, `fastapi-0.143.0`, `flask-3.1.0`, `itsdangerous-2.2.0` y `requests-2.32.3`
  (45 requisitos en total, etiquetados a mano en `datasets/functional_adequacy/<caso>/ground_truth.json`
  antes de ejecutar el agente).
- Verificador determinista (sin LLM): términos de aceptación y similitud SBERT
  `all-MiniLM-L6-v2` (revisión fijada) en CPU. No hace falta GPU ni claves de API.
- Modo rápido (`MODO_RAPIDO = True`): solo `itsdangerous-2.2.0` y `requests-2.32.3`.

## Cómo ejecutarlo

1. Abrir `colab_validation_functional_adequacy.ipynb` en Google Colab.
2. Revisar la celda **1. Configuración** (`BRANCH`, `VERAUD_COMMIT`, `MODO_RAPIDO`).
3. **Entorno de ejecución → Ejecutar todas.**

Commit fijado: `58b189d155569c8da73026826805dce67c87e0e6` (rama `feat/fa-sprint2-improvements`),
cuyas salidas de referencia tienen trazabilidad archivo:línea 1.0 en los cinco casos e
incluyen `evidence_role` en cada evidencia.

El notebook clona exactamente `VERAUD_COMMIT`, instala `agent-server/uv.lock` con
`uv sync --frozen` y oculta la GPU (`CUDA_VISIBLE_DEVICES=""`), de modo que el agente
corre en CPU con las mismas versiones que la ejecución de referencia.

## Qué hace cada sección

| Sección | Contenido |
|---|---|
| 2 | Clona Veraud en el commit fijo y verifica `HEAD`. |
| 3 | Instala el entorno del agent-server con versiones fijadas. |
| 4 | Ejecuta `scripts/functional_adequacy/run_functional_adequacy.py` por caso (descarga cada repositorio auditado en su commit fijo). |
| 5 | Recalcula desde cero accuracy, P/R/F1 (clase `implementado`), macro-F1, trazabilidad archivo:línea y hallazgos por severidad, sin usar el módulo de métricas del proyecto, y los contrasta con los del runner. |
| 6 | Compara el SHA256 de cada salida con `expected/<caso>/`: imprime `COINCIDE` o `NO COINCIDE`. |
| 7 | Tabla por caso, agregado micro (y su comparación con `expected/summary_metrics.json` en modo completo), matriz de confusión por caso y requisitos mal clasificados. |
| 8–9 | Guarda `/content/fa_validacion/` (log de validación con parámetros, commit, versiones y hashes; logs del runner; salidas del agente; tabla CSV) y lo comprime en `fa_validacion.zip`. |

## Resultados

No hay cifras escritas a mano en el notebook: todas se calculan en la ejecución.
Las cifras de referencia están en el README raíz (sección *Adecuación Funcional:
ejecución reproducible*) y en `expected/summary_metrics.json`.

El notebook se versiona con las salidas vacías.
