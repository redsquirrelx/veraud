'use strict';

class HttpCarrierReader {
  read(trackingId) {
    return { carrier: 'http', id: trackingId, raw: '<tracking/>' };
  }
}

class FileCarrierReader {
  read(trackingId) {
    return { carrier: 'file', id: trackingId, raw: 'tracking' };
  }
}

module.exports = { HttpCarrierReader, FileCarrierReader };
