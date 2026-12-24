import { activeDelivery, canDispatch, Dispatch } from '../delivery/Dispatch';
import { ReceiptModal } from '../pos/ReceiptModal';
import { useEffect, useMemo, useState } from 'react';
import { DollarSign, ShoppingBag, Package, Boxes, RefreshCw, Lock, ArrowUpRight, ChevronRight, Bike } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { UserAvatar } from '../common/UserAvatar';
import { soundService } from '../../services/soundService';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const money = value => '$' + Number(value || 0).toLocaleString('en-US', {
  minimumFractionDigits: 2, maximumFractionDigits: 2
});

function Options({ options, value, onChange, light }) {
  return (
    <div className={`flex flex-wrap rounded-xl p-1 text-xs font-semibold ${light ? 'bg-[#ebece9]' : 'bg-slate-800'}`}>
      {options.map(([key, label]) => (
        <button key={key} aria-pressed={value === key} onClick={() => onChange(key)}
          className={`grow rounded-lg px-2.5 py-2 ${key === value
            ? 'bg-white text-[#20242b] shadow-sm'
            : light ? 'text-[#525861] hover:bg-white/60' : 'text-slate-300 hover:bg-slate-700'}`}>
          {label}
        </button>
      ))}
    </div>
  );
}

export const Dashboard = () => {
  const {
    orders = [], products = [], lowStockProducts = [], lowStockIngredients = [],
    permissions, setReceiptModalView, setActiveTab, setReceiptModalOrder, lockScreen,
    dashboardRange: timeRange, setDashboardRange: setTimeRange,
    dashboardFeed: feedFilter, setDashboardFeed: setFeedFilter,
    liveSyncStatus, refreshDataSilently, user, setIsProfileModalOpen,
    theme
  } = useApp();
  const [dispatchOrder, setDispatchOrder] = useState(null);
  const canSeeOrders = permissions.allowedTabs.includes('orders');
  const canSeeStock = permissions.allowedTabs.includes('inventory');
  const showReceipt = order => {
    setReceiptModalView('customer');
    setReceiptModalOrder(order);
  };
  const { isKhmer, formatKHR } = useLanguage();
  const t = (en, km) => isKhmer ? km : en;
  const [today, setToday] = useState(() => new Date().toDateString());
  useEffect(() => {
    const timer = setInterval(() => setToday(new Date().toDateString()), 60000);
    return () => clearInterval(timer);
  }, []);
  const dayCount = { today: 1, yesterday: 1, week: 7, month: 30 }[timeRange];
  const filteredOrders = useMemo(() => {
    const end = new Date(today);
    if (timeRange !== 'yesterday') end.setDate(end.getDate() + 1);
    const start = new Date(end);
    start.setDate(start.getDate() - (dayCount || 0));
    return orders.filter(order => {
      if (['REFUNDED', 'CANCELLED'].includes(order.status)) return false;
      if (!dayCount) return true;
      const date = new Date(order.createdAt);
      return date >= start && date < end;
    });
  }, [orders, timeRange, dayCount, today]);

  const timeline = useMemo(() => {
    const slots = new Map();
    const locale = isKhmer ? 'km-KH' : 'en-US';
    if (dayCount === 1) {
      for (let h = 0; h < 24; h++) {
        slots.set(h, { label: `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`, sales: 0, tickets: 0 });
      }
    } else if (dayCount) {
      for (let i = dayCount - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const label = date.toLocaleDateString(locale, dayCount === 7 ? { weekday: 'short' } : { month: 'short', day: 'numeric' });
        slots.set(date.toDateString(), { label, sales: 0, tickets: 0 });
      }
    }
    for (const order of filteredOrders) {
      const date = new Date(order.createdAt);
      if (Number.isNaN(date.getTime())) continue;
      const key = dayCount === 1 ? date.getHours() : dayCount ? date.toDateString() : date.getFullYear() * 12 + date.getMonth();
      if (!slots.has(key)) {
        const label = date.toLocaleDateString(locale, { month: 'short', year: 'numeric' });
        slots.set(key, { label, sales: 0, tickets: 0, key });
      }
      const slot = slots.get(key);
      slot.sales += Number(order.total || 0);
      slot.tickets++;
    }
    const result = [...slots.values()];
    return dayCount ? result : result.sort((a, b) => a.key - b.key);
  }, [filteredOrders, dayCount, today, isKhmer]);

  const revenue = filteredOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const online = filteredOrders.filter(order => order.channel === 'ONLINE_ECOMMERCE').length;
  const units = filteredOrders.reduce((sum, order) =>
    sum + (order.items || []).reduce((total, item) => total + Number(item.quantity ?? 1), 0), 0);
  const alerts = lowStockIngredients.length + lowStockProducts.length;
  const stockNote = alerts
    ? `${lowStockProducts.length} ${t(lowStockProducts.length === 1 ? 'product' : 'products', 'ទំនិញ')} · ${lowStockIngredients.length} ${t(lowStockIngredients.length === 1 ? 'ingredient' : 'ingredients', 'គ្រឿងផ្សំ')}`
    : t('View inventory', 'មើលស្តុក');
  const bestsellers = useMemo(() => {
    const items = new Map();
    for (const order of filteredOrders) {
      for (const item of order.items || []) {
        const id = item.productId || item.name || item.productName;
        if (!items.has(id)) {
          const product = products.find(p => p.id === id || p.name === id);
          const name = (isKhmer && (item.nameKm || product?.nameKm)) || item.name || item.productName || product?.name;
          items.set(id, { id, name, count: 0, revenue: 0 });
        }
        const entry = items.get(id);
        const quantity = Number(item.quantity ?? 1);
        entry.count += quantity;
        entry.revenue += Number(item.subtotal ?? item.total ?? ((item.unitPrice ?? item.price ?? 0) * quantity));
      }
    }
    return [...items.values()].sort((a, b) => b.count - a.count).slice(0, 5);
  }, [filteredOrders, products, isKhmer]);

  // 5. Filtered Feed Orders
  const filteredFeedOrders = useMemo(() => {
    return filteredOrders.filter((o) => {
      if (feedFilter === 'all') return true;
      if (feedFilter === 'pos') return o.channel !== 'ONLINE_ECOMMERCE';
      if (feedFilter === 'online') return o.channel === 'ONLINE_ECOMMERCE';
      if (feedFilter === 'delivery') return o.orderType === 'DELIVERY' || o.fulfillmentType === 'DELIVERY';
      return true;
    }).slice(0, 7);
  }, [filteredOrders, feedFilter]);

  const activeDeliveriesList = useMemo(() => orders.filter(activeDelivery), [orders]);

  const light = theme === 'white';
  const muted = light ? 'text-[#525861]' : 'text-slate-400';
  const card = `min-w-0 rounded-2xl border p-4 sm:p-5 ${light ? 'bg-white border-[#e4e5e3] shadow-xs' : 'bg-slate-900 border-slate-800'}`;
  const link = `flex items-center gap-1 text-sm font-semibold hover:underline ${light ? 'text-[#047857]' : 'text-emerald-300'}`;
  const row = `flex items-center justify-between gap-3 w-full text-left py-3 border-b last:border-0 ${light ? 'border-[#edeeec]' : 'border-slate-800'}`;
  const iconButton = `p-2.5 rounded-xl border hover:border-amber-500 ${light ? 'bg-white border-[#e4e5e3]' : 'bg-slate-900 border-slate-700'}`;
  const empty = `py-8 text-center text-sm ${muted}`;
  const count = filteredOrders.length;
  const viewReports = permissions.allowedTabs.includes('reports')
    ? () => setActiveTab('reports', { period: timeRange }) : undefined;
  const viewOrders = canSeeOrders
    ? () => setActiveTab('orders', { period: timeRange }) : undefined;
  const stats = [
    [DollarSign, t('Revenue', 'ចំណូលលក់សរុប'), money(revenue), formatKHR(revenue), 'bg-[#fff2d6] text-[#924400]', viewReports],
    [ShoppingBag, t('Orders', 'ការកុម្ម៉ង់សរុប'), count, `${count - online} POS · ${online} ${t('online', 'អនឡាញ')}`, 'bg-blue-100 text-blue-800', viewOrders],
    [Package, t('Items sold', 'ទំនិញលក់បាន'), units, canSeeStock ? `${money(count ? revenue / count : 0)} ${t('avg. order', 'មធ្យមភាគ')}` : t('All products', 'ទំនិញទាំងអស់'), 'bg-teal-100 text-teal-800'],
    canSeeStock ? [Boxes, t('Low stock', 'ស្តុកជិតអស់'), alerts, stockNote, 'bg-rose-100 text-rose-800', () => setActiveTab('inventory', alerts ? { stock: lowStockProducts.length ? 'products' : 'ingredients' } : undefined)] :
      [DollarSign, t('Average order', 'មធ្យមភាគ'), money(count ? revenue / count : 0), formatKHR(count ? revenue / count : 0), 'bg-rose-100 text-rose-800']
  ];

  return (
    <div className={`min-w-0 flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 font-sans tabular-nums [&_button]:cursor-pointer [&_button]:transition-colors [&_h2]:text-base [&_h2]:font-semibold ${light ? 'bg-[#f8f8f6] text-[#20242b]' : 'bg-slate-950 text-slate-100'}`}>
      <div className="mx-auto max-w-[1500px] space-y-4 sm:space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 max-sm:[&>div:last-child]:order-first">
          <h1 className="text-2xl font-semibold tracking-tight max-sm:order-first">{t('Store overview', 'ផ្ទាំងគ្រប់គ្រងអាជីវកម្ម')}</h1>
          <Options light={light} value={timeRange} onChange={setTimeRange} options={[
            ['today', t('Today', 'ថ្ងៃនេះ')], ['yesterday', t('Yesterday', 'ម្សិលមិញ')],
            ['week', t('7 days', '៧ ថ្ងៃ')], ['month', t('30 days', '៣០ ថ្ងៃ')], ['all', t('All time', 'ទាំងអស់')]
          ]} />
          <div className="flex items-center gap-2">
            <button className={iconButton} title={t('Refresh', 'ទាញទិន្នន័យថ្មីភ្លាមៗ')} onClick={() => {
              soundService.playBeepSound();
              refreshDataSilently(false);
            }}><RefreshCw size={17} className={liveSyncStatus === 'syncing' ? 'animate-spin' : ''} /></button>
            <button className={iconButton} title={t('Lock screen', 'ចាក់សោ PIN')} onClick={lockScreen}><Lock size={17} /></button>
          </div>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5">
          {stats.map(([Icon, label, value, note, tone, action]) => {
            const Tag = action ? 'button' : 'article';
            return (
              <Tag key={label} className={`${card} flex flex-col items-start text-left ${action ? 'hover:border-emerald-500 hover:shadow-sm focus-visible:outline-emerald-500' : ''}`} onClick={action}>
                <div className="flex w-full items-center gap-2 text-sm font-semibold">
                  <Icon size={30} className={`shrink-0 rounded-lg p-1.5 ${tone}`} />{label}
                  {action && <ArrowUpRight size={16} aria-hidden="true" className="ml-auto shrink-0 text-emerald-600" />}
                </div>
                <p className="mt-3 w-full text-xl sm:text-3xl font-semibold tracking-tight break-words">{value}</p>
                <div className={`mt-1 text-xs sm:text-sm ${muted}`}>{note}</div>
              </Tag>
            );
          })}
        </div>

        <div className="grid xl:grid-cols-3 gap-5">
          <section className={`${card} xl:col-span-2`}>
            <div className="flex justify-between gap-2 items-center flex-wrap">
              <h2>{t('Sales trend', 'ចំណូលលក់')}</h2>
              {viewReports && <button className={link} onClick={viewReports}>{t('View reports', 'មើលរបាយការណ៍លម្អិត')} <ArrowUpRight size={16} /></button>}
            </div>
            <div className="h-64 mt-6">
              {!count ? <p className={empty}>{t('No sales in this period', 'មិនទាន់មានទិន្នន័យលក់ទេ')}</p> :
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timeline} margin={{ right: 18, top: 8 }}>
                    <defs>
                      <linearGradient id="salesFade" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.32} />
                        <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke={light ? '#e7e5e4' : '#334155'} strokeDasharray="4 4" />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} minTickGap={24} fontSize={12} stroke={light ? '#57534e' : '#94a3b8'} />
                    <YAxis tickFormatter={v => '$' + v} tickLine={false} axisLine={false} fontSize={12} stroke={light ? '#57534e' : '#94a3b8'} />
                    <Tooltip content={({ active, payload, label }) => active && payload?.length ? (
                      <div className={`${card} text-sm`}>
                        {label} · {payload[0].payload.tickets} {t('orders', 'ការកុម្ម៉ង់')}
                        <p className="font-semibold">{money(payload[0].value)}</p>
                      </div>
                    ) : null} />
                    <Area isAnimationActive={false} type="monotone" dataKey="sales" stroke="#ed9609" strokeWidth={3} fill="url(#salesFade)" dot={timeline.length === 1} />
                  </AreaChart>
                </ResponsiveContainer>}
            </div>
          </section>
          <section className={card}>
            <h2>{t('Bestsellers', 'ទំនិញលក់ដាច់បំផុត')}</h2>
            {!bestsellers.length && <p className={empty}>{t('No items sold', 'មិនទាន់មានទិន្នន័យលក់ទេ')}</p>}
            <ol className="mt-5 space-y-4">
              {bestsellers.map((item, i) => (
                <li key={item.id} className="flex gap-3 items-center text-sm">
                  <span className={muted}>0{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2 font-medium">
                      <span className="truncate" title={item.name}>{item.name}</span>
                      {money(item.revenue)}
                    </div>
                    <div className={`flex gap-3 items-center text-xs ${muted}`}>
                      <div className="flex-1 rounded-full h-1 bg-stone-400/20">
                        <div className="h-full rounded-full bg-[#fbb129]" style={{width: (100 * item.count / (bestsellers[0].count || 1)) + '%'}} />
                      </div>
                      {item.count} {t('sold', 'មុខ')}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {canSeeOrders && <section className={`${card} xl:col-span-2`}>
            <div className="flex flex-wrap justify-between gap-3 items-center mb-2">
              <h2>{t('Recent orders', 'ប្រតិបត្តិការលក់ថ្មីៗ')}</h2>
              <Options light={light} value={feedFilter} onChange={setFeedFilter} options={[
                ['all', t('All', 'ទាំងអស់')], ['pos', 'POS'], ['online', t('Online', 'អនឡាញ')], ['delivery', t('Delivery', 'ដឹកជញ្ជូន')]
              ]} />
            </div>
            {!filteredFeedOrders.length && <p className={empty}>{t('No matching orders', 'មិនមានប្រតិបត្តិការត្រូវបង្ហាញទេ')}</p>}
            {filteredFeedOrders.map(order => (
              <button key={order.id} className={`${row} text-sm hover:bg-[#fbb129]/10`} onClick={() => showReceipt(order)}>
                <span className="flex-1 min-w-0">
                  <strong>#{String(order.orderNumber || order.id).replace(/^#/, '')}</strong> · {order.channel === 'ONLINE_ECOMMERCE' ? t('Online', 'អនឡាញ') : 'POS'}
                  <span className={`block truncate text-xs ${muted}`}>
                    {order.customerName || t('Walk-in', 'ភ្ញៀវទូទៅ')} · {new Date(order.createdAt).toLocaleString()} · {order.paymentMethod}
                  </span>
                </span>
                {money(order.total)} <ChevronRight size={16} />
              </button>
            ))}
            <button className={`${link} mt-4`} onClick={() => setActiveTab('orders', { period: timeRange, feed: feedFilter })}>{t('View orders', 'មើលបញ្ជីកម្ម៉ង់')} <ChevronRight size={16} /></button>
          </section>}
          <aside className={canSeeOrders ? 'space-y-5 min-w-0 text-sm' : 'space-y-5 min-w-0 text-sm xl:col-span-3'}>
            {canSeeOrders && <section className={card}>
              <h2 className="flex gap-2 items-center"><Bike size={18} />{t('Active deliveries', 'អ្នកដឹកជញ្ជូនកំពុងធ្វើដំណើរ')} ({activeDeliveriesList.length})</h2>
              {!activeDeliveriesList.length && <p className={`mt-3 ${muted}`}>{t('No deliveries in transit', 'បច្ចុប្បន្នគ្មានការដឹកជញ្ជូនកំពុងដំណើរការទេ')}</p>}
              {activeDeliveriesList.map(order => (
                <button key={order.id} className={`${row} hover:text-amber-600`} onClick={() => canDispatch(user) ? setDispatchOrder(order) : showReceipt(order)}>
                  <span className="truncate">{order.orderNumber || order.id} · {order.customerName}<br />{order.deliveryAddress}
                    {canDispatch(user) && <span className="block text-emerald-700 font-semibold">{order.driverName ? t('Track driver', 'តាមដានអ្នកដឹកជញ្ជូន') : t('Assign driver', 'ចាត់តាំងអ្នកដឹកជញ្ជូន')}</span>}
                  </span>
                  <ChevronRight size={16} />
                </button>
              ))}
            </section>}
            {canSeeStock && <section className={card}>
              <div className="flex justify-between gap-2 flex-wrap">
                <h2>{t('Low ingredients', 'គ្រឿងផ្សំជិតអស់')}</h2>
                <button className={link} onClick={() => setActiveTab('inventory', lowStockIngredients.length ? { stock: 'ingredients' } : undefined)}>{t('Manage', 'គ្រប់គ្រង')}</button>
              </div>
              {!lowStockIngredients.length && <p className={`mt-3 ${muted}`}>{t('Stock levels healthy', 'ស្តុកគ្រប់គ្រាន់')}</p>}
              {lowStockIngredients.slice(0, 4).map(ing => {

                return (
                  <div key={ing.id} className={row}>
                    <span>{(isKhmer && ing.nameKm) || ing.name} · {ing.stock} {ing.unit}</span>

                  </div>
                );
              })}
            </section>}
            <div className={`${card} flex gap-2 items-center`}>
              <UserAvatar user={user} size="sm" shape="rounded-xl" />
              <span className="truncate flex-1">{user?.name}</span>
              <button className={link} onClick={() => setIsProfileModalOpen(true)}>{t('Edit profile', 'កែប្រែគណនី')}</button>
            </div>
          </aside>
        </div>
      </div>
      {dispatchOrder && <Dispatch order={dispatchOrder} onClose={() => setDispatchOrder(null)}/>}
      {canSeeOrders && <ReceiptModal />}
    </div>
  );
};
