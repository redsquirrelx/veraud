# Pruebas del módulo de seguridad

Suite de evaluación del módulo de seguridad de Veraud: los escáneres
deterministas (SAST, secretos y SCA), el `SecurityVerifierAgent` que revisa
hallazgos y el benchmark etiquetado que actúa como oráculo. No llama a modelos
(0 tokens): los agentes de esta suite son deterministas.

## Contexto

- Módulo bajo prueba: `agent-server/src/server/agents/security/` (`sast_scanner`,
  `secret_scanner`, `sca_dependency` y `security_verifier`).
- Benchmark propio estilo SARD / OWASP Benchmark, en `benchmark/`: 20 casos
  etiquetados en `benchmark/labels.json` (12 vulnerables `V01`–`V12` y 8 seguros
  `S01`–`S08`), cada uno con su variante `vulnerable`/`safe` y, cuando aplica,
  `patch_ok`/`patch_bad`.
- La evaluación es contra verdad de base (TP/FP/FN/TN), no contra la salida del
  propio agente: por eso sí mide acierto, a diferencia de las suites de
  maintainability, architecture-context o los generadores de verificación.

## Entorno

| Dato | Valor |
|---|---|
| Plataforma | Windows + PowerShell, o Google Colab para el notebook |
| Herramientas | `uv` del repo; Python del proyecto (`agent-server/.venv`) |
| Modelos | Ninguno: los escáneres y el reviewer son deterministas (0 tokens) |
| Benchmark | `tests/agents/security/benchmark/` (20 casos + `labels.json`) |
| Notebook | `colab_benchmark_seguridad.ipynb` (clona el repo y corre el benchmark en Colab) |

## Ejecución

```bat
:: Desde agent-server/ (runner canónico del módulo)
uv run python -m server.agents.security.evaluation.run_metrics --parte 1
uv run python -m server.agents.security.evaluation.run_metrics --parte 2
uv run python -m server.agents.security.evaluation.run_metrics --parte 3 --exportar <carpeta>
```

`tests/agents/security/run_metrics.py` es la copia local de ese runner (misma
lógica, usada como referencia por el notebook); no se ejecuta sola porque usa
imports relativos del paquete `server.agents.security`.

- `--parte 1`: reviewer de hallazgos sobre los escenarios A/B/C (sin cambios,
  parche correcto y parche incorrecto).
- `--parte 2`: benchmark y corrida del pipeline (SAST + secretos + SCA).
- `--parte 3`: pruebas generadas, ejecución en sandbox y reverificación con
  semilla; `--exportar` guarda los tests y la semilla.

En Colab se usa `colab_benchmark_seguridad.ipynb`, que clona el repositorio y
deja `resultados_seguridad.json` en la sesión (no se versiona).

## Resultados

Las tablas se imprimen en consola: composición del benchmark, hallazgos por caso,
ejecución por escáner, TP/FP/FN/TN, resumen del reviewer por escenario y
desacuerdos con la verdad de base. No hay un informe MD/PDF persistido en esta
carpeta; la referencia es la salida de `run_metrics.py` o del notebook.

| Archivo | Contenido |
| --- | --- |
| `benchmark/labels.json` | Verdad de base de los 20 casos (vulnerable, lenguaje, CWE/OWASP, alcance de reglas) |
| `benchmark/<caso>/` | Código de cada variante (`vulnerable`, `safe`, `patch_ok`, `patch_bad`) |
| `colab_benchmark_seguridad.ipynb` | Notebook de Colab con la corrida y sus tablas |
| `run_metrics.py` | Copia local del runner (mismas partes 1/2/3) |

## Código y fuentes de los resultados

- **Código que genera estas pruebas:** `run_metrics.py` (copia local) y el runner
  canónico `agent-server/src/server/agents/security/evaluation/run_metrics.py`;
  el notebook `colab_benchmark_seguridad.ipynb` lo invoca en Colab.
- **Fuentes de los resultados:** `benchmark/labels.json` (verdad de base),
  `benchmark/<caso>/` (código ejecutado) y la salida de consola del runner o el
  `resultados_seguridad.json` de la sesión de Colab.
