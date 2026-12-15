'use strict';

class DispatchService {
  constructor(store, clock) {
    this.store = store;
    this.clock = clock;
  }

  release(trackingId) {
    const parcel = this.store.find(trackingId);
    if (!parcel) {
      throw new Error(`unknown parcel ${trackingId}`);
    }
    return { ...parcel, releasedAt: this.clock.now().toISOString() };
  }
}

module.exports = { DispatchService };
