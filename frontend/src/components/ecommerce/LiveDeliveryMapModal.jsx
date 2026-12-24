import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useApp } from '../../context/AppContext';
import { Tracker } from '../delivery/Tracker';

import { deliveryKey, saveDeliveryKey } from '../../utils/deliveryAccess';

export function CustomerDelivery({ order }) {
  const { customerUser } = useApp();
  const owner = customerUser?.id || customerUser?.email;
  return <CustomerTracking key={JSON.stringify([owner, order.id])} owner={owner} order={order} />;
}

function CustomerTracking({ owner, order }) {
  const [key, setKey] = useState(() => deliveryKey(owner, order.id));
  useEffect(() => {
    const sync = () => setKey(deliveryKey(owner, order.id));
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [owner, order.id]);
  const fallback = <OrderStatus order={order} unlock={value => {
    saveDeliveryKey(owner, order.id, value);
    setKey(value);
  }} />;
  return key ? <Tracker orderId={order.id} accessKey={key} fallback={fallback} /> : fallback;
}

function OrderStatus({ order, unlock }) {
  const { isKhmer } = useLanguage();
  const t = (en, km) => isKhmer ? km : en;
  const [current, setCurrent] = useState(null);
  const [invalid, setInvalid] = useState(false);
  const latest = current || order;
  const status = ['CANCELLED', 'REFUNDED'].includes(latest.status) ? 'CANCELLED'
    : latest.status === 'DELIVERED' ? 'DELIVERED' : latest.deliveryStatus;
  const done = ['DELIVERED', 'CANCELLED'].includes(status);
  useEffect(() => {
    if (!order.id || done) return;
    const controller = new AbortController();
    let timer;
    async function refresh() {
      try {
        const response = await fetch('/api/orders/' + encodeURIComponent(order.id),
          { cache: 'no-store', signal: controller.signal });
        if (response.status === 404) return;
        if (response.ok) {
          const data = await response.json();
          if (data.id !== order.id || data.orderNumber !== order.orderNumber) return;
          setCurrent(data);
        }
      } catch { /* Retain last confirmed status while offline. */ }
      if (!controller.signal.aborted) timer = setTimeout(refresh, 10000);
    }
    refresh();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [order.id, order.orderNumber, done]);

  async function openLink(event) {
    event.preventDefault();
    try {
      const url = new URL(event.currentTarget.elements.link.value);
      const params = new URLSearchParams(url.hash.slice(1));
      const key = params.get('key');
      if (!['/track', '/track/'].includes(url.pathname) || params.get('id') !== String(order.id) || !key) throw new Error();
      const response = await fetch('/api/deliveries/' + encodeURIComponent(order.id),
        { cache: 'no-store', headers: { 'X-Delivery-Key': key } });
      if (!response.ok || (await response.json()).orderNumber !== order.orderNumber) throw new Error();
      unlock(key);
    } catch { setInvalid(true); }
  }

  const labels = {
    PREPARING: t('Preparing', 'កំពុងរៀបចំ'),
    ASSIGNED: t('Driver assigned', 'បានកំណត់អ្នកដឹក'),
    OUT_FOR_DELIVERY: t('On the way', 'កំពុងដឹកជញ្ជូន'),
    DELIVERED: t('Delivered', 'បានដឹកជូន'),
    CANCELLED: t('Cancelled', 'បានបោះបង់')
  };
  return <div className="space-y-3 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <strong className="text-base">{order.orderNumber}</strong>
      <span role="status" className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-800">
        {labels[status] || status?.replaceAll('_', ' ') || t('Status unavailable', 'មិនមានស្ថានភាព')}
      </span>
    </div>
    {latest.driverName && <p>{t('Driver', 'អ្នកដឹក')} · {latest.driverName}</p>}
    {!done && <details>
      <summary className="cursor-pointer font-semibold text-emerald-700">{t('Use a private tracking link', 'ប្រើតំណតាមដានឯកជន')}</summary>
      <form className="mt-3 flex gap-2" onSubmit={openLink}>
        <input required name="link" type="url" autoComplete="off" className="min-w-0 flex-1 rounded-lg border p-2"
          aria-label={t('Tracking link', 'តំណតាមដាន')} placeholder={t('Paste the customer link', 'បិទភ្ជាប់តំណអតិថិជន')} />
        <button type="submit" className="rounded-lg bg-emerald-700 px-3 text-white">{t('Track', 'តាមដាន')}</button>
      </form>
      {invalid && <p role="alert">{t('Could not verify the link for this order.', 'មិនអាចផ្ទៀងផ្ទាត់តំណនេះបានទេ។')}</p>}
    </details>}
  </div>;
}
export function LiveDeliveryMapModal({ isOpen, onClose, order }) {
  const { isKhmer } = useLanguage();
  const dialog = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    if (isOpen && node) node.showModal();
    return () => node?.close();
  }, [isOpen, order?.id]);
  if (!isOpen || !order) return null;
  return (
    <dialog ref={dialog} onCancel={onClose} aria-labelledby="live-delivery-heading"
      className="m-auto max-h-[90dvh] w-[min(94vw,34rem)] rounded-2xl bg-white text-slate-900 p-5 shadow-xl backdrop:bg-black/50">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="live-delivery-heading" className="text-lg font-bold">{isKhmer ? 'ការដឹកជញ្ជូនផ្ទាល់' : 'Live Delivery'}</h2>
        <button type="button" onClick={onClose} aria-label={isKhmer ? 'បិទ' : 'Close'}><X /></button>
      </div>
      <CustomerDelivery order={order} />
    </dialog>
  );
}
