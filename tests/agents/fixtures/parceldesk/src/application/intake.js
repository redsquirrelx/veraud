'use strict';

const { FileParcelStore } = require('../adapters/file_parcel_store');
const { isAcceptable } = require('../domain/parcel');

class IntakeService {
  constructor() {
    this.store = new FileParcelStore('runtime/parcels.json');
  }

  register(parcel) {
    if (!isAcceptable(parcel)) {
      throw new Error('parcel rejected by domain rules');
    }
    this.store.save(parcel);
    return parcel.trackingId;
  }
}

module.exports = { IntakeService };
