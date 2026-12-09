# Execution 2026-12-04T19-30-17-703Z

- Started: 2026-12-04T19:30:17.757Z
- Finished: 2026-12-04T19:32:37.915Z
- Command: `pnpm exec playwright test --config playwright.config.ts --retries=0`
- Scope: full functional suite (live tests excluded)
- Exit code: 0
- Environment: Windows_NT 10.0.19044; Node v26.12.1; pnpm 12.15.0; Playwright 1.65.1; Chromium 159.0.8154.6.

## Summary

Tests: 34; passed: 34; failed: 0; skipped: 0; timed out: 0; interrupted: 0.

## Test results

| Test | Status | Duration | Evidence |
|---|---:|---:|---|
| architecture-context / Architecture context alternatives / renders partial coverage distinctly from completed coverage assessment | passed | 4854 ms | [architecture-context-01-final-state.png](screenshots/architecture-context-01-final-state.png) · [architecture-context-01.log](logs/architecture-context-01.log) |
| audit-cancellation / Cancel audit from the explorer / keeping a running audit dismisses confirmation without requesting cancellation | passed | 3890 ms | [audit-cancellation-01-cancellation-confirmation.png](screenshots/audit-cancellation-01-cancellation-confirmation.png) · [audit-cancellation-01-running-audit-cancellation-dismissed.png](screenshots/audit-cancellation-01-running-audit-cancellation-dismissed.png) · [audit-cancellation-01-final-state.png](screenshots/audit-cancellation-01-final-state.png) · [audit-cancellation-01.log](logs/audit-cancellation-01.log) |
| audit-cancellation / Cancel audit from the explorer / a running audit shows the cancel action and asks for confirmation | passed | 4519 ms | [audit-cancellation-02-cancellation-confirmation.png](screenshots/audit-cancellation-02-cancellation-confirmation.png) · [audit-cancellation-02-confirmed-cancellation-action-removed.png](screenshots/audit-cancellation-02-confirmed-cancellation-action-removed.png) · [audit-cancellation-02-final-state.png](screenshots/audit-cancellation-02-final-state.png) · [audit-cancellation-02.log](logs/audit-cancellation-02.log) |
| audit-cancellation / Cancel audit from the explorer / agents cannot be cancelled | passed | 3420 ms | [audit-cancellation-03-final-state.png](screenshots/audit-cancellation-03-final-state.png) · [audit-cancellation-03.log](logs/audit-cancellation-03.log) |
| audit-cancellation / Cancel audit from the explorer / completed audits are not cancellable | passed | 3476 ms | [audit-cancellation-04-final-state.png](screenshots/audit-cancellation-04-final-state.png) · [audit-cancellation-04.log](logs/audit-cancellation-04.log) |
| audit-history / Audit history / lists the seeded audit rows with their badges | passed | 3596 ms | [audit-history-01-final-state.png](screenshots/audit-history-01-final-state.png) · [audit-history-01.log](logs/audit-history-01.log) |
| audit-history / Audit history / filters by status | passed | 4349 ms | [audit-history-02-failed-audits-filter.png](screenshots/audit-history-02-failed-audits-filter.png) · [audit-history-02-completed-audits-filter.png](screenshots/audit-history-02-completed-audits-filter.png) · [audit-history-02-restored-all-audits.png](screenshots/audit-history-02-restored-all-audits.png) · [audit-history-02-final-state.png](screenshots/audit-history-02-final-state.png) · [audit-history-02.log](logs/audit-history-02.log) |
| audit-history / Audit history / audit detail route renders for a completed audit | passed | 3180 ms | [audit-history-03-final-state.png](screenshots/audit-history-03-final-state.png) · [audit-history-03.log](logs/audit-history-03.log) |
| audit-history / Audit history / hidden revalidation deep link falls back to the general results tab | passed | 3723 ms | [audit-history-04-final-state.png](screenshots/audit-history-04-final-state.png) · [audit-history-04.log](logs/audit-history-04.log) |
| execution-explorer / Execution Explorer / opens with its tabs and the seeded executions | passed | 3351 ms | [execution-explorer-01-final-state.png](screenshots/execution-explorer-01-final-state.png) · [execution-explorer-01.log](logs/execution-explorer-01.log) |
| execution-explorer / Execution Explorer / shows every seeded execution row | passed | 3229 ms | [execution-explorer-02-final-state.png](screenshots/execution-explorer-02-final-state.png) · [execution-explorer-02.log](logs/execution-explorer-02.log) |
| execution-explorer / Execution Explorer / standalone agents tab excludes audits | passed | 3288 ms | [execution-explorer-03-final-state.png](screenshots/execution-explorer-03-final-state.png) · [execution-explorer-03.log](logs/execution-explorer-03.log) |
| execution-explorer / Execution Explorer / failed audit shows its error receipts when selected | passed | 3548 ms | [execution-explorer-04-failed-audit-alert.png](screenshots/execution-explorer-04-failed-audit-alert.png) · [execution-explorer-04-final-state.png](screenshots/execution-explorer-04-final-state.png) · [execution-explorer-04.log](logs/execution-explorer-04.log) |
| execution-explorer / Execution Explorer / an agent without nested receipts renders detail without a hierarchy | passed | 3344 ms | [execution-explorer-05-final-state.png](screenshots/execution-explorer-05-final-state.png) · [execution-explorer-05.log](logs/execution-explorer-05.log) |
| execution-explorer / Execution Explorer / verification suite renders its generator receipts | passed | 3495 ms | [execution-explorer-06-verification-suite-agent-tree.png](screenshots/execution-explorer-06-verification-suite-agent-tree.png) · [execution-explorer-06-final-state.png](screenshots/execution-explorer-06-final-state.png) · [execution-explorer-06.log](logs/execution-explorer-06.log) |
| execution-explorer / Execution Explorer / tree pane widens and persists across reloads | passed | 6569 ms | [execution-explorer-07-resized-agent-tree-pane.png](screenshots/execution-explorer-07-resized-agent-tree-pane.png) · [execution-explorer-07-agent-tree-pane-after-reload.png](screenshots/execution-explorer-07-agent-tree-pane-after-reload.png) · [execution-explorer-07-final-state.png](screenshots/execution-explorer-07-final-state.png) · [execution-explorer-07.log](logs/execution-explorer-07.log) |
| execution-explorer / Execution Explorer / spanish locale renders the explorer in Spanish | passed | 3854 ms | [execution-explorer-08-final-state.png](screenshots/execution-explorer-08-final-state.png) · [execution-explorer-08.log](logs/execution-explorer-08.log) |
| home / Home / lists the seeded project with READY badge | passed | 2017 ms | [home-01-final-state.png](screenshots/home-01-final-state.png) · [home-01.log](logs/home-01.log) |
| home / Home / register button is disabled while the URL is empty | passed | 3238 ms | [home-02-final-state.png](screenshots/home-02-final-state.png) · [home-02.log](logs/home-02.log) |
| home / Home / registering an invalid URL reports a backend error as a toast | passed | 3287 ms | [home-03-invalid-url-toast.png](screenshots/home-03-invalid-url-toast.png) · [home-03-final-state.png](screenshots/home-03-final-state.png) · [home-03.log](logs/home-03.log) |
| home / Home / pinning persists across a reload | passed | 4678 ms | [home-04-pinned-project-after-reload.png](screenshots/home-04-pinned-project-after-reload.png) · [home-04-final-state.png](screenshots/home-04-final-state.png) · [home-04.log](logs/home-04.log) |
| home / Home / inspect opens the project detail page | passed | 3145 ms | [home-05-final-state.png](screenshots/home-05-final-state.png) · [home-05.log](logs/home-05.log) |
| project-navigation / Project detail navigation / sidebar switches between sections | passed | 3719 ms | [project-navigation-01-final-state.png](screenshots/project-navigation-01-final-state.png) · [project-navigation-01.log](logs/project-navigation-01.log) |
| project-navigation / Project detail navigation / an unknown section falls back to the overview | passed | 3299 ms | [project-navigation-02-final-state.png](screenshots/project-navigation-02-final-state.png) · [project-navigation-02.log](logs/project-navigation-02.log) |
| project-navigation / Project detail navigation / opening a file shows its content | passed | 3485 ms | [project-navigation-03-final-state.png](screenshots/project-navigation-03-final-state.png) · [project-navigation-03.log](logs/project-navigation-03.log) |
| project-navigation / Project detail navigation / the files section shows src/index.ts content | passed | 3463 ms | [project-navigation-04-final-state.png](screenshots/project-navigation-04-final-state.png) · [project-navigation-04.log](logs/project-navigation-04.log) |
| project-overview / Project overview / shows repository identity, sync and analysis controls | passed | 3507 ms | [project-overview-01-final-state.png](screenshots/project-overview-01-final-state.png) · [project-overview-01.log](logs/project-overview-01.log) |
| project-overview / Project overview / applied version line identifies main at its short hash | passed | 3797 ms | [project-overview-02-final-state.png](screenshots/project-overview-02-final-state.png) · [project-overview-02.log](logs/project-overview-02.log) |
| project-overview / Project overview / audit summary routes to the audits section | passed | 3226 ms | [project-overview-03-final-state.png](screenshots/project-overview-03-final-state.png) · [project-overview-03.log](logs/project-overview-03.log) |
| settings / Settings / opens with the settings tablist and all four tabs | passed | 3297 ms | [settings-01-final-state.png](screenshots/settings-01-final-state.png) · [settings-01.log](logs/settings-01.log) |
| settings / Settings / models editor lists the seeded providers through the API | passed | 3343 ms | [settings-02-model-editor-providers.png](screenshots/settings-02-model-editor-providers.png) · [settings-02-final-state.png](screenshots/settings-02-final-state.png) · [settings-02.log](logs/settings-02.log) |
| settings / Settings / agents pane shows the seeded maintainability agent | passed | 3469 ms | [settings-03-final-state.png](screenshots/settings-03-final-state.png) · [settings-03.log](logs/settings-03.log) |
| user-manual / User manual / empty search shows a recoverable no-results state | passed | 3680 ms | [user-manual-01-search-no-results.png](screenshots/user-manual-01-search-no-results.png) · [user-manual-01-search-cleared-recovery.png](screenshots/user-manual-01-search-cleared-recovery.png) · [user-manual-01-final-state.png](screenshots/user-manual-01-final-state.png) · [user-manual-01.log](logs/user-manual-01.log) |
| user-manual / User manual / searches the user guide by section and opens the full page | passed | 3741 ms | [user-manual-02-filtered-manual-section.png](screenshots/user-manual-02-filtered-manual-section.png) · [user-manual-02-full-manual-page.png](screenshots/user-manual-02-full-manual-page.png) · [user-manual-02-final-state.png](screenshots/user-manual-02-final-state.png) · [user-manual-02.log](logs/user-manual-02.log) |

## Result files

- Execution log and per-condition logs: `logs/`.
- Screenshots: `screenshots/`.
- Failure traces: `traces/`.
- Execution manifest: `execution.json`.
- Environment: `environment.json`.
- Playwright report: `playwright-results.json`.
- Runtime databases, workspace, credentials, and temporary browser artifacts are excluded.
