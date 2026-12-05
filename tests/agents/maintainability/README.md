# Pruebas de Maintainability V2

Esta suite comprueba la jerarquía Maintainability V2: el manager, sus tres
coordinadores y los seis investigadores. Incluye una ejecución completa que
recorre las seis ramas y pruebas separadas para cada investigador y coordinador.
Usa repositorios temporales y un modelo simulado; no llama a servicios externos.

## Ejecutar las pruebas

Desde la raíz del repositorio, ejecuta:

```bat
tests\agents\maintainability\run.cmd
```

El comando muestra cada prueba y su resultado. Si hay errores, imprime un
traceback breve y al final informa cuáles fueron las diez pruebas más lentas.
También genera el informe y las capturas de la ejecución.

Para ejecutar solo pytest, sin generar esos artefactos:

```sh
uv run --directory agent-server python -m pytest ../tests/agents/maintainability/cases -v --tb=short --durations=10
```

## Carpetas

- `cases/`: pruebas agrupadas por manager, coordinador e investigador. Aquí
  también está `conftest.py`, con la configuración y los fixtures de pytest.
- `support/`: escenarios de repositorio, modelo simulado, contexto local y
  funciones auxiliares de prueba.
- `config/`: categorías que usa el informe para agrupar los resultados.
- `runner/` y `scripts/`: ejecución de la suite, captura de Windows Terminal y
  generación del informe.

El código de producción se importa desde `agent-server/src`. La suite no usa
helpers de `tests/units/`.

## Qué se comprueba

- Cada investigador ejecuta su flujo a través de su coordinador y del manager.
- Cada coordinador ejecuta a sus dos investigadores registrados.
- Una prueba conjunta recorre los tres coordinadores y los seis investigadores.
- Se comprueban la delegación, las herramientas usadas, la evidencia vinculada
  al snapshot y la conservación de los resultados.
- También se verifican los grafos LangGraph, los prompts y el rechazo de
  participantes no registrados.

Son pruebas de integración de la jerarquía, no pruebas de la interfaz HTTP ni
de la calidad de respuestas de un proveedor real.

## Resultados

Los archivos de la última ejecución quedan aquí, en la raíz de esta carpeta:

- `agent-tests-report.md` y `agent-tests-report.pdf`: resumen de resultados.
- `agents.json` y `agents.junit.xml`: resultados estructurados por prueba.
- `agents.log` y `run.log`: salida de consola de la última ejecución.
- `agents-screenshot.png` y `summary-all.png`: capturas de Windows Terminal.
- `agents-metadata.json`: datos de la captura, como el comando ejecutado, las
  horas de inicio y captura, el código de salida y el tamaño de la imagen. Sirve
  para dejar constancia técnica de cómo se obtuvo la captura; no es necesario
  consultarlo para ejecutar o revisar las pruebas.

La suite complementa las pruebas unitarias de `tests/units/agent-server/`; no
las reemplaza.
