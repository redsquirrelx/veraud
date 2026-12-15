# Manuales de Veraud

Los PDF versionados están directamente en esta carpeta; los DOCX equivalentes se generan bajo demanda y no se versionan (están ignorados en `.gitignore`). Las fuentes y los estilos quedan separados para no mezclar entregables con material de edición.

```text
manual/
  README.md
  manual-usuario.pdf
  manual-instalacion.pdf
  manual-veraud-completo.pdf
  manual-usuario.docx          (generado, no versionado)
  manual-instalacion.docx      (generado, no versionado)
  manual-veraud-completo.docx  (generado, no versionado)
  fuentes/
    usuario.md
    instalacion.md
  estilos/
    manual.css
```

## Documentos

| Documento | Fuente | PDF | DOCX (no versionado) |
| --- | --- | --- | --- |
| Manual de usuario | `fuentes/usuario.md` | `manual-usuario.pdf` | `manual-usuario.docx` |
| Manual de instalación reproducible y operación local | `fuentes/instalacion.md` | `manual-instalacion.pdf` | `manual-instalacion.docx` |
| Manual completo | ambos | `manual-veraud-completo.pdf` | `manual-veraud-completo.docx` |
| Ayuda en la aplicación | `frontend/src/shared/i18n/locales/{es,en}/help.json` | Integrada en la UI | — |

Las figuras viven en `frontend/public/manual/` porque también las consume la ayuda embebida del frontend.

## Generación

Desde la raíz del repositorio:

```powershell
# Validar Markdown, imágenes y referencias de la ayuda embebida.
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\build-manual.ps1 -Format md

# Generar los tres PDFs.
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\build-manual.ps1 -Format all

# Generar los tres DOCX equivalentes (editables; independientes del PDF y no versionados).
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\build-manual.ps1 -Format docx

# Regenerar antes las capturas de la interfaz con el stack E2E aislado.
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\build-manual.ps1 -Format all -RegenerateImages
```

El render PDF usa `marked` y Chromium mediante Playwright, reutilizando las dependencias de `e2e/`. El DOCX convierte los tokens de `marked` con la librería `docx` (estilos equivalentes al PDF, enlaces internos como marcadores de Word) y reutiliza Chromium solo para rasterizar los diagramas SVG.
