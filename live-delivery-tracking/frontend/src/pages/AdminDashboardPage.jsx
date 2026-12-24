import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import {
  Check,
  Copy,
  ExternalLink,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Users
} from 'lucide-react';
import { api } from '../services/api';
import { createTrackingSocket } from '../services/socket';
import { animateMarkerTo, createDriverIcon, createStoreIcon } from '../utils/geo';
import { LanguageToggle, useLanguage } from '../i18n/translations';
import { useAuthSession } from '../hooks/useAuthSession';
import AuthLoginCard from '../components/AuthLoginCard';
import StatusBadge from '../components/StatusBadge';

export default function AdminDashboardPage() {
  const { t } = useLanguage();
  const {
    token,
    user: adminUser,
    error: authError,
    loggingIn,
    login,
    logout
  } = useAuthSession({
    tokenKey: 'tracking_admin_token',
    userKey: 'tracking_admin_user',
    requiredRole: 'ADMIN'
  });

  const [stores, setStores] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedDrivers, setSelectedDrivers] = useState({});
  const [copiedOrderId, setCopiedOrderId] = useState('');
  const [loadingData, setLoadingData] = useState(false);

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const driverMarkersRef = useRef(new Map());
  const storeMarkersRef = useRef([]);

  const loadOverview = useCallback(async () => {
    if (!token) return;
    setLoadingData(true);
    try {
      const data = await api.getAdminOverview(token);
      setStores(data.stores || []);
      setDrivers(data.drivers || []);
      setOrders(data.orders || []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        logout();
      }
    } finally {
      setLoadingData(false);
    }
  }, [token, logout]);

  useEffect(() => {
    if (token) loadOverview();
  }, [token, loadOverview]);

  useEffect(() => {
    if (!token || !mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [11.5564, 104.9282],
      zoom: 13
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      driverMarkersRef.current.clear();
      storeMarkersRef.current = [];
    };
  }, [token]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    storeMarkersRef.current.forEach((m) => m.remove());
    storeMarkersRef.current = stores.map((store) =>
      L.marker([store.lat, store.lng], { icon: createStoreIcon() })
        .addTo(map)
        .bindPopup(`<strong>${store.name}</strong><br/>${store.address}`)
    );

    drivers.forEach((driver) => {
      if (typeof driver.lat !== 'number' || typeof driver.lng !== 'number') return;
      const existing = driverMarkersRef.current.get(driver.id);
      const popupHtml = `
        <strong>${driver.name}</strong><br/>
        ${driver.vehicleType || ''} (${driver.vehiclePlate || ''})<br/>
        Active orders: ${driver.activeOrderIds?.length || 0}
      `;
      if (!existing) {
        const marker = L.marker([driver.lat, driver.lng], {
          icon: createDriverIcon(driver.name.split(' ')[0])
        })
          .addTo(map)
          .bindPopup(popupHtml);
        driverMarkersRef.current.set(driver.id, marker);
      } else {
        animateMarkerTo(existing, driver.lat, driver.lng, 1000);
        existing.setPopupContent(popupHtml);
      }
    });
  }, [stores, drivers]);

  useEffect(() => {
    if (!token) return;
    const socket = createTrackingSocket();

    socket.on('connect', () => socket.emit('admin:join', { token }));
    socket.on('admin:driver_location', (payload) => {
      setDrivers((prev) =>
        prev.map((d) =>
          d.id === payload.driverId
            ? {
                ...d,
                lat: payload.lat,
                lng: payload.lng,
                lastLocationAt: payload.timestamp,
                activeOrderIds: payload.activeOrderIds || d.activeOrderIds
              }
            : d
        )
      );
    });
    socket.on('admin:order_updated', loadOverview);

    return () => socket.disconnect();
  }, [token, loadOverview]);

  const handleAssign = async (orderId) => {
    const driverId = selectedDrivers[orderId];
    if (!driverId) return;
    try {
      await api.assignOrderDriver(token, orderId, driverId);
      await loadOverview();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleCreateDemoOrder = async () => {
    try {
      await api.createAdminOrder(token, {
        customerName: 'Sreynoch Pov',
        customerPhone: '+855 89 456 123',
        customerAddress: 'Independence Monument, Chamkar Mon, Phnom Penh',
        customerLat: 11.5564,
        customerLng: 104.9282,
        itemsSummary: '2x Iced Latte, 1x Almond Croissant',
        totalAmount: 12.5
      });
      await loadOverview();
    } catch (err) {
      alert(err.message);
    }
  };

  const copyTrackingUrl = async (order) => {
    const fullUrl = `${window.location.origin}${order.trackingUrl}`;
    await navigator.clipboard.writeText(fullUrl);
    setCopiedOrderId(order.id);
    setTimeout(() => setCopiedOrderId(''), 1800);
  };

  if (!token || !adminUser) {
    return (
      <AuthLoginCard
        title={t('adminTitle')}
        subtitle={t('adminLoginHint')}
        icon={<ShieldCheck className="h-6 w-6" />}
        iconClassName="bg-slate-900 text-amber-400"
        defaultEmail="admin@aroma.com"
        demoCredentials={['admin@aroma.com / password123']}
        error={authError}
        loading={loggingIn}
        onSubmit={login}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-10">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-xs font-semibold text-slate-500 hover:text-slate-900">
              ← {t('backHome')}
            </Link>
            <h1 className="text-base sm:text-lg font-bold text-slate-900">{t('adminTitle')}</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCreateDemoOrder}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
            >
              <Plus className="h-3.5 w-3.5" />
              {t('createOrderBtn')}
            </button>
            <button
              type="button"
              onClick={loadOverview}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loadingData ? 'animate-spin' : ''}`} />
            </button>
            <LanguageToggle />
            <button
              type="button"
              onClick={logout}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
              title={t('logout')}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-4 space-y-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">{t('activeDriversMap')}</h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                <Users className="h-3.5 w-3.5" />
                {drivers.length} {t('activeDriversCount')}
              </span>
            </div>
            <div
              ref={mapContainerRef}
              className="h-[360px] w-full rounded-xl overflow-hidden border border-slate-200"
            />
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">{t('activeDriversCount')}</h2>
            <div className="space-y-2.5">
              {drivers.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3"
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={d.photoUrl}
                      alt={d.name}
                      className="h-10 w-10 rounded-full object-cover border border-slate-200"
                    />
                    <div>
                      <div className="text-sm font-bold text-slate-900">{d.name}</div>
                      <div className="text-xs text-slate-500">
                        {d.vehicleType} • {d.vehiclePlate}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {t('driverLastSeen')}:{' '}
                        {d.lastLocationAt ? new Date(d.lastLocationAt).toLocaleTimeString() : '—'}
                      </div>
                    </div>
                  </div>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                    {d.activeOrderIds?.length || 0} active
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm overflow-x-auto">
          <h2 className="text-sm font-bold text-slate-900 mb-3">{t('ordersList')}</h2>
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase">
                <th className="py-2.5 pr-3">Order</th>
                <th className="py-2.5 pr-3">Customer & Address</th>
                <th className="py-2.5 pr-3">{t('status')}</th>
                <th className="py-2.5 pr-3">{t('assignDriver')}</th>
                <th className="py-2.5 text-right">Track Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => {
                const isDelivered = order.status === 'DELIVERED';
                const currentDriverVal =
                  selectedDrivers[order.id] !== undefined
                    ? selectedDrivers[order.id]
                    : order.driverId || '';

                return (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-3">
                      <div className="font-bold text-slate-900">{order.orderNumber}</div>
                      <div className="text-slate-500">${Number(order.totalAmount).toFixed(2)}</div>
                    </td>
                    <td className="py-3 pr-3 max-w-xs">
                      <div className="font-semibold text-slate-900">{order.customerName}</div>
                      <div className="text-slate-500 truncate">{order.customerAddress}</div>
                    </td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="py-3 pr-3">
                      {isDelivered ? (
                        <span className="text-slate-500">{order.driverName || '—'}</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <select
                            value={currentDriverVal}
                            onChange={(e) =>
                              setSelectedDrivers((prev) => ({
                                ...prev,
                                [order.id]: e.target.value
                              }))
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          >
                            <option value="">{t('selectDriver')}</option>
                            {drivers.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={!currentDriverVal}
                            onClick={() => handleAssign(order.id)}
                            className="rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
                          >
                            {t('assignBtn')}
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => copyTrackingUrl(order)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          {copiedOrderId === order.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              {t('copied')}
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              {t('copyTrackLink')}
                            </>
                          )}
                        </button>
                        <Link
                          to={order.trackingUrl}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 font-semibold text-amber-800 hover:bg-amber-100"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
