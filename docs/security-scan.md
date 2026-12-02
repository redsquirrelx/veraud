# Verificación de seguridad determinista (`security-scan`)

Runner aditivo, análogo a `verification-suite`, que vuelve a ejecutar **solo las reglas SAST** sobre el commit inmutable registrado por una auditoría. No llama al modelo, no usa credenciales, no reabre la auditoría y no modifica el checkout.

## Rutas

| Método | Ruta | Uso |
|---|---|---|
| `POST` | `/api/projects/{id}/audits/{auditId}/security-scan` | Ejecuta el escaneo sobre el commit de la auditoría |
| `GET` | `/api/projects/{id}/audits/{auditId}/security-scan` | Lee el último resultado (`status: not_run` si aún no existe) |
| `GET` | `/api/projects/{id}/audits/{auditId}/security-scan.json` | Descarga el resultado completo |

En agent-server las rutas equivalentes son `POST|GET /api/audits/{run_id}/security-scan` y `GET /api/audits/{run_id}/security-scan.json`.

## Determinismo

- La fuente se obtiene con `git archive <commit>` desde el repositorio del artefacto; se ignoran los cambios del working tree.
- La evidencia publicada en `report.json` está redactada, por lo que **no** se usa como entrada del escáner.
- Los hallazgos se ordenan por `(archivo, línea, regla)` y se publica un `sha256` del resultado; dos ejecuciones sobre el mismo commit producen la misma huella.
- Las rutas de archivo se normalizan a rutas relativas dentro del snapshot.
- Se aplican las reglas `SQLI-001` y `DESER-001` a `.py`, `.js`, `.java`, `.ts` y `.tsx`.

## Artefactos

Bajo `.veraud-artifacts/{run_id}/`:

- `security-scan.json`: resultado completo con `commit`, `scanned_files`, `findings` y `limitations`.
- `security-scan-summary.json`: respuesta resumida que consume la UI.

## Limitaciones

Los hallazgos son candidatos heurísticos, no vulnerabilidades confirmadas. **DAST no se ejecuta**: el runner es offline y no realiza pruebas dinámicas. La pestaña «Verificación de seguridad» muestra estas limitaciones junto a los resultados.
