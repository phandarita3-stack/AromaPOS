'use client';

import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Coffee, Printer, X, Tag, Clock, User, QrCode } from 'lucide-react';

export const CupStickerModal = ({ isOpen, onClose, order, item }) => {
  const { isKhmer } = useLanguage();

  if (!isOpen || !order || !item) return null;

  const handlePrint = () => {
    window.print();
  };

  const drinkName = item.productName || item.product?.name || 'Artisan Drink';
  const size = item.modifiers?.size || 'Regular (12oz)';
  const sweetness = item.modifiers?.sweetness || '100% Normal';
  const ice = item.modifiers?.ice || 'Normal Ice';
  const milk = item.modifiers?.milk || 'Whole Milk';
  const notes = item.notes || '';
  const dateFormatted = new Date(order.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in select-none">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900">
              {isKhmer ? 'បោះពុម្ពស្លាកបិទកែវ (Cup Sticker)' : 'Barista Cup Sticker Label'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Realistic 50mm Cup Sticker Preview */}
        <div className="p-6 flex flex-col items-center justify-center bg-slate-50/80">
          <p className="text-[11px] text-slate-400 mb-2 font-mono">
            50mm × 40mm Thermal Adhesive Label
          </p>

          <div 
            id="cup-sticker-print" 
            className="w-64 bg-white text-slate-900 p-4 rounded-xl shadow-xl border-2 border-dashed border-slate-300 font-sans text-xs space-y-2 select-text"
          >
            {/* Store & Order Header */}
            <div className="border-b border-slate-900 pb-1.5 flex items-center justify-between">
              <span className="font-black text-xs uppercase tracking-tight">☕ Aroma Coffee</span>
              <span className="font-mono font-black text-sm bg-slate-50 text-white px-1.5 py-0.5 rounded">
                {order.orderNumber || `#ORD-${String(order.id ?? '').slice(-4) || '101'}`}
              </span>
            </div>

            {/* Customer & Buzzer Info */}
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
              <span>{order.customerName || 'Walk-in Guest'}</span>
              {order.buzzerNumber ? (
                <span className="font-black text-slate-900 bg-slate-200 px-1 rounded">
                  🔔 {order.buzzerNumber}
                </span>
              ) : (
                <span>{order.orderType === 'DINE_IN' ? '🍽️ Dine-In' : '🥡 Takeaway'}</span>
              )}
            </div>

            {/* Bold Drink Name */}
            <div className="py-1">
              <h2 className="text-base font-black leading-tight text-slate-900">
                {drinkName}
              </h2>
              <span className="text-[11px] font-bold text-slate-600 block">
                {size}
              </span>
            </div>

            {/* Custom Modifiers List */}
            <div className="bg-slate-100 p-2 rounded-lg border border-slate-300 text-[11px] space-y-0.5 font-medium text-slate-800">
              {item.modifiers && Object.keys(item.modifiers).length > 0 ? (
                Object.entries(item.modifiers).map(([k, v]) => {
                  if (k === 'size' || !v) return null;
                  return (
                    <p key={k}>
                      • <span className="capitalize">{k}</span>: <strong>{v}</strong>
                    </p>
                  );
                })
              ) : (
                <>
                  <p>• ស្ករ/Sweet: <strong>{sweetness}</strong></p>
                  <p>• ទឹកកក/Ice: <strong>{ice}</strong></p>
                  {milk !== 'Whole Milk' && <p>• ទឹកដោះគោ/Milk: <strong className="text-amber-800">{milk}</strong></p>}
                </>
              )}
              {notes && <p className="text-slate-600 italic">Note: "{notes}"</p>}
            </div>

            {/* Sticker Footer */}
            <div className="pt-1 border-t border-slate-300 flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>Time: {dateFormatted}</span>
              <span>Barista: {order.cashierName?.split(' ')[0] || 'Staff'}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
          >
            {isKhmer ? 'បិទ' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold text-xs shadow-md transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{isKhmer ? 'បោះពុម្ពស្លាកកែវ' : 'Print Cup Sticker'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
export default CupStickerModal;

