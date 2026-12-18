'use strict';

/**
 * Structural contracts used by the application layer.
 * Adapters implement these shapes; application code never imports adapters.
 */
class ParcelStore {
  save(parcel) { throw new Error('not implemented'); }
  find(trackingId) { throw new Error('not implemented'); }
}

class Clock {
  now() { throw new Error('not implemented'); }
}

class Notifier {
  async pickupReady(parcel) { throw new Error('not implemented'); }
}

class LabelPrinter {
  print(parcel) { throw new Error('not implemented'); }
}

class ReportSink {
  write(name, content) { throw new Error('not implemented'); }
}

class Scheduler {
  every(milliseconds, handler) { throw new Error('not implemented'); }
}

class ManifestClient {
  async latest() { throw new Error('not implemented'); }
}

module.exports = {
  ParcelStore, Clock, Notifier, LabelPrinter, ReportSink, Scheduler, ManifestClient,
};
