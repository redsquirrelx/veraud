# Veraud Black-Box Tests

This directory contains a standalone copy of the functional browser tests. The original `e2e/` suite is preserved and is not moved or modified by this runner.

The final Spanish test report is `Black_Box_Test_Report.pdf` at this directory's root.

## Run from Windows CMD

From the repository root, run:

```cmd
tests\black-box\run.cmd
```

Run one feature using its English folder name:

```cmd
tests\black-box\run.cmd --test audit-cancellation
```

The launcher checks and prepares the local toolchain and locked dependencies, installs Playwright Chromium when needed, prepares an isolated synthetic application dataset, starts the local services, runs the tests, publishes logs and screenshots, and generates the Spanish PDF report. No separate dependency-install or PDF-generation command is required.

The first run may require Internet access to download missing tools, packages, Python, or Chromium. Tools and transient runtime data are kept under `.runtime/`; no system-wide tool installation is intended. Existing valid dependency installations are reused by the package managers.

Available features: `home`, `project-overview`, `project-navigation`, `architecture-context`, `audit-history`, `audit-cancellation`, `execution-explorer`, `settings`, and `user-manual`.

## Layout

- `tests/`: Playwright specifications grouped by feature.
- `runner/`: bootstrap, fixtures, process startup, evidence capture, and result publishing.
- `runner/reporting/`: PDF generator, English-named source files, Spanish editorial content, and feature analysis.
- `results/results.md`: latest-invocation summary with direct links to screenshots, logs, and traces.
- `results/screenshots/`: all current-run screenshots, directly listed and named by feature and condition.
- `results/logs/`: execution, per-condition, and service logs, directly listed in one folder.
- `results/traces/`: attached Playwright traces, when a test fails.
- `results/execution.json`, `environment.json`, and `playwright-results.json`: current run manifest and reports.
- `results/partial-<feature>-report.pdf`: feature-only report; it does not replace the full-suite PDF in the root.
- `.runtime/`: ignored tools, caches, isolated Python environment, database/workspace data, Playwright traces, and staging files.
- `.runtime/archive/`: ignored legacy run and pre-flat result files retained during migration; they are not used by the runner.

## Evidence and data safety

Tests use synthetic project, Git, audit, execution, and provider data. They do not include live tests or require working model-provider credentials. Runtime databases, workspaces, credentials, caches, and temporary browser working directories are excluded from published results. Current-run screenshots and logs are all directly under `results/screenshots/` and `results/logs/`; attached failure traces are under `results/traces/`. Names share the feature and condition number so evidence can be matched without nested folders. Review diagnostic logs and traces before sharing them externally.

The runner stages the current invocation under `.runtime/` before publishing results, then removes the staging copy after a successful publish. A setup failure does not intentionally replace the last published report. A complete suite replaces all current-run evidence; a single-feature run updates only that feature's files while preserving the recorded provenance of other features, and writes a separate partial PDF.

Successful screenshots are captured after relevant finite animations settle. Explicit checkpoints preserve significant intermediate states. Assertions, screenshots, and report text remain distinct: a screenshot does not prove an assertion that the test did not perform.

See `../GUIA_DOCUMENTACION_CAJA_NEGRA.md` for the Spanish report's required structure and editorial constraints.
