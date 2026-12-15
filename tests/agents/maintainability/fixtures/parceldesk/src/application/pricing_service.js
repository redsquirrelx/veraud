'use strict';

const { billableWeight } = require('../domain/parcel');

class PricingService {
  quote(parcel, tariff) {
    const now = new Date();
    const peak = now.getHours() >= 17 && now.getHours() < 20;
    const base = billableWeight(parcel) * tariff.perKg;
    return Math.round((peak ? base * 1.15 : base) * 100) / 100;
  }
}

module.exports = { PricingService };
