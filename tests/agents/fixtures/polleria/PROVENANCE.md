# Fixture empaquetado: checkout de Polleria

Paquete autocontenido del repositorio auditado que consumen las suites de
verificación (`tests/agents/finding-test-generation/` y
`tests/agents/testability-probe/`). Las pruebas lo descomprimen en un
directorio temporal de trabajo y lo inicializan como repositorio git
determinista; nunca se versiona el checkout descomprimido.

## Origen

- Repositorio: [Cesar-Sanchez-sof/Polleria](https://github.com/Cesar-Sanchez-sof/Polleria)
- Commit: `b516646312b44b24c42b608fa9d379922b34ee08` (el mismo del audit
  export en `../polleria-best-audit/audit-export.json`).
- Archivo: `polleria-b516646.zip` — 949 archivos, 4 MB, sin `.git`.

## Contenido

El árbol de trabajo completo del commit, con las rutas relativas al root del
repositorio. No incluye `.git`: las suites crean su propio repositorio git con
identidad y fechas fijas para que el snapshot sea idéntico entre máquinas.

## Regeneración

Se genera ordenado y con fechas fijas (zip reproducible):

```powershell
# desde un checkout limpio del commit indicado
python - <<'PY'
import zipfile
from pathlib import Path
source = Path("appdata/workspace/1373928788-Cesar-Sanchez-sof-Polleria")
target = Path("tests/agents/fixtures/polleria/polleria-b516646.zip")
files = sorted(p for p in source.rglob("*") if p.is_file() and ".git" not in p.relative_to(source).parts)
with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for path in files:
        info = zipfile.ZipInfo(path.relative_to(source).as_posix(), date_time=(2000, 1, 1, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        archive.writestr(info, path.read_bytes())
PY
```
