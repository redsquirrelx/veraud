# ParcelDesk

ParcelDesk is the front-desk console of a small courier office. It accepts
incoming parcels, prices them, queues pickup notices, prints labels and writes
the daily dispatch sheet.

## Layout

- `src/domain` - parcel acceptance rules and billable weight. No I/O.
- `src/application` - intake, pricing, notifications, labels, reports, alerts,
  route distances, manifest sync and dispatch.
- `src/adapters` - file and in-memory stores, the system clock.
- `src/bootstrap.js` - wires the console; the only place that selects adapters.

## Run

```console
npm start
npm test
```

`npm start` only assembles the console and prints that it is ready.
