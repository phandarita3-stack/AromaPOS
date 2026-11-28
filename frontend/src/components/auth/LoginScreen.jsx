import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Coffee, Lock, User, Eye, EyeOff, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';
import { LanguageSwitcher } from '../common/LanguageSwitcher';

export const LoginScreen = ({ onReturnToEcommerce }) => {
  const { login } = useApp();
  const { isKhmer } = useLanguage();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanInput = (username || '').trim();
    if (!cleanInput) {
      setError(isKhmer ? 'សូមបញ្ចូលឈ្មោះគណនី ឬ អ៊ីមែល!' : 'Please enter your username or email!');
      return;
    }

    const cleanPass = (password || '').trim();
    if (!cleanPass) {
      setError(isKhmer ? 'សូមបញ្ចូលពាក្យសម្ងាត់!' : 'Please enter your password!');
      return;
    }

    const formattedEmail = cleanInput.includes('@') ? cleanInput : `${cleanInput}@cafe.com`;

    setIsLoading(true);
    try {
      await login(formattedEmail, cleanPass);
    } catch (err) {
      setError(err.message || (isKhmer ? 'ឈ្មោះគណនី ឬ ពាក្យសម្ងាត់មិនត្រឹមត្រូវ!' : 'Invalid username or password!'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex font-khmer bg-slate-50 text-slate-800">

      {/* Left Branding Panel (Desktop) */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-800 flex-col items-center justify-center p-12 relative overflow-hidden select-none text-white">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-24 w-[500px] h-[500px] bg-emerald-950/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative text-center text-white space-y-6 max-w-sm">
          <div className="w-20 h-20 bg-white/15 backdrop-blur-md rounded-3xl flex items-center justify-center mx-auto shadow-2xl border border-white/25">
            <Coffee className="w-10 h-10 text-white stroke-[2.2]" />
          </div>

          <div>
            <div className="flex items-center justify-center gap-2">
              <h1 className="text-4xl font-black text-white tracking-tight">Aroma</h1>
              <h1 className="text-4xl font-black text-emerald-200 tracking-tight">POS</h1>
            </div>
            <p className="text-emerald-100 mt-2 text-sm font-medium">Artisan Cafe Point of Sale & Management Suite</p>
          </div>

          <div className="space-y-3 text-left">
            {[
              { icon: '🌅', label: 'វេនព្រឹក (Morning Shift)', time: '06:00 — 12:00' },
              { icon: '🌆', label: 'វេនរសៀល (Afternoon Shift)', time: '13:00 — 20:00' },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-3 bg-white/10 border border-white/15 rounded-2xl px-4 py-3 backdrop-blur-xs">
                <span className="text-xl">{s.icon}</span>
                <div>
                  <p className="text-xs text-emerald-100 font-medium">{s.label}</p>
                  <p className="text-sm font-bold text-white font-mono">{s.time}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-emerald-100/80 flex items-center justify-center gap-1.5 pt-2">
            <ShieldCheck className="w-4 h-4 text-emerald-200" />
            <span>Secure Station Terminal</span>
          </p>
        </div>
      </div>

      {/* Right Login Panel */}
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-10 relative bg-slate-50">
        {/* Top Header Controls */}
        <div className="flex items-center justify-between w-full max-w-md mx-auto">
          {onReturnToEcommerce ? (
            <button
              type="button"
              onClick={onReturnToEcommerce}
              className="py-1.5 px-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-emerald-700 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isKhmer ? 'ទំព័រដើម' : 'Storefront'}</span>
            </button>
          ) : <div />}

          <LanguageSwitcher />
        </div>

        {/* Centered Login Card */}
        <div className="w-full max-w-[400px] mx-auto space-y-6 relative z-10 my-auto py-8 px-6 sm:px-8 bg-white border border-slate-200 rounded-3xl shadow-xl shadow-slate-200/50">

          {/* Header */}
          <div className="space-y-2 text-left">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 shadow-sm mb-1">
              <Coffee className="w-6 h-6 stroke-[2.2]" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {isKhmer ? 'ចូលប្រើប្រព័ន្ធ' : 'Sign In'}
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm">
              {isKhmer ? 'បញ្ចូលឈ្មោះគណនី និងពាក្យសម្ងាត់ដើម្បីបន្ត' : 'Enter your username and password to continue'}
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="flex items-start gap-3 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3 animate-fade-in">
              <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0 mt-1.5"></span>
              <p className="text-rose-700 text-xs sm:text-sm font-medium leading-snug">{error}</p>
            </div>
          )}

          {/* Form: ONLY Username and Password */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Username / Email */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-black uppercase tracking-wider text-slate-700 block">
                {isKhmer ? 'ឈ្មោះគណនី ឬ អ៊ីមែល' : 'Username or Email'}
              </label>
              <div className="relative group">
                <User className="w-4 h-4 text-slate-400 group-focus-within:text-emerald-600 absolute left-4 top-1/2 -translate-y-1/2 transition" />
                <input
                  type="text"
                  name="username"
                  id="username"
                  value={username}
                  onChange={(e) => { setUsername(e.target.value); setError(''); }}
                  placeholder="admin (or email)"
                  autoComplete="username"
                  spellCheck="false"
                  required
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 hover:border-slate-300 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-slate-900 text-sm rounded-2xl outline-none transition placeholder:text-slate-400 font-mono"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-black uppercase tracking-wider text-slate-700 block">
                {isKhmer ? 'ពាក្យសម្ងាត់' : 'Password'}
              </label>
              <div className="relative group">
                <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-emerald-600 absolute left-4 top-1/2 -translate-y-1/2 transition" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  id="password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  spellCheck="false"
                  required
                  className="w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 hover:border-slate-300 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-slate-900 text-sm rounded-2xl outline-none transition placeholder:text-slate-400 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition cursor-pointer"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-sm rounded-2xl shadow-lg shadow-emerald-600/30 transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>{isKhmer ? 'កំពុងផ្ទៀងផ្ទាត់...' : 'Signing In...'}</span>
                </>
              ) : (
                <>
                  <span>{isKhmer ? 'ចូលប្រើប្រព័ន្ធ' : 'Sign In'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Minimal Clean Footer */}
        <div className="w-full max-w-md mx-auto text-center pt-4">
          <p className="text-[11px] text-slate-500 font-mono">
            AromaPOS 2.0 • Secured Station Terminal
          </p>
        </div>
      </div>
    </div>
  );
};
