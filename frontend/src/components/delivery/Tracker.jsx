'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Bike, CheckCircle2, Navigation, MapPin, ExternalLink } from 'lucide-react';
import { getStoredToken } from '../../services/api';
import { isFreshDriverSnapshot, watchDriver } from './watchDriver.js';
import { useLanguage } from '../../context/LanguageContext';
import 'leaflet/dist/leaflet.css';

const finished = status => ['DELIVERED', 'CANCELLED'].includes(status);

export function DeliveryPage({ driver = false }) {
  const { isKhmer, setLanguage } = useLanguage();
  const [link, setLink] = useState(null);
  useEffect(() => {
    const read = () => setLink(new URLSearchParams(window.location.hash.slice(1)));
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  return (
    <main className="h-dvh overflow-auto bg-slate-50 px-4 py-6 text-slate-900">
      <div className="mx-auto max-w-lg">
        <div className="mb-5 flex items-center justify-between">
          <strong className="flex items-center gap-2"><Bike className="text-emerald-700" /> Aroma Coffee</strong>
          <button className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm" onClick={() => setLanguage(isKhmer ? 'en' : 'km')}>{isKhmer ? 'English' : 'ខ្មែរ'}</button>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h1 className="mb-4 text-2xl font-bold">{driver ? (isKhmer ? 'ការដឹកជញ្ជូនរបស់អ្នក' : 'Your delivery') : (isKhmer ? 'តាមដានការកម្ម៉ង់' : 'Track your order')}</h1>
          {link && <Tracker orderId={link.get('id')} accessKey={link.get('key')} driver={driver} />}
        </div>
      </div>
    </main>
  );
}

function PositionMap({ latitude, longitude, accuracy, destinationLatitude, destinationLongitude }) {
  const container = useRef(null);
  const view = useRef(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    import('leaflet').then(module => {
      if (cancelled) return;
      const L = module.default || module;
      const point = Number.isFinite(latitude) && Number.isFinite(longitude)
        ? [latitude, longitude] : null;
      const destination = Number.isFinite(destinationLatitude) && Number.isFinite(destinationLongitude)
        && Math.abs(destinationLatitude) <= 90 && Math.abs(destinationLongitude) <= 180
        ? [destinationLatitude, destinationLongitude] : null;

      if (!view.current) {
        try {
          const map = L.map(container.current, { scrollWheelZoom: false });

          // Try multiple tile providers as fallbacks
          const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap contributors'
          }).addTo(map);

          // Handle tile loading errors
          tileLayer.on('tileerror', () => {
            console.warn('OpenStreetMap tiles failed, trying fallback...');
            // Try alternative tile server
            L.tileLayer('https://tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
              maxZoom: 19,
              attribution: '&copy; OpenStreetMap contributors'
            }).addTo(map);
          });

          tileLayer.on('loading', () => setLoading(true));
          tileLayer.on('load', () => setLoading(false));

          const ring = point ? L.circle(point, {
            color: '#047857',
            weight: 2,
            fillOpacity: 0.1,
            radius: accuracy || 50
          }).addTo(map) : null;

          const dot = point ? L.circleMarker(point, {
            radius: 10,
            color: '#fff',
            weight: 3,
            fillColor: '#047857',
            fillOpacity: 1
          }).addTo(map) : null;

          const destinationMarker = destination ? L.circleMarker(destination, {
            radius: 9,
            color: '#fff',
            weight: 3,
            fillColor: '#b45309',
            fillOpacity: 1
          }).addTo(map).bindTooltip('Destination', { permanent: false, direction: 'top' }) : null;

          if (point && destination) {
            map.fitBounds(L.latLngBounds([point, destination]), { padding: [28, 28], maxZoom: 16 });
          } else if (point) {
            map.setView(point, 16);
          } else if (destination) {
            map.setView(destination, 15);
          }

          view.current = { map, ring, dot, destinationMarker };
        } catch (error) {
          console.error('Map initialization failed:', error);
          setFailed(true);
          setLoading(false);
        }
      } else {
        const state = view.current;
        const { map, destinationMarker } = state;

        if (point) {
          if (!state.ring) {
            state.ring = L.circle(point, {
              color: '#047857',
              weight: 2,
              fillOpacity: 0.1,
              radius: accuracy || 50
            }).addTo(map);
          } else {
            state.ring.setLatLng(point).setRadius(accuracy || 50);
          }
          if (!state.dot) {
            state.dot = L.circleMarker(point, {
              radius: 10,
              color: '#fff',
              weight: 3,
              fillColor: '#047857',
              fillOpacity: 1
            }).addTo(map);
          } else {
            state.dot.setLatLng(point);
          }
        } else {
          if (state.ring) {
            map.removeLayer(state.ring);
            state.ring = null;
          }
          if (state.dot) {
            map.removeLayer(state.dot);
            state.dot = null;
          }
        }

        if (destinationMarker && destination) {
          destinationMarker.setLatLng(destination);
        }
        if (point && destination) {
          map.fitBounds(L.latLngBounds([point, destination]), { padding: [28, 28], maxZoom: 16 });
        } else if (destinationMarker && destination) {
          map.setView(destination, 15);
        } else if (point) {
          map.setView(point, 16);
        }
      }
      setLoading(false);
    }).catch((error) => {
      if (!cancelled) {
        console.error('Leaflet load failed:', error);
        setFailed(true);
        setLoading(false);
      }
    });

    return () => { cancelled = true; };
  }, [latitude, longitude, accuracy, destinationLatitude, destinationLongitude]);

  useEffect(() => () => {
    view.current?.map.remove();
    view.current = null;
  }, []);

  return (
    <div className="relative">
      <div ref={container} className="relative z-0 h-64 w-full rounded-xl bg-slate-100 overflow-hidden" />
      {loading && !failed && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100/80 rounded-xl">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm text-slate-600">Loading map...</p>
          </div>
        </div>
      )}
      {failed && (
        <div className="mt-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-emerald-900 mb-1">{Number.isFinite(latitude) ? 'Driver Location' : 'Delivery Destination'}</p>
              {Number.isFinite(latitude) ? <>
                <p className="text-sm text-emerald-700 font-mono">
                  {latitude.toFixed(6)}, {longitude.toFixed(6)}
                </p>
                <a
                  href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-2 text-sm text-emerald-600 hover:text-emerald-700 font-semibold"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open in Google Maps
                </a>
              </> : Number.isFinite(destinationLatitude) && Number.isFinite(destinationLongitude) && (
                <a
                  href={`https://www.google.com/maps?q=${destinationLatitude},${destinationLongitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-2 text-sm text-emerald-600 hover:text-emerald-700 font-semibold"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open destination in Google Maps
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Tracker({ orderId, accessKey, admin = false, driver = false, onSnapshot, fallback }) {
  if (!orderId || (!admin && !accessKey)) return <MissingLink />;
  return <Session key={JSON.stringify([orderId, accessKey, admin, driver])} {...{ orderId, accessKey, admin, driver, onSnapshot, fallback }} />;
}

function MissingLink() {
  const { isKhmer } = useLanguage();
  return <p>{isKhmer ? 'សូមស្នើតំណថ្មីពីហាង។' : 'Ask the store for a private tracking link.'}</p>;
}

function Session({ orderId, accessKey, admin, driver, onSnapshot, fallback }) {
  const { isKhmer } = useLanguage();
  const t = (en, km) => isKhmer ? km : en;
  const [snapshot, setSnapshot] = useState(null);
  const [error, setError] = useState('');
  const [sharing, setSharing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [poll, setPoll] = useState(0);
  const watcher = useRef(null);
  const pending = useRef(null);
  const generation = useRef(0);
  const status = snapshot?.status;
  const done = finished(status);
  const invalid = error === 'invalid';
  useEffect(() => {
    if (snapshot) onSnapshot?.(snapshot);
  }, [snapshot, onSnapshot]);
  const request = useCallback(async (action = '', body, signal) => {
    const headers = admin ? { Authorization: 'Bearer ' + getStoredToken() } : { 'X-Delivery-Key': accessKey };
    const response = await fetch('/api/deliveries/' + encodeURIComponent(orderId) + action, {
      method: action ? 'POST' : 'GET',
      cache: 'no-store', signal, keepalive: action === '/pause',
      headers: body ? { ...headers, 'Content-Type': 'application/json' } : headers,
      body: body && JSON.stringify(body)
    });
    if (!response.ok) throw new Error([401, 403, 404, 410].includes(response.status) ? 'invalid' : 'offline');
    return response.json();
  }, [accessKey, admin, orderId]);

  const clear = useCallback(() => {
    generation.current++;
    watcher.current?.();
    watcher.current = null;
    pending.current?.abort();
    pending.current = null;
  }, []);

  useEffect(() => {
    const leave = () => {
      if (watcher.current !== null) {
        clear();
        setSharing(false);
        request('/pause').catch(() => { });
      }
    };
    window.addEventListener('pagehide', leave);
    return () => {
      window.removeEventListener('pagehide', leave);
      leave();
    };
  }, [clear, request]);

  useEffect(() => {
    if (done || busy || invalid) return;
    let stopped = false;
    let timer;
    const controller = new AbortController();
    async function read() {
      const current = generation.current;
      try {
        const data = await request('', null, AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]));
        if (stopped || current !== generation.current) return;
        if (finished(data.status)) {
          clear();
          setSharing(false);
          setError('');
        }
        setSnapshot(data);
        setNow(Date.now());
        setError(previous => previous === 'offline' ? '' : previous);
      } catch (e) {
        if (stopped) return;
        setNow(Date.now());
        if (e.message === 'invalid') {
          clear();
          setSharing(false);
          setSnapshot(null);
          setError('invalid');
        } else setError('offline');
      } finally {
        if (!stopped) timer = setTimeout(read, 5000);
      }
    }
    read();
    return () => { stopped = true; controller.abort(); clearTimeout(timer); };
  }, [request, clear, busy, done, poll, invalid]);

  function start() {
    if (!window.isSecureContext || !navigator.geolocation) return setError('https');
    clear();
    const current = generation.current;
    setError('');
    setSharing(true);
    let sentAt = 0;
    const fail = reason => {
      if (generation.current !== current) return;
      clear();
      setSharing(false);
      setError(reason);
      if (reason !== 'invalid') request('/pause').catch(() => { });
    };
    const send = async position => {
      if (generation.current !== current || pending.current || Date.now() - sentAt < 3000) return;
      const { latitude, longitude, accuracy } = position.coords;
      sentAt = Date.now();
      const controller = new AbortController();
      pending.current = controller;
      try {
        const data = await request('/location', { latitude, longitude, accuracy }, AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]));
        if (generation.current !== current) return;
        setNow(Date.now());
        setSnapshot(data);
        if (finished(data.status)) { clear(); setSharing(false); }
      } catch (e) {
        fail(e.message === 'invalid' ? 'invalid' : 'upload');
      } finally {
        if (pending.current === controller) pending.current = null;
      }
    };
    try {
      watcher.current = watchDriver(navigator.geolocation, send, () => fail('gps'));
    } catch { fail('gps'); }
  }

  async function stop(complete) {
    if (complete && !window.confirm(t('Confirm the customer received this order?', 'បញ្ជាក់ថាអតិថិជនបានទទួលទំនិញ?'))) return;
    clear();
    setSharing(false);
    setBusy(true);
    try {
      setSnapshot(await request(complete ? '/complete' : '/pause', null, AbortSignal.timeout(10000)));
      setError('');
    } catch (e) {
      setError(e.message === 'invalid' ? 'invalid' : 'update');
    } finally { setBusy(false); }
  }

  const messages = {
    invalid: t('This link or session has expired. Ask the store for a new link.', 'តំណផុតកំណត់។ សូមស្នើតំណថ្មីពីហាង។'),
    offline: t('Connection lost. Retrying…', 'បាត់ការតភ្ជាប់។ កំពុងសាកល្បងម្ដងទៀត…'),
    upload: t('GPS upload failed. Check your connection and restart sharing.', 'ការផ្ញើទីតាំងបរាជ័យ។ សូមចាប់ផ្ដើមម្ដងទៀត។'),
    https: t('Open the HTTPS link in a browser with GPS support.', 'សូមប្រើតំណ HTTPS និងកម្មវិធីដែលមាន GPS។'),
    gps: t('GPS unavailable. Enable location access and try again.', 'សូមអនុញ្ញាតទីតាំង និងសាកល្បងម្ដងទៀត។'),
    update: t('Sharing stopped on this phone. Could not confirm the update with the store.', 'ឈប់ផ្ញើទីតាំងហើយ។ មិនអាចបញ្ជាក់ជាមួយហាងបានទេ។')
  };
  const labels = {
    PREPARING: t('Preparing your order', 'កំពុងរៀបចំ'),
    ASSIGNED: t('Driver assigned', 'បានកំណត់អ្នកដឹក'),
    OUT_FOR_DELIVERY: t('On the way', 'កំពុងដឹកជញ្ជូន'),
    DELIVERED: t('Delivered', 'បានដឹកជូន'),
    CANCELLED: t('Cancelled', 'បានបោះបង់')
  };
  if (invalid) return fallback ?? <p role="alert">{messages.invalid}</p>;
  const located = isFreshDriverSnapshot(snapshot, now, error);
  const destinationValid = Number.isFinite(snapshot?.destinationLatitude)
    && Number.isFinite(snapshot?.destinationLongitude)
    && Math.abs(snapshot.destinationLatitude) <= 90
    && Math.abs(snapshot.destinationLongitude) <= 180;
  const action = 'w-full rounded-xl p-3 font-semibold disabled:opacity-50';
  return (
    <section className="space-y-4 text-sm">
      {error && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-amber-900">{messages[error]}</p>}
      {!snapshot && !error && <p>{t('Loading delivery…', 'កំពុងទាញទិន្នន័យ…')}</p>}
      {snapshot && <>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="text-base">{snapshot.orderNumber}</strong>
          <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-800" role="status">{labels[status]}</span>
        </div>
        {snapshot.driverName && <p>{t('Driver', 'អ្នកដឹក')} · {snapshot.driverName}</p>}
        {driver && snapshot.deliveryAddress && <p className="break-words font-semibold">{snapshot.deliveryAddress}</p>}
        {destinationValid ? <>
          <PositionMap
            {...snapshot}
            latitude={located ? snapshot.latitude : undefined}
            longitude={located ? snapshot.longitude : undefined}
          />
          {!located && (
            <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-slate-700">
              <strong className="block">{t('Waiting for driver location', 'រង់ចាំទីតាំងអ្នកដឹក')}</strong>
              {t('The map will update when your courier starts sharing.', 'ផែនទីនឹងបន្ទាន់សម័យពេលអ្នកដឹកចាប់ផ្ដើមផ្ញើទីតាំង។')}
            </p>
          )}
          {located && <>
            <p className="text-slate-600">{t('GPS update', 'ទីតាំង GPS')} · {new Date(snapshot.updatedAt).toLocaleTimeString()} · ±{Math.round(snapshot.accuracy)} m</p>
          </>}
          <div className="flex flex-wrap gap-3 text-xs text-slate-600" aria-label={t('Map legend', 'សញ្ញាផែនទី')}>
            {located && <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border-2 border-white bg-emerald-700 ring-1 ring-emerald-700" />{t('Live driver', 'អ្នកដឹកផ្ទាល់')}</span>}
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border-2 border-white bg-amber-700 ring-1 ring-amber-700" />{t('Destination', 'ទីតាំងទិសដៅ')}</span>
          </div>
        </> : (
          <p role="status" className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-600">
            {t('Delivery location unavailable for this older order. Status and private tracking remain available.', 'ទីតាំងសម្រាប់ការកុម្ម៉ង់ចាស់នេះមិនមានទេ។ ស្ថានភាព និងតំណតាមដានឯកជននៅតែមាន។')}
          </p>
        )}
        {driver && !done && <>
          <p>{t('Share this phone’s location with the store and customer during delivery. Keep this page open. Stop sharing at any time.', 'ផ្ញើទីតាំងទៅហាង និងអតិថិជនពេលដឹកជញ្ជូន។ សូមបើកទំព័រនេះ។ អាចបញ្ឈប់គ្រប់ពេល។')}</p>
          {sharing ? <button className={action + ' border border-slate-300'} onClick={() => stop(false)}>{t('Stop sharing', 'ឈប់ផ្ញើទីតាំង')}</button> :
            <button disabled={busy} className={action + ' flex items-center justify-center gap-2 bg-emerald-700 text-white'} onClick={start}><Navigation size={18} />{t('Start sharing GPS', 'ចាប់ផ្ដើមផ្ញើទីតាំង')}</button>}
          {status === 'OUT_FOR_DELIVERY' && <button disabled={busy} className={action + ' flex items-center justify-center gap-2 bg-emerald-700 text-white'} onClick={() => stop(true)}><CheckCircle2 size={18} />{t('Mark delivered', 'បញ្ជាក់បានដឹកជូន')}</button>}
        </>}
        {!done && !driver && <button className="font-semibold text-emerald-700" onClick={() => setPoll(v => v + 1)}>{t('Refresh', 'ទាញទិន្នន័យថ្មី')}</button>}
      </>}
    </section>
  );
}
