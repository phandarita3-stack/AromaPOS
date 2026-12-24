import test from 'node:test';
import assert from 'node:assert/strict';
import { deliveryRows, deliverySummary } from './deliveryData.js';

const order = {
  id: 'ord-123', orderType: 'DELIVERY', status: 'COMPLETED', deliveryStatus: 'DELIVERED',
  total: 4.15, cashierName: 'Online Store', driverName: 'Rider',
  createdAt: '2026-12-23T09:00:00', pickedUpAt: '2026-12-23T09:15:00', deliveredAt: '2026-12-23T09:45:00'
};
const filter = { cashier: 'all' };

test('exclude seed and pickup, keep sales completion separate from delivery', () => {
  const rows = deliveryRows([{...order,id:'ord-6'}, {...order,orderType:'PICKUP'}, {...order,deliveryStatus:null}]);
  assert.deepEqual(rows.map(r => r.status), ['PENDING']);
});

test('exclude refunds and cancellations from delivered value and incomplete durations from timing', () => {
  const rows = deliveryRows([order, {...order,id:'b',status:'REFUNDED'}, {...order,id:'c',status:'CANCELLED'},
    {...order,id:'d',pickedUpAt:null}, {...order,id:'e',deliveredAt:order.createdAt}]);
  const {count,value,onTime,measured} = deliverySummary(rows,filter,'','',30);
  assert.deepEqual({count,value,onTime,measured},{count:3,value:12.45,onTime:1,measured:1});
  assert.equal(deliverySummary(rows,filter,'','',29).onTime,0);
});

test('combine inclusive date range, cashier, driver and status', () => {
  const rows = deliveryRows([order]);
  const scope = {cashier:'Online Store',startDate:'2026-12-23',endDate:'2026-12-23'};
  assert.equal(deliverySummary(rows,scope,'Rider','DELIVERED',30).count,1);
  for (const change of [{cashier:'Other'},{startDate:'2026-12-24'},{endDate:'2026-12-22'}]) {
    assert.equal(deliverySummary(rows,{...scope,...change},'','',30).list.length,0);
  }
  assert.equal(deliverySummary(rows,scope,'Other','',30).list.length,0);
  assert.equal(deliverySummary(rows,scope,'','PENDING',30).list.length,0);
});
