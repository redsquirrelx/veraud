'use strict';

const { execFileSync } = require('node:child_process');

class LabelService {
  print(parcel) {
    execFileSync('lp', ['-d', 'front-desk', '-o', 'media=4x6', parcel.trackingId]);
  }
}

module.exports = { LabelService };
