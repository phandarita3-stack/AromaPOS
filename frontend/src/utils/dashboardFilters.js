export function salesPeriod(period, now = new Date()) {
  const day = (offset) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  };
  const daysAgo = { today: 0, yesterday: 1, week: 6, month: 29 }[period];
  if (!Number.isInteger(daysAgo)) return { datePreset: 'all', startDate: '', endDate: '' };
  return { datePreset: period, startDate: day(daysAgo), endDate: day(period === 'yesterday' ? 1 : 0) };
}

export function initialSalesPeriod() {
  const query = new URLSearchParams(window.location.search);
  return salesPeriod(query.get('period'));
}

export function needsRestock(product) {
  return product.stock <= (product.minStock ?? 5) || Boolean(product.isAutoDisabled);
}
