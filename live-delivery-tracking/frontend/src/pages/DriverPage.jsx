import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  LogOut,
  MapPin,
  Navigation,
  Phone,
  Play,
  RefreshCw,
  Truck
} from 'lucide-react';
import { api } from '../services/api';
import { createTrackingSocket } from '../services/socket';
import { LanguageToggle, useLanguage } from '../i18n/translations';
import { useAuthSession } from '../hooks/useAuthSession';
import AuthLoginCard from '../components/AuthLoginCard';
import StatusBadge from '../components/StatusBadge';

const GPS_SEND_INTERVAL_MS = 5000;

export default function DriverPage() {
  const { t } = useLanguage();
  const {
    token,
    user: driver,
    error: authError,
    loggingIn,
    login,
    logout
  } = useAuthSession({
    tokenKey: 'tracking_driver_token',
    userKey: 'tracking_driver_user',
    requiredRole: 'DRIVER'
  });

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [actionBusyId, setActionBusyId] = useState(null);

  const [gpsStatus, setGpsStatus] = useState('IDLE'); // IDLE | ACTIVE | DENIED | ERROR | UNSUPPORTED
  const [gpsErrorMsg, setGpsErrorMsg] = useState('');
  const [lastSentAt, setLastSentAt] = useState(null);
  const [lastCoords, setLastCoords] = useState(null);

  const watchIdRef = useRef(null);
  const intervalRef = useRef(null);
  const latestPositionRef = useRef(null);
  const lastSendTimeRef = useRef(0);

  const hasActiveTransitOrder = useMemo(
    () => orders.some((o) => o.status === 'PICKED_UP' || o.status === 'ON_THE_WAY'),
    [orders]
  );

  const loadOrders = useCallback(async () => {
    if (!token) return;
    setLoadingOrders(true);
    try {
      const res = await api.getDriverOrders(token);
      setOrders(res.orders || []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        logout();
      }
    } finally {
      setLoadingOrders(false);
    }
  }, [token, logout]);

  useEffect(() => {
    if (token) loadOrders();
  }, [token, loadOrders]);

  useEffect(() => {
    if (!token) return;
    const socket = createTrackingSocket();
    socket.on('connect', () => socket.emit('driver:join', { token }));
    socket.on('driver:order_assigned', loadOrders);
    return () => socket.disconnect();
  }, [token, loadOrders]);

  const sendCoordinates = useCallback(
    async (pos) => {
      if (!token || !driver?.id || !pos) return;
      const now = Date.now();
      if (now - lastSendTimeRef.current < GPS_SEND_INTERVAL_MS - 300) return;

      lastSendTimeRef.current = now;
      const { latitude, longitude, heading, speed } = pos.coords;
      const speedKmh =
        typeof speed === 'number' && !Number.isNaN(speed) ? Math.round(speed * 3.6 * 10) / 10 : null;

      try {
        await api.sendDriverLocation(token, {
          driverId: driver.id,
          lat: latitude,
          lng: longitude,
          heading: typeof heading === 'number' && !Number.isNaN(heading) ? heading : null,
          speedKmh,
          timestamp: new Date().toISOString()
        });
        setLastCoords({ lat: latitude, lng: longitude });
        setLastSentAt(new Date());
      } catch (err) {
        console.error('Failed to push GPS location:', err.message);
      }
    },
    [token, driver]
  );

  const stopGpsWatch = useCallback(() => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setGpsStatus('IDLE');
  }, []);

  const startGpsWatch = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setGpsStatus('UNSUPPORTED');
      setGpsErrorMsg(t('gpsUnsupported'));
      return;
    }

    stopGpsWatch();
    setGpsErrorMsg('');
    setGpsStatus('ACTIVE');

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        latestPositionRef.current = position;
        setGpsStatus('ACTIVE');
        setGpsErrorMsg('');
        sendCoordinates(position);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGpsStatus('DENIED');
          setGpsErrorMsg(t('gpsDeniedHelp'));
        } else {
          setGpsStatus('ERROR');
          setGpsErrorMsg(err.message || 'Unable to read GPS signal.');
        }
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );

    intervalRef.current = setInterval(() => {
      if (latestPositionRef.current) {
        sendCoordinates(latestPositionRef.current);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          latestPositionRef.current = pos;
          sendCoordinates(pos);
        },
        () => {},
        { enableHighAccuracy: true, timeout: 8000 }
      );
    }, GPS_SEND_INTERVAL_MS);
  }, [sendCoordinates, stopGpsWatch, t]);

  useEffect(() => {
    if (token && hasActiveTransitOrder) {
      startGpsWatch();
    } else {
      stopGpsWatch();
    }
    return () => stopGpsWatch();
  }, [token, hasActiveTransitOrder, startGpsWatch, stopGpsWatch]);

  const handleLogout = () => {
    stopGpsWatch();
    logout();
    setOrders([]);
  };

  const handleStatusChange = async (orderId, nextStatus) => {
    setActionBusyId(orderId);
    try {
      await api.updateDriverOrderStatus(token, orderId, nextStatus);
      await loadOrders();
      if (nextStatus === 'ON_THE_WAY') startGpsWatch();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionBusyId(null);
    }
  };

  if (!token || !driver) {
    return (
      <AuthLoginCard
        title={t('driverPortalTitle')}
        subtitle={t('driverLoginHint')}
        icon={<Truck className="h-6 w-6" />}
        iconClassName="bg-amber-500 text-white"
        defaultEmail="sokha@aroma.com"
        demoCredentials={['sokha@aroma.com / password123', 'visal@aroma.com / password123']}
        error={authError}
        loading={loggingIn}
        onSubmit={login}
      />
    );
  }

  const gpsBannerStyle =
    gpsStatus === 'ACTIVE'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
      : gpsStatus === 'IDLE'
        ? 'bg-slate-50 border-slate-200 text-slate-600'
        : 'bg-red-50 border-red-200 text-red-800';

  const gpsDotStyle =
    gpsStatus === 'ACTIVE'
      ? 'bg-emerald-500 animate-pulse'
      : gpsStatus === 'IDLE'
        ? 'bg-slate-400'
        : 'bg-red-500';

  return (
    <div className="min-h-screen bg-slate-100 pb-10">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src={driver.photoUrl}
              alt={driver.name}
              className="h-10 w-10 rounded-full object-cover border border-slate-200"
            />
            <div>
              <h1 className="text-sm font-bold text-slate-900">{driver.name}</h1>
              <p className="text-xs text-slate-500">
                {driver.vehicleType} • {driver.vehiclePlate}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
              title={t('logout')}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className={`border-t px-4 py-2 text-xs font-medium flex items-center justify-between ${gpsBannerStyle}`}>
          <div className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${gpsDotStyle}`} />
            <span>
              {gpsStatus === 'ACTIVE'
                ? t('gpsActive')
                : gpsStatus === 'DENIED'
                  ? t('gpsDeniedTitle')
                  : t('gpsStopped')}
            </span>
          </div>
          {lastSentAt && (
            <span className="text-[11px] opacity-80">
              {t('lastSent')}: {lastSentAt.toLocaleTimeString()}
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pt-4 space-y-4">
        {(gpsStatus === 'DENIED' || gpsStatus === 'ERROR' || gpsStatus === 'UNSUPPORTED') && (
          <div className="rounded-2xl border border-red-200 bg-white p-4 shadow-sm">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
              <div className="flex-1">
                <h2 className="text-sm font-bold text-red-900">{t('gpsDeniedTitle')}</h2>
                <p className="mt-1 text-xs text-red-700 leading-relaxed">{gpsErrorMsg}</p>
                <button
                  type="button"
                  onClick={startGpsWatch}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {t('retryGps')}
                </button>
              </div>
            </div>
          </div>
        )}

        {lastCoords && gpsStatus === 'ACTIVE' && (
          <div className="rounded-xl bg-white px-4 py-2.5 text-xs text-slate-600 border border-slate-200 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-amber-600" />
              GPS: {lastCoords.lat.toFixed(5)}, {lastCoords.lng.toFixed(5)}
            </span>
            <button
              type="button"
              onClick={loadOrders}
              className="inline-flex items-center gap-1 text-amber-700 font-semibold"
            >
              <RefreshCw className="h-3 w-3" />
              Refresh
            </button>
          </div>
        )}

        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            {t('assignedOrders')} ({orders.length})
          </h2>
          <button
            type="button"
            onClick={loadOrders}
            disabled={loadingOrders}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            {t('noAssignedOrders')}
          </div>
        ) : (
          orders.map((order) => {
            const isDelivered = order.status === 'DELIVERED';
            const isInTransit = order.status === 'ON_THE_WAY' || order.status === 'PICKED_UP';
            const busy = actionBusyId === order.id;

            return (
              <div
                key={order.id}
                className={`rounded-2xl border bg-white p-4 shadow-sm transition ${
                  isDelivered ? 'border-slate-200 opacity-75' : 'border-amber-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-slate-900">{order.orderNumber}</span>
                      <StatusBadge status={order.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{order.itemsSummary}</p>
                  </div>
                  <div className="text-right font-bold text-slate-900">
                    ${Number(order.totalAmount).toFixed(2)}
                  </div>
                </div>

                <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3 text-xs">
                  <div className="font-semibold text-slate-900">{order.customer.name}</div>
                  <div className="flex items-start gap-1.5 text-slate-600">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600 mt-0.5" />
                    <span>{order.customer.address}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <a
                      href={`tel:${order.customer.phone}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Phone className="h-3.5 w-3.5 text-emerald-600" />
                      {t('callCustomer')}
                    </a>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${order.customer.lat},${order.customer.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Navigation className="h-3.5 w-3.5 text-sky-600" />
                      {t('openNav')}
                    </a>
                  </div>
                </div>

                {!isDelivered && (
                  <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {!isInTransit ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStatusChange(order.id, 'ON_THE_WAY')}
                        className="flex items-center justify-center gap-2 rounded-xl bg-amber-600 py-3 px-4 text-sm font-bold text-white shadow-sm hover:bg-amber-700 disabled:opacity-60"
                      >
                        <Play className="h-4 w-4" />
                        {t('startDelivery')}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={startGpsWatch}
                        className="flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 py-3 px-4 text-sm font-bold text-amber-800"
                      >
                        <Navigation className="h-4 w-4 animate-pulse" />
                        {t('gpsActive')}
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleStatusChange(order.id, 'DELIVERED')}
                      className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 px-4 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {t('markDelivered')}
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </main>
    </div>
  );
}
