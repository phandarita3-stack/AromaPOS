import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LanguageToggle, useLanguage } from '../i18n/translations';

/**
 * Shared role-based login form used by Driver and Admin portals.
 */
export default function AuthLoginCard({
  title,
  subtitle,
  icon,
  iconClassName = 'bg-slate-900 text-white',
  defaultEmail = '',
  defaultPassword = 'password123',
  demoCredentials = [],
  error,
  loading,
  onSubmit
}) {
  const { t } = useLanguage();
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState(defaultPassword);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit(email, password);
  };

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
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClassName}`}>
              {icon}
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">{title}</h1>
              <p className="text-xs text-slate-500">{subtitle}</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">{t('email')}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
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
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition"
            >
              {loading ? t('signingIn') : t('login')}
            </button>
          </form>

          {demoCredentials.length > 0 && (
            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 space-y-0.5">
              <div className="font-semibold text-slate-700 mb-1">{t('demoAccounts')}:</div>
              {demoCredentials.map((cred) => (
                <div key={cred}>{cred}</div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
