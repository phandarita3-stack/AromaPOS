import { useEffect, useRef, useState } from 'react';
import { Bike, Copy, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { getStoredToken, saveStoredToken } from '../../services/api';
import { Tracker } from './Tracker';

export const canDispatch = user => ['ADMIN', 'MANAGER'].includes(user?.role?.toUpperCase());
export const activeDelivery = order =>
  (order.orderType === 'DELIVERY' || order.fulfillmentType === 'DELIVERY') &&
  ![order.status, order.deliveryStatus].some(status => ['CANCELLED', 'REFUNDED', 'DELIVERED'].includes(status));

function linkOrigin() {
  const configured = process.env.NEXT_PUBLIC_DELIVERY_ORIGIN;
  if (configured) {
    try {
      const url = new URL(configured);
      if (url.protocol === 'https:') return url.origin;
    } catch { /* Fall back to this server. */ }
  }
  return window.location.origin;
}

function PrivateLink({ label, url }) {
  const { isKhmer } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  return (
    <div>
      <button type="button" className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold text-emerald-800 w-full" onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        } catch { setManual(true); }
      }}>
        <Copy size={16}/>{label}
        {copied && <span role="status" className="ml-auto">{isKhmer ? 'បានចម្លង' : 'Copied'}</span>}
      </button>
      {manual && <input aria-label={label} className="mt-1 w-full p-2 border rounded" readOnly value={url} onFocus={e => e.target.select()} />}
    </div>
  );
}

export function Dispatch({ order, onClose }) {
  const { isKhmer } = useLanguage();
  const { user, refreshDataSilently } = useApp();
  const t = (en, km) => isKhmer ? km : en;
  const dialog = useRef(null);
  const [snapshot, setSnapshot] = useState(null);
  const [driverName, setDriverName] = useState(order.driverName || '');
  const [links, setLinks] = useState(null);
  const [verify, setVerify] = useState(() => !getStoredToken());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const origin = linkOrigin();
  const remote = origin.startsWith('https://') && !['localhost', '127.0.0.1', '[::1]'].includes(new URL(origin).hostname);
  const assigned = Boolean(links || snapshot?.driverName || order.driverName);
  const finished = ['CANCELLED', 'DELIVERED'].includes(snapshot?.status);
  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);

  if (!canDispatch(user)) return null;

  const assign = async event => {
    event.preventDefault();
    if (busy || !driverName.trim()) return;
    if (assigned && !window.confirm(t('Replace the current driver link? The old link will stop working.', 'ប្តូរតំណអ្នកដឹកជញ្ជូន? តំណចាស់នឹងឈប់ដំណើរការ។'))) return;
    setError('');
    setBusy(true);
    try {
      let token = getStoredToken();
      if (verify) {
        const password = new FormData(event.currentTarget).get('password');
        const response = await fetch('/api/auth/login', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: user.email, password })
        });
        if (!response.ok) throw new Error(t('Manager verification failed.', 'ការផ្ទៀងផ្ទាត់មិនបានជោគជ័យ។'));
        const data = await response.json();
        if (!data.token || !canDispatch(data.user)) throw new Error(t('Manager account required.', 'ត្រូវការគណនីអ្នកគ្រប់គ្រង។'));
        token = data.token;
        saveStoredToken(token);
        setVerify(false);
      }
      const login = t('Sign in again with your manager or admin account.', 'សូមចូលគណនីអ្នកគ្រប់គ្រងម្ដងទៀត។');
      if (!token) throw new Error(login);
      const res = await fetch('/api/deliveries/' + encodeURIComponent(order.id) + '/assign', {
        method: 'POST', cache: 'no-store',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ driverName: driverName.trim() })
      });
      if ([401, 403].includes(res.status)) {
        saveStoredToken(null);
        setVerify(true);
        throw new Error(login);
      }
      const result = await res.json();
      if (!res.ok || !result.driverKey || !result.viewerKey) throw new Error(result.message || t('Assignment failed.', 'មិនអាចចាត់តាំងបានទេ។'));
      const link = (route, key) => origin + '/' + route + '/#' + new URLSearchParams({ id: order.id, key });
      setLinks({ driver: link('driver', result.driverKey), customer: link('track', result.viewerKey) });
      refreshDataSilently(false);
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  };

  return (
    <dialog ref={dialog} onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}
      aria-labelledby="delivery-title" className="m-auto w-[min(94vw,36rem)] max-h-[90dvh] overflow-y-auto rounded-2xl bg-white text-slate-900 text-sm shadow-xl backdrop:bg-black/50">
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        <h2 id="delivery-title" className="flex items-center gap-2 font-semibold text-lg"><Bike size={20}/>{t('Delivery', 'ដឹកជញ្ជូន')} {order.orderNumber || order.id}</h2>
        <button disabled={busy} onClick={onClose} className="p-2" aria-label={t('Close delivery', 'បិទ')}><X size={20}/></button>
      </div>
      <div className="space-y-4 p-4">
        {order.deliveryAddress && <p className="break-words">{order.deliveryAddress}</p>}
        {!finished && <>
          {!remote && <p className="bg-amber-50 text-amber-900 rounded-lg p-3">{t('For phone GPS, open this store on a shared HTTPS address. Localhost links only work on this computer.', 'សម្រាប់ GPS លើទូរស័ព្ទ សូមប្រើអាសយដ្ឋាន HTTPS។ តំណ localhost ប្រើបានតែលើកុំព្យូទ័រនេះ។')}</p>}
          <form onSubmit={assign}>
            {verify && <label className="block mb-3">
              {t('Verify manager password', 'ផ្ទៀងផ្ទាត់ពាក្យសម្ងាត់អ្នកគ្រប់គ្រង')} · {user.email}
              <input type="password" name="password" required autoComplete="current-password"
                className="block w-full border border-slate-300 p-2.5 rounded-lg mt-1" />
            </label>}
            <label className="font-medium" htmlFor="driver-name">{t('Driver name', 'ឈ្មោះអ្នកដឹកជញ្ជូន')}</label>
            <div className="mt-1 flex flex-wrap gap-2">
              <input id="driver-name" className="flex-1 min-w-32 border border-slate-300 p-2.5 rounded-lg" value={driverName} maxLength={60} required onChange={e => setDriverName(e.target.value)} />
              <button type="submit" disabled={busy || !driverName.trim()} className="px-4 py-3 bg-emerald-700 rounded-lg text-white font-semibold disabled:opacity-50">
                {busy ? '…' : assigned ? t('Replace driver link', 'ប្តូរតំណអ្នកដឹកជញ្ជូន') : t('Assign driver', 'ចាត់តាំងអ្នកដឹកជញ្ជូន')}
              </button>
            </div>
          </form>
          {error && <p role="alert" className="text-red-700">{error}</p>}
          {links && <div className="space-y-2">
            <p>{t('Copy both links before closing. Send each privately to the correct person.', 'ចម្លងតំណទាំងពីរមុនបិទ ហើយផ្ញើដោយឡែកទៅមនុស្សត្រឹមត្រូវ។')}</p>
            <PrivateLink key={links.driver} label={t('Copy driver link', 'ចម្លងតំណអ្នកដឹកជញ្ជូន')} url={links.driver}/>
            <PrivateLink key={links.customer} label={t('Copy customer link', 'ចម្លងតំណអតិថិជន')} url={links.customer}/>
          </div>}
        </>}
        {!verify && <Tracker orderId={order.id} admin onSnapshot={setSnapshot}/>}
      </div>
    </dialog>
  );
}
