# Architecture rules

These rules govern every module of the office console.

- **AR-01:** `domain` does not import `adapters`; infrastructure effects are published through ports.
- **AR-02:** A use case owns one responsibility; marketing or billing decisions live in their own component.
- **AR-03:** Every implementation of a port returns the published value type, never a provider-specific dictionary.
- **AR-04:** Strategy selection happens in the composition root; consumers receive the chosen policy.
- **AR-05:** Test isolation: use cases receive stores, clocks, notifiers, printers, sinks and schedulers through their constructor.
- **AR-06:** Time is obtained from `Clock`; no component reads the machine clock internally.
