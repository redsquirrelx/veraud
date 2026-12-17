# ADR 0001: Ports are defined by the application

- **Status:** accepted.
- **Context:** the office console talks to a printer, a carrier hook, a manifest
  server, the clock and a local store.
- **Decision:** the application declares the ports; adapters implement them;
  `bootstrap` performs the selection. References from application to concrete
  adapters are not admitted dependencies.
- **Consequences:** a use case can be exercised with in-memory substitutes, and
  the host resources are confined to adapters and the composition root.
