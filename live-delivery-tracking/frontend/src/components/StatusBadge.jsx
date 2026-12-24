import React from 'react';
import { useLanguage } from '../i18n/translations';

const STATUS_STYLES = {
  DELIVERED: 'bg-emerald-100 text-emerald-800',
  ON_THE_WAY: 'bg-amber-100 text-amber-800',
  PICKED_UP: 'bg-sky-100 text-sky-800',
  PREPARING: 'bg-indigo-100 text-indigo-800',
  ORDER_PLACED: 'bg-slate-100 text-slate-700'
};

export default function StatusBadge({ status }) {
  const { t } = useLanguage();
  const style = STATUS_STYLES[status] || STATUS_STYLES.ORDER_PLACED;

  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${style}`}>
      {t(`status_${status}`)}
    </span>
  );
}
