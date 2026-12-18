'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { isAcceptable, billableWeight } = require('../src/domain/parcel');
const { DispatchService } = require('../src/application/dispatch');
const { MemoryParcelStore } = require('../src/adapters/memory_parcel_store');

test('domain rejects overweight parcels', () => {
  assert.equal(isAcceptable({ weightKg: 31, lengthCm: 10, widthCm: 10, heightCm: 10 }), false);
});

test('dispatch uses the injected store and clock', () => {
  const store = new MemoryParcelStore();
  store.save({ trackingId: 'PD-1', status: 'ready' });
  const clock = { now: () => new Date('2026-01-01T00:00:00Z') };
  const dispatch = new DispatchService(store, clock);
  const released = dispatch.release('PD-1');
  assert.equal(released.releasedAt, '2026-01-01T00:00:00.000Z');
  assert.equal(released.status, 'ready');
});

test('memory stores keep instances independent', () => {
  const first = new MemoryParcelStore();
  const second = new MemoryParcelStore();
  first.save({ trackingId: 'PD-2' });
  assert.equal(second.find('PD-2'), null);
});

test('billable weight uses the larger of actual and volumetric weight', () => {
  const parcel = { weightKg: 1, lengthCm: 50, widthCm: 50, heightCm: 50 };
  assert.equal(billableWeight(parcel), 25);
});
