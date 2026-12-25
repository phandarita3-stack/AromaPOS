import test from 'node:test';
import assert from 'node:assert/strict';
import { isFreshDriverSnapshot, watchDriver } from './watchDriver.js';

function setup(t) {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: 100000 });
  const state = { sent: [], requests: 0 };
  const geo = {
    watchPosition(update, error) {
      state.update = update;
      state.error = error;
      return 0;
    },
    getCurrentPosition(update, error, options) {
      assert.equal(options.maximumAge, 0);
      state.requests++;
      state.reply = update;
    },
    clearWatch(id) { state.cleared = id; }
  };
  state.stop = watchDriver(geo, p => state.sent.push(p.timestamp), () => state.stop());
  state.update({ timestamp: Date.now() });
  return state;
}

test('stationary driver sends fresh fixes through the 45 second expiry', t => {
  const s = setup(t);
  for (let i = 0; i < 4; i++) {
    t.mock.timers.tick(15000);
    s.reply({ timestamp: Date.now() });
  }
  assert.deepEqual(s.sent, [100000, 115000, 130000, 145000, 160000]);
  s.stop();
});

test('movement postpones refresh and pause ignores outstanding callbacks', t => {
  const s = setup(t);
  t.mock.timers.tick(10000);
  s.update({ timestamp: Date.now() });
  t.mock.timers.tick(5000);
  assert.equal(s.requests, 0);
  t.mock.timers.tick(10000);
  s.stop();
  s.reply({ timestamp: Date.now() });
  s.update({ timestamp: Date.now() });
  t.mock.timers.tick(60000);
  assert.equal(s.requests, 1);
  assert.equal(s.cleared, 0);
  assert.deepEqual(s.sent, [100000, 110000]);
});

test('ignore duplicate and outdated fixes and stop on permission loss', t => {
  const s = setup(t);
  t.mock.timers.tick(15000);
  s.reply({ timestamp: 100000 });
  t.mock.timers.tick(15000);
  s.reply({ timestamp: 101000 });
  s.error({ code: 1 });
  t.mock.timers.tick(60000);
  assert.equal(s.requests, 2);
  assert.deepEqual(s.sent, [100000]);
  assert.equal(s.cleared, 0);
});

test('customer map considers destination-only, fresh, and stale snapshots separately', () => {
  const destinationOnly = { status: 'ASSIGNED', destinationLatitude: 11.5525, destinationLongitude: 104.9228 };
  assert.equal(isFreshDriverSnapshot(destinationOnly, 100000, ''), false);

  const fresh = { ...destinationOnly, status: 'OUT_FOR_DELIVERY', latitude: 11.553, longitude: 104.923, updatedAt: 99000, accuracy: 12 };
  assert.equal(isFreshDriverSnapshot(fresh, 100000, ''), true);

  const stale = { ...fresh, updatedAt: 54001 };
  assert.equal(isFreshDriverSnapshot(stale, 100000, ''), false);
  assert.equal(isFreshDriverSnapshot(fresh, 145001, ''), false);
  assert.equal(isFreshDriverSnapshot(fresh, 100000, 'offline'), false);
});
