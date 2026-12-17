# Ownership of ports and adapters

| Area | Owner | Boundary |
| --- | --- | --- |
| Parcel rules | `domain` | Pure values and decisions |
| Intake | `application/intake.js` | `ParcelStore` port |
| Pricing | `application/pricing_service.js` | `Clock` port |
| Pickup notices | `application/notifications.js` | `Notifier` port |
| Label printing | `application/labels.js` | `LabelPrinter` port |
| Daily report | `application/reports.js` | `ReportSink` port |
| Alert scheduling | `application/alerts.js` | `Scheduler` port |
| Route distances | `application/route_planner.js` | Operation-owned cache |
| Manifest sync | `application/manifest_sync.js` | `ManifestClient` port |

## Port ownership

- **PD-OWN-01:** `IntakeService` depends on `ParcelStore`; `FileParcelStore` belongs to the composition root.
- **PD-OWN-02:** `PricingService` depends on `Clock`; the system clock is chosen in `bootstrap`.
- **PD-OWN-03:** `NotificationService` depends on `Notifier`; the carrier hook is an adapter.
- **PD-OWN-04:** `LabelService` depends on `LabelPrinter`; the host command lives in an adapter.
- **PD-OWN-05:** `DailyReportService` depends on `ReportSink`; the filesystem lives in an adapter.
- **PD-OWN-06:** `AlertScheduler` depends on `Scheduler`; the interval is owned by the composition root.
- **PD-OWN-07:** `RoutePlanner` keeps no cache outside the instance or the operation.
- **PD-OWN-08:** `ManifestSync` depends on `ManifestClient`; `node:http` lives in an adapter.
