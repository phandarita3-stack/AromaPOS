import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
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

const DRIVER_TOKEN_KEY = 'tracking_driver_token';
const DRIVER_USER_KEY = 'tracking_driver_user';
const GPS_SEND_INTERVAL_MS = 5000;

export default function DriverPage() {
  const { t } = useLanguage();

  const [token, setToken] = useState(() => localStorage.getItem(DRIVER_TOKEN_KEY) || '');
  const [driver, setDriver] = useState(() => {
    try {
      const saved = localStorage.getItem(DRIVER_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [email, setEmail] = useState('sokha@aroma.com');
  const [password, setPassword] = useState('password123');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [actionBusyId, setActionBusyId] = useState(null);

  // GPS tracking state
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
        localStorage.removeItem(DRIVER_TOKEN_KEY);
        localStorage.removeItem(DRIVER_USER_KEY);
        setToken('');
        setDriver(null);
      }
    } finally {
      setLoadingOrders(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      loadOrders();
    }
  }, [token, loadOrders]);

  // Socket.IO connection for receiving newly assigned orders in real time
  useEffect(() => {
    if (!token) return;
    const socket = createTrackingSocket();

    socket.on('connect', () => {
      socket.emit('driver:join', { token });
    });

    socket.on('driver:order_assigned', () => {
      loadOrders();
    });

    return () => {
      socket.disconnect();
    };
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
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 10000
      }
    );

    // Heartbeat every 5 seconds while page stays open
    intervalRef.current = setInterval(() => {
      if (latestPositionRef.current) {
        sendCoordinates(latestPositionRef.current);
      } else {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            latestPositionRef.current = pos;
            sendCoordinates(pos);
          },
          () => {},
          { enableHighAccuracy: true, timeout: 8000 }
        );
      }
    }, GPS_SEND_INTERVAL_MS);
  }, [sendCoordinates, stopGpsWatch, t]);

  // Automatically watch GPS whenever driver has an in-transit order and stop when none remain
  useEffect(() => {
    if (token && hasActiveTransitOrder) {
      startGpsWatch();
    } else {
      stopGpsWatch();
    }
    return () => {
      stopGpsWatch();
    };
  }, [token, hasActiveTransitOrder, startGpsWatch, stopGpsWatch]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoggingIn(true);
    try {
      const res = await api.login(email, password);
      if (res.user?.role !== 'DRIVER') {
        setAuthError('Please sign in with a DRIVER account.');
        return;
      }
      localStorage.setItem(DRIVER_TOKEN_KEY, res.token);
      localStorage.setItem(DRIVER_USER_KEY, JSON.stringify(res.user));
      setToken(res.token);
      setDriver(res.user);
    } catch (err) {
      setAuthError(err.message || 'Login failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    stopGpsWatch();
    localStorage.removeItem(DRIVER_TOKEN_KEY);
    localStorage.removeItem(DRIVER_USER_KEY);
    setToken('');
    setDriver(null);
    setOrders([]);
  };

  const handleStartDelivery = async (orderId) => {
    setActionBusyId(orderId);
    try {
      await api.updateDriverOrderStatus(token, orderId, 'ON_THE_WAY');
      await loadOrders();
      startGpsWatch();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionBusyId(null);
    }
  };

  const handleMarkDelivered = async (orderId) => {
    setActionBusyId(orderId);
    try {
      await api.updateDriverOrderStatus(token, orderId, 'DELIVERED');
      await loadOrders();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionBusyId(null);
    }
  };

  if (!token || !driver) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-10">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-4 flex items-center justify-between">
            <Link to="/" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              ← {t('backHome')}
            </Link>
            <LanguageToggle />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500 text-white">
                <Truck className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">{t('driverPortalTitle')}</h1>
                <p className="text-xs text-slate-500">{t('driverLoginHint')}</p>
              </div>
            </div>

            {authError && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {authError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">{t('email')}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t('password')}
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
              <button
                type="submit"
                disabled={loggingIn}
                className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition"
              >
                {loggingIn ? t('signingIn') : t('login')}
              </button>
            </form>

            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <div className="font-semibold text-slate-700 mb-1">{t('demoAccounts')}:</div>
              <div>sokha@aroma.com / password123</div>
              <div>visal@aroma.com / password123</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-10">
      {/* Top sticky mobile header */}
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

        {/* GPS Broadcast Status Bar */}
        <div
          className={`border-t px-4 py-2 text-xs font-medium flex items-center justify-between ${
            gpsStatus === 'ACTIVE'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : gpsStatus === 'DENIED' || gpsStatus === 'ERROR' || gpsStatus === 'UNSUPPORTED'
                ? 'bg-red-50 border-red-200 text-red-800'
                : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                gpsStatus === 'ACTIVE'
                  ? 'bg-emerald-500 animate-pulse'
                  : gpsStatus === 'DENIED' || gpsStatus === 'ERROR'
                    ? 'bg-red-500'
                    : 'bg-slate-400'
              }`}
            />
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
        {/* GPS Permission Denied / Error Alert */}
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
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          isDelivered
                            ? 'bg-emerald-100 text-emerald-800'
                            : isInTransit
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {t(`status_${order.status}`)}
                      </span>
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
                        onClick={() => handleStartDelivery(order.id)}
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
                      onClick={() => handleMarkDelivered(order.id)}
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
