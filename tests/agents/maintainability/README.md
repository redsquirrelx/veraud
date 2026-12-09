# Pruebas de Maintainability V2

Esta suite comprueba la jerarquía Maintainability V2: el manager, sus tres
coordinadores y los seis investigadores. Incluye una ejecución completa que
recorre las seis ramas y pruebas separadas para cada investigador y coordinador.
Usa repositorios temporales y un modelo simulado; no llama a servicios externos.

## Escenario

- Jerarquía bajo prueba: el manager, sus tres coordinadores y los seis
  investigadores de Maintainability V2.
- Una ejecución completa recorre las seis ramas; hay pruebas separadas para
  cada investigador y coordinador, y una prueba conjunta que recorre los tres
  coordinadores y los seis investigadores.
- Cada investigador ejecuta su flujo a través de su coordinador y del manager.
- Cada coordinador ejecuta a sus dos investigadores registrados.
- Se comprueban la delegación, las herramientas usadas, la evidencia vinculada
  al snapshot y la conservación de los resultados.
- También se verifican los grafos LangGraph, los prompts y el rechazo de
  participantes no registrados.
- Son pruebas de integración de la jerarquía, no pruebas de la interfaz HTTP ni
  de la calidad de respuestas de un proveedor real.
- Complementa las pruebas unitarias de `tests/units/agent-server/`; no las
  reemplaza.

## Datos técnicos

| Dato | Valor |
|---|---|
| Tipo de prueba | Integración de agentes con pytest y LLM simulado, sin red |
| Sistema bajo prueba | Jerarquía Maintainability V2 importada desde `agent-server/src` |
| Ejecución completa | `tests\agents\maintainability\run.cmd` |
| Solo pytest (sin artefactos) | `uv run --directory agent-server python -m pytest ../tests/agents/maintainability/cases -v --tb=short --durations=10` |
| Fixtures | Repositorios temporales, snapshot y modelo simulado en `support/` |
| Carpetas | `cases/` (pruebas por manager, coordinador e investigador, más `conftest.py`), `support/` (escenarios de repositorio, modelo simulado, contexto local y helpers), `config/` (categorías del informe), `runner/` y `scripts/` (ejecución, captura de Windows Terminal e informe) |
| Dependencias | La suite no usa helpers de `tests/units/` |

El comando muestra cada prueba y su resultado. Si hay errores, imprime un
traceback breve y al final informa cuáles fueron las diez pruebas más lentas.
También genera el informe y las capturas de la ejecución.

## Salidas

Los archivos de la última ejecución quedan en la raíz de esta carpeta.
Última corrida registrada: **47 tests · 47 passed (100,0 %) · 0 failed ·
0 skipped** en 16,1 s, según [agent-tests-report.md](agent-tests-report.md)
(generado el 2026-12-05T16:17:36Z).

- [agent-tests-report.md](agent-tests-report.md) y
  [agent-tests-report.pdf](agent-tests-report.pdf): resumen de resultados.
- [agents.json](agents.json) y [agents.junit.xml](agents.junit.xml): resultados
  estructurados por prueba.
- [agents.log](agents.log) y [run.log](run.log): salida de consola de la última
  ejecución.
- [agents-screenshot.png](agents-screenshot.png) y
  [summary-all.png](summary-all.png): capturas de Windows Terminal.
- [agents-metadata.json](agents-metadata.json): datos de la captura, como el
  comando ejecutado, las horas de inicio y captura, el código de salida y el
  tamaño de la imagen. Sirve para dejar constancia técnica de cómo se obtuvo la
  captura; no es necesario consultarlo para ejecutar o revisar las pruebas.
