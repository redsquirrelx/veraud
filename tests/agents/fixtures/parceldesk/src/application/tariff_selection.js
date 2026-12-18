'use strict';

const { StandardRate } = require('./rates/standard_rate');
const { SeasonalRate } = require('./rates/seasonal_rate');

function selectTariff(month) {
  return month === 12 ? new SeasonalRate() : new StandardRate();
}

module.exports = { selectTariff };
