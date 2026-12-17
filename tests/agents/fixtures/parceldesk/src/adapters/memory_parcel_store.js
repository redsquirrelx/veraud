'use strict';

class MemoryParcelStore {
  constructor() {
    this.parcels = new Map();
  }

  save(parcel) {
    this.parcels.set(parcel.trackingId, { ...parcel });
  }

  find(trackingId) {
    return this.parcels.get(trackingId) ?? null;
  }
}

module.exports = { MemoryParcelStore };
