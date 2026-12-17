# ParcelDesk architecture

**Status:** approved. **Style:** domain, application, ports and adapters.

`domain` owns parcel rules. `application` coordinates the office use cases and
does not choose protocols, files, databases or devices. `adapters` implement the
ports. `bootstrap` selects concrete implementations once, at startup.

## Normative decisions

- **PD-AR-01:** Use cases receive a `ParcelStore` by injection; only the composition root creates `FileParcelStore`.
- **PD-AR-02:** Pricing obtains the current time from a `Clock`; application code never calls `new Date()`.
- **PD-AR-03:** Pickup notices are delivered through a `Notifier` port; application code does not call `fetch` itself.
- **PD-AR-04:** Labels are printed through a `LabelPrinter`; use cases do not spawn host processes.
- **PD-AR-05:** Report writers receive a `ReportSink`; application code does not choose filesystem paths.
- **PD-AR-06:** Periodic alerts are scheduled by an injected `Scheduler`; components do not own `setInterval` handles.
- **PD-AR-07:** Distance caches belong to an operation or an injected repository, never to module-level mutable state.
- **PD-AR-08:** Manifest refreshes go through a `ManifestClient` port; application code does not open HTTP requests.
