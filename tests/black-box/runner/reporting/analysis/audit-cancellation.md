# Audit cancellation

## Scope

The tests inspect cancellation availability by execution type and state, dismiss a confirmation while keeping an audit running, confirm cancellation of another running audit, and check that completed audits and standalone agents do not expose the cancellation action.

## Evidence and limitations

The tests use seeded executions. The UI response after confirmation is checked; durable state after closing or reloading the explorer is not established.