import React, { useEffect, useState } from 'react';
import XLSX from 'xlsx-js-style';
import { BASE_URL } from '../../services/api';
import { deliveryRows, deliverySummary } from './deliveryData';

const key = 'aroma.delivery.targetMinutes';
const valid = n => Number.isInteger(n) && n > 0 && n <= 1440;
const timestamp = value => value?.replace('T', ' ').slice(0,19) || '—';

export function DeliveryReport({ filters, interval, refresh, isKhmer }) {
  const t = (en, km) => isKhmer ? km : en;
  const [rows, setRows] = useState(null);
  const [updated, setUpdated] = useState('');
  const [failed, setFailed] = useState(false);
  const [driver, setDriver] = useState('');
  const [status, setStatus] = useState('');
  const [target, setTarget] = useState(() => {
    const n = Number(localStorage.getItem(key));
    return valid(n) ? n : 30;
  });
  const [draft, setDraft] = useState(String(target));

  useEffect(() => {
    const controller = new AbortController();
    let timer;
    async function load() {
      try {
        // fetchOrders merges local demo records and cannot distinguish outages.
        const response = await fetch(BASE_URL + '/orders', {
          cache: 'no-store', signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)])
        });
        if (!response.ok) throw new Error('Orders unavailable');
        const data = deliveryRows(await response.json());
        if (controller.signal.aborted) return;
        setRows(data);
        setUpdated(new Date().toLocaleTimeString());
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        if (interval && !controller.signal.aborted) timer = setTimeout(load, interval);
      }
    }
    load();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [interval, refresh]);

  const {list, count, measured, onTime, value} = deliverySummary(rows || [], filters, driver, status, target);
  const headers = [t('Order','ការកម្ម៉ង់'), t('Placed','ថ្ងៃបញ្ជាទិញ'), t('Driver','អ្នកដឹក'),
    t('Status','ស្ថានភាព'), t('Picked up','ទទួលទំនិញ'), t('Delivered','បានដឹកជូន'),
    t('Minutes','នាទី'), t('Total ($)','សរុប ($)')];
  const cells = r => [r.number, timestamp(r.created), r.driver || '—', r.status.replaceAll('_',' '),
    timestamp(r.pickup), timestamp(r.delivered), r.minutes === null ? '—' : Math.round(r.minutes*100)/100, r.total];
  const metrics = [
    [t('Delivery orders','ការដឹកជញ្ជូន'), list.length],
    [t('Delivered','បានដឹកជូន'), count],
    [t('Delivered value','តម្លៃបានដឹកជូន'), '$' + value.toFixed(2)],
    [t('On time / timed','ទាន់ពេល / មានពេលវេលា'), measured ? onTime + ' / ' + measured : '—']
  ];
  function download() {
    const book = XLSX.utils.book_new();
    const sheet = XLSX.utils.aoa_to_sheet([headers, ...list.map(cells), [], ...metrics,
      ['Target (min)', target], ['From', filters.startDate], ['To', filters.endDate],
      ['Cashier', filters.cashier], ['Driver', driver || 'All'], ['Status', status || 'All']]);
    sheet['!cols'] = headers.map(() => ({wch:24}));
    XLSX.utils.book_append_sheet(book, sheet, 'Delivery');
    XLSX.writeFile(book, 'Delivery.xlsx');
  }
  const field = 'rounded-lg border border-slate-300 bg-white p-2 text-sm';
  return <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-4 text-sm">
    <div className="flex flex-wrap justify-between items-center gap-3">
      <div>
        <h2 className="text-xl font-bold">{t('Delivery details','ព័ត៌មានលម្អិតនៃការដឹកជញ្ជូន')}</h2>
        <p className="text-xs text-slate-600">{t('By order date · Server orders only','តាមថ្ងៃបញ្ជាទិញ · ពីម៉ាស៊ីនមេ')} {updated && ' · ' + updated}</p>
      </div>
      <button disabled={!list.length || failed} onClick={download} className="bg-emerald-700 text-white rounded-lg px-4 py-2 font-semibold disabled:opacity-50">
        {t('Export Excel','នាំចេញ Excel')}
      </button>
    </div>
    {failed && <p role="alert" className="text-rose-800">{t('Server unavailable. Any displayed data is from the last successful refresh.','មិនអាចភ្ជាប់ម៉ាស៊ីនមេ។ ទិន្នន័យចាស់អាចនៅបង្ហាញ។')}</p>}
    {!rows && !failed && <p role="status">{t('Loading deliveries…','កំពុងទាញយកទិន្នន័យ…')}</p>}
    {rows && <>
      <div className="flex flex-wrap items-end gap-3">
        <select className={field} aria-label={headers[2]} value={driver} onChange={e=>setDriver(e.target.value)}>
          <option value="">{t('All drivers','អ្នកដឹកទាំងអស់')}</option>
          {[...new Set([driver,...rows.map(r=>r.driver)].filter(Boolean))].sort().map(d=><option key={d}>{d}</option>)}
        </select>
        <select className={field} aria-label={headers[3]} value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="">{t('All statuses','គ្រប់ស្ថានភាព')}</option>
          {[...new Set([status,...rows.map(r=>r.status)].filter(Boolean))].sort().map(s=><option key={s} value={s}>{s.replaceAll('_',' ')}</option>)}
        </select>
        <form className="flex gap-2 items-end" onSubmit={e=>{
          e.preventDefault();
          if (!valid(Number(draft))) return;
          localStorage.setItem(key,draft);
          setTarget(Number(draft));
        }}>
          <label className="grid gap-1 text-xs">{t('Target (minutes)','គោលដៅ (នាទី)')}
            <input type="number" required min="1" max="1440" className={field} value={draft} onChange={e=>setDraft(e.target.value)}/>
          </label>
          <button className={field} disabled={Number(draft)===target}>{t('Save','រក្សាទុក')}</button>
        </form>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.map(([name,n])=><div key={name} className="bg-emerald-50 text-emerald-950 p-3 rounded-xl">
          {name}<strong className="block text-xl">{n}</strong>
        </div>)}
      </div>
      <p className="text-xs text-slate-600">{t('On time counts deliveries with both timestamps, from pickup to drop-off. Target in minutes','គិតចាប់ពីពេលទទួលរហូតដល់ដឹកជូន។ គោលដៅគិតជានាទី')} ≤ {target}</p>
      {!list.length ? <p>{t('No delivery orders match these filters.','គ្មានការដឹកជញ្ជូនតាមតម្រងនេះទេ។')}</p> :
        <div className="overflow-auto max-h-[60vh]">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="sticky top-0 bg-slate-100"><tr>{headers.map(h=><th key={h} className="p-3">{h}</th>)}</tr></thead>
            <tbody>{list.map(r=><tr key={r.id} className="border-b border-slate-100">
              {cells(r).map((v,i)=><td key={headers[i]} className={'p-3 ' + (i===6 && r.minutes>target ? 'text-rose-700 font-bold':'')}>{i===7 ? Number(v).toFixed(2) : v}</td>)}
            </tr>)}</tbody>
          </table>
        </div>}
    </>}
  </section>;
}
