# Manuales de Veraud

Los PDFs están directamente en esta carpeta. Las fuentes y los estilos quedan separados para no mezclar entregables con material de edición.

```text
manual/
  README.md
  manual-usuario.pdf
  manual-despliegue.pdf
  manual-veraud-completo.pdf
  fuentes/
    usuario.md
    despliegue.md
    instalacion-y-reproducibilidad.md
  estilos/
    manual.css
```

## Documentos

| Documento | Fuente | PDF |
| --- | --- | --- |
| Manual de usuario | `fuentes/usuario.md` | `manual-usuario.pdf` |
| Manual de despliegue | `fuentes/despliegue.md` | `manual-despliegue.pdf` |
| Manual completo | ambos | `manual-veraud-completo.pdf` |
| Instalación reproducible | `fuentes/instalacion-y-reproducibilidad.md` | Se resume en el manual de despliegue |
| Ayuda en la aplicación | `frontend/src/shared/i18n/locales/{es,en}/help.json` | Integrada en la UI |

Las figuras viven en `frontend/public/manual/` porque también las consume la ayuda embebida del frontend.

## Generación

Desde la raíz del repositorio:

```powershell
# Validar Markdown, imágenes y referencias de la ayuda embebida.
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\build-manual.ps1 -Format md

# Generar los tres PDFs.
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\build-manual.ps1 -Format all

# Regenerar antes las capturas de la interfaz con el stack E2E aislado.
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\build-manual.ps1 -Format all -RegenerateImages
```

El render usa `marked` y Chromium mediante Playwright, reutilizando las dependencias de `e2e/`.
