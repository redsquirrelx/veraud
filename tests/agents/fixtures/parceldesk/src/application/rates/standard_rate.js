'use strict';

class StandardRate {
  price(weightKg) {
    return weightKg * 2.5;
  }
}

module.exports = { StandardRate };
