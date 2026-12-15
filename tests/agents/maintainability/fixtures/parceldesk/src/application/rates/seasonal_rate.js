'use strict';

class SeasonalRate {
  price(weightKg) {
    return weightKg * 3.2;
  }
}

module.exports = { SeasonalRate };
