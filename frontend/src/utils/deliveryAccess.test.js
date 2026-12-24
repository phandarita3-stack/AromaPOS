import test from 'node:test';
import assert from 'node:assert/strict';
import { saveDeliveryKey, deliveryKey, clearDeliveryKeys } from './deliveryAccess.js';

class Store {
  getItem(k) { return this[k] ?? null; }
  setItem(k, value) { this[k] = value; }
  removeItem(k) { delete this[k]; }
}

test('checkout access survives a new tab, stays scoped and expires', t => {
  t.mock.timers.enable({ apis: ['Date'], now: 100000 });
  globalThis.window = globalThis;
  globalThis.localStorage = new Store();
  globalThis.sessionStorage = new Store();
  saveDeliveryKey('buyer', '1045', 'private');
  globalThis.sessionStorage = new Store();
  assert.equal(deliveryKey('buyer', '1045'), 'private');
  assert.equal(deliveryKey('other', '1045'), null);
  assert.equal(deliveryKey('buyer', '1044'), null);
  t.mock.timers.tick(43200000);
  assert.equal(deliveryKey('buyer', '1045'), null);
});

test('legacy keys migrate and logout removes only tracking data', () => {
  sessionStorage.setItem('delivery:buyer:1044', 'old');
  localStorage.setItem('theme', 'dark');
  assert.equal(deliveryKey('buyer', '1044'), 'old');
  assert.ok(localStorage.getItem('delivery:buyer:1044'));
  clearDeliveryKeys();
  assert.equal(deliveryKey('buyer', '1044'), null);
  assert.equal(localStorage.getItem('theme'), 'dark');
});
