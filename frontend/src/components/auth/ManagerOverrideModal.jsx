import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { api } from '../../services/api';
import { 
  ShieldAlert, 
  Lock, 
  CheckCircle2, 
  X, 
  KeyRound, 
  AlertTriangle, 
  UserCheck,
  Delete,
  Fingerprint
} from 'lucide-react';

export const ManagerOverrideModal = ({ 
  isOpen, 
  action, 
  details, 
  amount = 0, 
  onSuccess, 
  onClose 
}) => {
  const { user, showToast, loadStaffAndAudits } = useApp();
  const { isKhmer } = useLanguage();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleDigit = (digit) => {
    if (pin.length < 4) {
      const next = pin + digit;
      setPin(next);
      setError('');
      if (next.length === 4) {
        verifyPin(next);
      }
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setError('');
  };

  const handleClear = () => {
    setPin('');
    setError('');
  };

  const verifyPin = async (pinToVerify = pin) => {
    if (pinToVerify.length < 4) {
      setError('Please enter a full 4-digit manager PIN.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await api.managerOverride({
        managerPin: pinToVerify,
        action: action || 'MANAGER_OVERRIDE',
        details: details || 'Manager authorization approved',
        cashierId: user?.id,
        cashierName: user?.name,
        amount
      });

      if (result.authorized) {
        showToast(`Override Authorized by ${result.managerName} (${result.managerRole})`, 'success');
        if (loadStaffAndAudits) loadStaffAndAudits();
        if (onSuccess) onSuccess(result);
        onClose();
        handleClear();
      } else {
        setError(result.message || 'Authorization rejected.');
        setPin('');
      }
    } catch (err) {
      setError(err.message || 'Invalid Manager PIN. Access Denied.');
      setPin('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in select-none">
      <div className="w-full max-w-sm rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
        {/* Header with Security Badge */}
        <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-xs">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <span>Manager Authorization</span>
              </h3>
              <p className="text-[11px] text-emerald-700 font-medium">Role-Based Override Security</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Details Card */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Restricted Action</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {action || 'PERMISSION OVERRIDE'}
            </span>
          </div>
          <p className="text-xs text-slate-800 font-medium">
            {details || 'This action requires higher level managerial credentials to proceed.'}
          </p>
          {amount > 0 && (
            <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200">
              <span className="text-slate-500">Value of Transaction:</span>
              <span className="font-mono font-bold text-emerald-700">${amount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
            <Fingerprint className="w-3 h-3 text-slate-500" />
            <span>Initiated by: <strong className="text-slate-700">{user?.name} ({user?.role})</strong></span>
          </div>
        </div>

        {/* PIN Display & Keypad */}
        <div className="p-5 flex flex-col items-center space-y-4">
          <div className="flex items-center gap-2 w-full justify-center">
            <span className="h-px bg-slate-100 flex-1"></span>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{isKhmer ? 'វាយលេខកូដសម្ងាត់ ៤ ខ្ទង់' : 'Enter 4-Digit Manager PIN'}</p>
            <span className="h-px bg-slate-100 flex-1"></span>
          </div>

          {/* 4 Bullets Display */}
          <div className="flex items-center gap-3">
            {[0, 1, 2, 3].map((idx) => {
              const filled = pin.length > idx;
              return (
                <div
                  key={idx}
                  className={`w-4 h-4 rounded-full transition-all duration-200 ${
                    filled
                      ? 'bg-emerald-600 ring-4 ring-emerald-500/20 scale-110'
                      : 'bg-slate-100 border border-slate-200'
                  }`}
                />
              );
            })}
          </div>

          {/* Error Message */}
          {error && (
            <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs text-center flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-2 w-full max-w-[240px]">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                disabled={loading}
                onClick={() => handleDigit(digit)}
                className="h-12 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-lg font-bold transition active:scale-95 border border-slate-200/80 flex items-center justify-center cursor-pointer"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={handleClear}
              disabled={loading || pin.length === 0}
              className="h-12 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 text-xs font-bold transition active:scale-95 border border-slate-200/80 flex items-center justify-center cursor-pointer"
            >
              C
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleDigit('0')}
              className="h-12 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-lg font-bold transition active:scale-95 border border-slate-200/80 flex items-center justify-center cursor-pointer"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              disabled={loading || pin.length === 0}
              className="h-12 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 transition active:scale-95 border border-slate-200/80 flex items-center justify-center cursor-pointer"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>

          {/* Confidential Security Notice */}
          <div className="w-full pt-3 border-t border-slate-200 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <UserCheck className="w-3.5 h-3.5 text-amber-500" />
            <span>Confidential Manager Authorization &bull; Audit Logged</span>
          </div>
        </div>
      </div>
    </div>
  );
};
