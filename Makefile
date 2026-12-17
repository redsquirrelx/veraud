# Atajos de la entrega reproducible de Adecuación Funcional.
# Equivalen a los comandos `uv run ...` documentados en el README.
CASE ?= flask-3.1.0
CASES = django-5.1.4 fastapi-0.143.0 flask-3.1.0 itsdangerous-2.2.0 requests-2.32.3
FA = uv run --project agent-server python scripts/functional_adequacy

.PHONY: fa-install fa-run fa-compare fa-verify fa-update-expected fa-run-all fa-summary fa-verify-all test-integration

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

# Todos los casos: ejecuta, compara con expected/ y genera results/summary_metrics.json.
fa-run-all:
	$(FA)/run_all_cases.py

fa-summary:
	$(FA)/summarize_cases.py

fa-verify-all:
	set -e; for case in $(CASES); do $(FA)/verify_determinism.py --case $$case --runs 3 --against-expected; done

# Pruebas de integración de Adecuación Funcional (sin red ni LLM) e informe HTML.
INTEGRATION_DIR = tests/integration/agent-server/functional_adequacy
INTEGRATION_JUNIT = .cache/integration/functional-adequacy.junit.xml

test-integration:
	@mkdir -p .cache/integration
	uv run --project agent-server pytest $(INTEGRATION_DIR) -v -p no:cacheprovider \
		-o junit_family=legacy --junitxml=$(INTEGRATION_JUNIT); status=$$?; \
	uv run --project agent-server python $(INTEGRATION_DIR)/generate_report.py $(INTEGRATION_JUNIT); \
	exit $$status
