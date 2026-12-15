# Fixture empaquetado: parceldesk

Copia sin `.git` del fixture `parceldesk-01` para tener un repo JS pequeño y
determinista dentro de esta suite (408 líneas de código, 26 archivos `.js`).

- Origen: `agent-server/examples/testisolation/parceldesk-01/repository`
  (commit `5adf513163a39faadf86eb221f4c574d6044c932`).
- Excluido deliberadamente: `parceldesk-01-defects.json` (evaluador, no debe
  llegar al agente).
- El `architecture_context.json` original **sí se usa**: copia en
  `fixtures/parceldesk-architecture-context.json` (101 claims reales), rebindeado
  al snapshot de cada checkout temporal (mismos `section_id` por contenido,
  `document_index` nuevo), igual que los notebooks de validación.

`checkout()` copia este árbol a un repo git temporal por test; nunca se audita
la copia empaquetada in situ.
