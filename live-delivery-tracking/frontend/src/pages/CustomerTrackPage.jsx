import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import L from 'leaflet';
import {
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Navigation,
  Phone,
  Store,
  Wifi,
  WifiOff
} from 'lucide-react';
import { api } from '../services/api';
import { createTrackingSocket } from '../services/socket';
import {
  animateMarkerTo,
  createCustomerIcon,
  createDriverIcon,
  createStoreIcon
} from '../utils/geo';
import { LanguageToggle, useLanguage } from '../i18n/translations';

const ORDER_STEPS = ['ORDER_PLACED', 'PREPARING', 'PICKED_UP', 'ON_THE_WAY', 'DELIVERED'];

export default function CustomerTrackPage() {
  const { orderId } = useParams();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { lang, t } = useLanguage();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accessError, setAccessError] = useState('');
  const [socketState, setSocketState] = useState('connecting'); // connected | reconnecting | offline
  const [liveLocation, setLiveLocation] = useState(null);
  const [metrics, setMetrics] = useState({ distanceKm: null, etaMinutes: null });

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const storeMarkerRef = useRef(null);
  const customerMarkerRef = useRef(null);
  const driverMarkerRef = useRef(null);
  const routeLineRef = useRef(null);
  const cancelAnimRef = useRef(null);
  const lastRouteFetchRef = useRef(0);
  const initialFitDoneRef = useRef(false);

  const loadOrderSnapshot = useCallback(async () => {
    if (!orderId || !token) {
      setAccessError(t('missingTokenDesc'));
      setLoading(false);
      return null;
    }

    try {
      const data = await api.getTrackOrder(orderId, token);
      setOrder(data);
      setMetrics(data.metrics || { distanceKm: null, etaMinutes: null });
      if (data.status === 'DELIVERED' || data.trackingStopped) {
        setLiveLocation(null);
      } else if (data.driverLocation) {
        setLiveLocation(data.driverLocation);
      }
      setAccessError('');
      return data;
    } catch (err) {
      setAccessError(err.message || t('missingTokenDesc'));
      return null;
    } finally {
      setLoading(false);
    }
  }, [orderId, token, t]);

  // Initial load on page open
  useEffect(() => {
    loadOrderSnapshot();
  }, [loadOrderSnapshot]);

  // Initialize Leaflet map once order metadata is ready
  useEffect(() => {
    if (!order || !mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [order.store.lat, order.store.lng],
      zoom: 14,
      zoomControl: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    storeMarkerRef.current = L.marker([order.store.lat, order.store.lng], {
      icon: createStoreIcon()
    })
      .addTo(map)
      .bindPopup(
        `<strong>${lang === 'km' && order.store.nameKm ? order.store.nameKm : order.store.name}</strong><br/>${order.store.address}`
      );

    customerMarkerRef.current = L.marker([order.customer.lat, order.customer.lng], {
      icon: createCustomerIcon()
    })
      .addTo(map)
      .bindPopup(`<strong>${order.customer.name}</strong><br/>${order.customer.address}`);

    mapRef.current = map;

    const bounds = L.latLngBounds([
      [order.store.lat, order.store.lng],
      [order.customer.lat, order.customer.lng]
    ]);
    if (order.driverLocation && order.status !== 'DELIVERED') {
      bounds.extend([order.driverLocation.lat, order.driverLocation.lng]);
    }
    map.fitBounds(bounds, { padding: [55, 55], maxZoom: 15 });
    initialFitDoneRef.current = true;

    return () => {
      cancelAnimRef.current?.();
      map.remove();
      mapRef.current = null;
      storeMarkerRef.current = null;
      customerMarkerRef.current = null;
      driverMarkerRef.current = null;
      routeLineRef.current = null;
    };
  }, [order?.orderId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Update route polyline from driver -> customer (or store -> customer before pickup)
  const refreshRouteLine = useCallback(
    async (fromLat, fromLng, force = false) => {
      if (!mapRef.current || !order || order.status === 'DELIVERED') return;
      const now = Date.now();
      if (!force && now - lastRouteFetchRef.current < 8000) return;
      lastRouteFetchRef.current = now;

      try {
        const route = await api.getTrackRoute(order.orderId, token, fromLat, fromLng);
        if (!mapRef.current || route.trackingStopped) return;

        const coords = route.coordinates || [];
        if (coords.length === 0) return;

        if (!routeLineRef.current) {
          routeLineRef.current = L.polyline(coords, {
            color: '#d97706',
            weight: 5,
            opacity: 0.85,
            lineJoin: 'round'
          }).addTo(mapRef.current);
        } else {
          routeLineRef.current.setLatLngs(coords);
        }
      } catch {
        // Fallback straight line
        const fallback = [
          [fromLat, fromLng],
          [order.customer.lat, order.customer.lng]
        ];
        if (!routeLineRef.current && mapRef.current) {
          routeLineRef.current = L.polyline(fallback, {
            color: '#d97706',
            weight: 4,
            dashArray: '8 8'
          }).addTo(mapRef.current);
        } else {
          routeLineRef.current?.setLatLngs(fallback);
        }
      }
    },
    [order, token]
  );

  // Sync driver marker + smooth animation + route line when liveLocation or status changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !order) return;

    // Privacy rule: remove driver marker & route immediately once delivered
    if (order.status === 'DELIVERED') {
      cancelAnimRef.current?.();
      if (driverMarkerRef.current) {
        driverMarkerRef.current.remove();
        driverMarkerRef.current = null;
      }
      if (routeLineRef.current) {
        routeLineRef.current.remove();
        routeLineRef.current = null;
      }
      return;
    }

    if (liveLocation && typeof liveLocation.lat === 'number' && typeof liveLocation.lng === 'number') {
      if (!driverMarkerRef.current) {
        driverMarkerRef.current = L.marker([liveLocation.lat, liveLocation.lng], {
          icon: createDriverIcon(order.driver?.name?.split(' ')[0] || '')
        })
          .addTo(map)
          .bindPopup(`<strong>${order.driver?.name || 'Driver'}</strong>`);
      } else {
        cancelAnimRef.current?.();
        cancelAnimRef.current = animateMarkerTo(
          driverMarkerRef.current,
          liveLocation.lat,
          liveLocation.lng,
          1200
        );
      }

      refreshRouteLine(liveLocation.lat, liveLocation.lng);

      if (!initialFitDoneRef.current) {
        map.fitBounds(
          L.latLngBounds([
            [liveLocation.lat, liveLocation.lng],
            [order.customer.lat, order.customer.lng]
          ]),
          { padding: [55, 55], maxZoom: 15 }
        );
        initialFitDoneRef.current = true;
      }
    } else {
      refreshRouteLine(order.store.lat, order.store.lng, true);
    }
  }, [liveLocation, order, refreshRouteLine]);

  // Socket.IO connection with automatic reconnect + room join per orderId
  useEffect(() => {
    if (!orderId || !token || accessError) return;
    if (order?.status === 'DELIVERED') {
      setSocketState('offline');
      return;
    }

    const socket = createTrackingSocket();

    const joinRoom = () => {
      socket.emit('customer:join_order', { orderId, token }, (ack) => {
        if (ack?.ok) {
          setSocketState('connected');
          if (ack.trackingStopped) {
            setOrder((prev) => (prev ? { ...prev, status: 'DELIVERED', trackingStopped: true } : prev));
            setLiveLocation(null);
            socket.disconnect();
          }
        } else {
          setAccessError(ack?.error || t('missingTokenDesc'));
        }
      });
    };

    socket.on('connect', () => {
      joinRoom();
      // Reload latest snapshot after reconnect so no updates are missed
      loadOrderSnapshot();
    });

    socket.on('disconnect', () => {
      setSocketState('reconnecting');
    });

    socket.io.on('reconnect_attempt', () => {
      setSocketState('reconnecting');
    });

    socket.on('driver:location', (payload) => {
      if (!payload || payload.orderId !== orderId) return;
      setLiveLocation({
        lat: payload.lat,
        lng: payload.lng,
        updatedAt: payload.timestamp
      });
      setMetrics({
        distanceKm: payload.distanceKm,
        etaMinutes: payload.etaMinutes
      });
    });

    socket.on('order:status', (payload) => {
      if (!payload || payload.orderId !== orderId) return;
      setOrder((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          status: payload.status,
          pickedUpAt: payload.pickedUpAt ?? prev.pickedUpAt,
          deliveredAt: payload.deliveredAt ?? prev.deliveredAt,
          driver: payload.driver ?? prev.driver,
          trackingStopped: Boolean(payload.trackingStopped)
        };
      });

      if (payload.status === 'DELIVERED' || payload.trackingStopped) {
        setLiveLocation(null);
        setMetrics({ distanceKm: 0, etaMinutes: 0 });
        socket.disconnect();
        setSocketState('offline');
      }
    });

    return () => {
      socket.emit('customer:leave_order', { orderId });
      socket.disconnect();
    };
  }, [orderId, token, accessError, order?.status, loadOrderSnapshot, t]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-600">
        {t('loading')}
      </div>
    );
  }

  if (accessError || !order) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">{t('missingTokenTitle')}</h1>
          <p className="mt-2 text-sm text-slate-600">{accessError || t('missingTokenDesc')}</p>
        </div>
      </div>
    );
  }

  const currentStepIdx = Math.max(0, ORDER_STEPS.indexOf(order.status));
  const isDelivered = order.status === 'DELIVERED';

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-slate-900">
                {t('trackOrderTitle')} • {order.orderNumber}
              </h1>
              {!isDelivered && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    socketState === 'connected'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {socketState === 'connected' ? (
                    <Wifi className="h-3 w-3" />
                  ) : (
                    <WifiOff className="h-3 w-3" />
                  )}
                  {socketState === 'connected' ? t('live') : t('reconnecting')}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {lang === 'km' && order.store.nameKm ? order.store.nameKm : order.store.name}
            </p>
          </div>
          <LanguageToggle />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 p-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Map Column */}
        <section className="lg:col-span-7 flex flex-col gap-3">
          {isDelivered && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
              <div>
                <h2 className="text-sm font-bold text-emerald-900">{t('deliveredBannerTitle')}</h2>
                <p className="text-xs text-emerald-800 mt-0.5">{t('deliveredBannerDesc')}</p>
              </div>
            </div>
          )}

          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div ref={mapContainerRef} className="h-[360px] sm:h-[480px] w-full" />

            {/* Floating ETA & Distance pill */}
            {!isDelivered && (
              <div className="absolute bottom-3 left-3 right-3 z-[400] flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur border border-slate-200">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-medium text-slate-500">{t('etaLabel')}</div>
                    <div className="text-sm font-bold text-slate-900">
                      {metrics.etaMinutes !== null ? `${metrics.etaMinutes} ${t('mins')}` : '—'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                    <Navigation className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-medium text-slate-500">{t('distanceLabel')}</div>
                    <div className="text-sm font-bold text-slate-900">
                      {metrics.distanceKm !== null ? `${metrics.distanceKm} ${t('km')}` : '—'}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Order Status & Driver Info Column */}
        <section className="lg:col-span-5 space-y-4">
          {/* 5-step Status Progress */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-900 mb-4">{t('status')}</h2>
            <ol className="space-y-3">
              {ORDER_STEPS.map((step, index) => {
                const done = index <= currentStepIdx;
                const active = index === currentStepIdx;
                return (
                  <li key={step} className="flex items-center gap-3">
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                        done
                          ? active && !isDelivered
                            ? 'bg-amber-500 text-white ring-4 ring-amber-100'
                            : 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {done ? '✓' : index + 1}
                    </div>
                    <div className="flex-1">
                      <div
                        className={`text-sm font-semibold ${
                          done ? 'text-slate-900' : 'text-slate-400'
                        }`}
                      >
                        {t(`status_${step}`)}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Driver Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              {t('driverLabel')}
            </h2>
            {order.driver ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={order.driver.photoUrl}
                    alt={order.driver.name}
                    className="h-12 w-12 rounded-full object-cover border border-slate-200"
                  />
                  <div>
                    <div className="text-sm font-bold text-slate-900">{order.driver.name}</div>
                    <div className="text-xs text-slate-500">
                      {order.driver.vehicleType} • {order.driver.vehiclePlate}
                    </div>
                    {!isDelivered && !liveLocation && (
                      <div className="mt-1 text-[11px] text-amber-700">{t('waitingForGps')}</div>
                    )}
                  </div>
                </div>
                <a
                  href={`tel:${order.driver.phone}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 shrink-0"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {t('callDriver')}
                </a>
              </div>
            ) : (
              <p className="text-sm text-slate-500">{t('noDriverYet')}</p>
            )}
          </div>

          {/* Locations & Items */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <Store className="h-4 w-4 shrink-0 text-slate-700 mt-0.5" />
              <div>
                <div className="font-semibold text-slate-900">{t('storeLabel')}</div>
                <div className="text-slate-600">{order.store.address}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
              <div>
                <div className="font-semibold text-slate-900">{t('destinationLabel')}</div>
                <div className="text-slate-600">{order.customer.address}</div>
              </div>
            </div>
            <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-900">{t('orderItems')}</div>
                <div className="text-slate-600 mt-0.5">{order.itemsSummary}</div>
              </div>
              <div className="text-sm font-bold text-slate-900">
                ${Number(order.totalAmount).toFixed(2)}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
