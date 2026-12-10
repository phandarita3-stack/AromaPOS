import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ShieldCheck, Truck } from 'lucide-react';
import { LanguageToggle, useLanguage } from '../i18n/translations';

export default function HomePage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <div className="font-bold text-slate-900">{t('appName')}</div>
          <LanguageToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-slate-900">{t('appName')}</h1>
          <p className="mt-2 text-sm text-slate-600">{t('homeSubtitle')}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Link
            to="/track/ord-1001?token=tok-ord1001-secure-track"
            className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm hover:border-amber-400 transition"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <MapPin className="h-6 w-6" />
            </div>
            <h2 className="font-bold text-slate-900">{t('openDemoTrack')}</h2>
            <p className="mt-1 text-xs text-slate-500">/track/ord-1001?token=...</p>
          </Link>

          <Link
            to="/driver"
            className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm hover:border-emerald-400 transition"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Truck className="h-6 w-6" />
            </div>
            <h2 className="font-bold text-slate-900">{t('openDriverApp')}</h2>
            <p className="mt-1 text-xs text-slate-500">sokha@aroma.com / password123</p>
          </Link>

          <Link
            to="/admin"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-slate-400 transition"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-amber-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h2 className="font-bold text-slate-900">{t('openAdminPanel')}</h2>
            <p className="mt-1 text-xs text-slate-500">admin@aroma.com / password123</p>
          </Link>
        </div>
      </main>
    </div>
  );
}
