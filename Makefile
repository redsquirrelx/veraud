# Atajos de la entrega reproducible de Adecuación Funcional.
# Equivalen a los comandos `uv run ...` documentados en el README.
CASE ?= flask-3.1.0
FA = uv run --project agent-server python scripts/functional_adequacy

.PHONY: fa-install fa-run fa-compare fa-verify fa-update-expected

fa-install:
	uv sync --project agent-server

fa-run:
	$(FA)/run_functional_adequacy.py --case $(CASE)

fa-compare:
	$(FA)/compare_expected.py --case $(CASE)

fa-verify:
	$(FA)/verify_determinism.py --case $(CASE) --runs 3 --against-expected

fa-update-expected:
	$(FA)/compare_expected.py --case $(CASE) --update
