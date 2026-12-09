# Especificaciones de API exportadas

Este directorio contiene instantáneas generadas, no una fuente de verdad independiente. Para consultar la API actual usa los portales `/docs` de cada servicio.

- `backend-openapi.json`: contrato HTTP del backend.
- `backend-asyncapi.yaml`: contrato WebSocket del backend.
- `agent-server-openapi.json`: contrato HTTP del agent-server.
- `indice.md`: resumen de operaciones, parámetros y respuestas.
- `../especificaciones-api.pdf`: versión imprimible de `indice.md`, en `docs/`.

## Regenerar

Con los servicios en ejecución, desde la raíz del repositorio:

```powershell
.\\scripts\\export-api-specs.ps1
.\\scripts\\build-api-specs-pdf.ps1
```

El exportador lee los puertos de `.env` y no ejecuta modelos ni auditorías.
