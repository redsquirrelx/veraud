# ADR 0002: Time and scheduling are explicit

- **Status:** accepted.
- **Context:** pricing depends on the hour, and alerts repeat while the console
  is open.
- **Decision:** time arrives through `Clock` and repetition through `Scheduler`.
  Both are supplied by the composition root.
- **Consequences:** tests use a fixed clock and a manual scheduler; no component
  starts a timer during construction.
