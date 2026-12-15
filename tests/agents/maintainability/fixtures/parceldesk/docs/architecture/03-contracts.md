# Ports and contracts

- `ParcelStore.save(parcel)` and `ParcelStore.find(trackingId)` persist and
  retrieve a parcel without exposing storage technology.
- `Clock.now()` returns a `Date`; callers never read the system clock directly.
- `Notifier.pickupReady(parcel)` delivers a notice; failures do not change the
  parcel state.
- `LabelPrinter.print(parcel)` sends a label; it returns nothing.
- `ReportSink.write(name, content)` stores a report; the caller supplies a
  logical name, not a filesystem path.
- `Scheduler.every(milliseconds, handler)` starts a periodic job and returns a
  handle with `stop()`.
- `ManifestClient.latest()` returns the parsed manifest document.
