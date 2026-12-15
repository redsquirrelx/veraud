# Main flows

1. **Intake.** The clerk scans a parcel; `IntakeService` validates it with the
   domain rules and saves it through `ParcelStore`.
2. **Quote.** `PricingService` combines billable weight, the tariff and the time
   of day read from `Clock`.
3. **Pickup notice.** After intake, `NotificationService` sends a pickup-ready
   notice through `Notifier`.
4. **Label.** The clerk prints a label through `LabelPrinter`.
5. **Daily report.** At closing, `DailyReportService` writes the dispatch sheet
   through `ReportSink`.
6. **Alerts.** At startup, `bootstrap` schedules `AlertScheduler` with `Scheduler`.
7. **Manifest.** A background adapter polls `ManifestClient` and updates local
   reference data.
