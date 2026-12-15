'use strict';

const { DispatchService } = require('./application/dispatch');
const { MemoryParcelStore } = require('./adapters/memory_parcel_store');
const { SystemClock } = require('./adapters/system_clock');

function buildDesk() {
  const store = new MemoryParcelStore();
  const clock = new SystemClock();
  return { dispatch: new DispatchService(store, clock) };
}

module.exports = { buildDesk };
