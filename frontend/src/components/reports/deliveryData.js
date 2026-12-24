// Spring OrderService initializes ord-6 as a sample delivery on every startup.
export function deliveryRows(orders) {
  return orders.filter(o => o.id !== 'ord-6' && (o.orderType === 'DELIVERY' || o.fulfillmentType === 'DELIVERY'))
    .map(o => {
      const status = ['REFUNDED', 'CANCELLED'].includes(o.status) ? o.status :
        o.deliveryStatus || (['READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(o.status) ? o.status : 'PENDING');
      const elapsed = Date.parse(o.deliveredAt) - Date.parse(o.pickedUpAt);
      return {
        id: o.id, number: o.orderNumber || o.id, cashier: o.cashierName,
        driver: o.driverName?.trim() || '', status, total: o.total,
        created: o.createdAt, pickup: o.pickedUpAt, delivered: o.deliveredAt,
        minutes: status === 'DELIVERED' && elapsed >= 0 ? elapsed / 60000 : null
      };
    }).sort((a,b) => Date.parse(b.created) - Date.parse(a.created));
}

export function deliverySummary(rows, {startDate, endDate, cashier}, driver, status, target) {
  const list = rows.filter(r => {
    const day = r.created?.slice(0,10);
    return (!startDate || day >= startDate) && (!endDate || day <= endDate) &&
      (cashier === 'all' || r.cashier === cashier) &&
      (!driver || r.driver === driver) && (!status || r.status === status);
  });
  const completed = list.filter(r => r.status === 'DELIVERED');
  const timed = completed.filter(r => r.minutes !== null);
  return {list, count: completed.length, measured: timed.length,
    onTime: timed.filter(r => r.minutes <= target).length,
    value: completed.reduce((sum,r) => sum + Math.round(r.total * 100), 0) / 100};
}
