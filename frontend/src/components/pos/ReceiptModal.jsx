import React from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { 
  X, 
  Printer, 
  CheckCircle, 

  Sparkles, 

  Utensils,
  Tag
} from 'lucide-react';
import { StoreLogo } from '../common/StoreLogo';

const hasValue = value => value !== undefined && value !== null && value !== '';

export const ReceiptModal = () => {
  const { receiptModalOrder: order, setReceiptModalOrder, receiptModalView, setReceiptModalView, storeInfo, products = [] } = useApp();
  const { isKhmer, formatKHR } = useLanguage();
  const activeView = receiptModalView || 'customer';
  const setActiveView = setReceiptModalView;
  if (!order) return null;

  const receiptModalOrder = {
    ...order,
    orderNumber: String(order.orderNumber ?? order.id ?? '—').replace(/^#/, ''),
    items: (order.items || []).filter(Boolean).map(item => {
      const quantity = Number(item.quantity ?? 1);
      const unitPrice = item.unitPrice ?? item.price;
      return {
        ...item, quantity, unitPrice,
        productName: item.productName || item.name || products.find(p => p.id === item.productId)?.name || '—',
        productNameKm: item.productNameKm || item.nameKm,
        subtotal: item.subtotal ?? item.total ?? (hasValue(unitPrice) ? Number(unitPrice) * quantity : null)
      };
    })
  };
  const type = order.orderType || order.fulfillmentType;
  const orderType = ({
    DINE_IN: isKhmer ? 'ញ៉ាំនៅហាង' : 'Dine-in',
    TAKEAWAY: isKhmer ? 'ខ្ចប់ទៅក្រៅ' : 'Takeaway',
    DELIVERY: isKhmer ? 'ដឹកជញ្ជូន' : 'Delivery'
  })[type] || type || '—';
  const currency = amount => hasValue(amount) && Number.isFinite(Number(amount))
    ? '$' + Number(amount).toFixed(2) : '—';

  const handlePrint = () => {
    window.print();
  };

  const handleClose = () => {
    setReceiptModalOrder(null);
    if (setReceiptModalView) setReceiptModalView('customer');
  };

  const date = new Date(order.createdAt ?? NaN);
  const formattedDate = Number.isNaN(date.getTime()) ? '—' : date.toLocaleString(isKhmer ? 'km-KH' : [], {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  const getPaymentMethodDisplay = (method) => {
    if (method === 'KHQR' || method === 'QR_CODE') return 'Bakong KHQR';
    if (method === 'CASH') return isKhmer ? 'សាច់ប្រាក់ (CASH)' : 'CASH';
    if (method === 'CARD') return isKhmer ? 'កាតធនាគារ (CARD)' : 'CARD';
    return method;
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={isKhmer ? 'វិក្កយបត្រ' : 'Order details'} onKeyDown={event => { if (event.key === 'Escape') handleClose(); }} className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Bar */}
        <div className="p-3 flex-wrap gap-2 shrink-0 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <CheckCircle className="w-4 h-4" />
            <span>{isKhmer ? `វិក្កយបត្រ #${receiptModalOrder.orderNumber}` : `Order #${receiptModalOrder.orderNumber}`}</span>
          </div>

          {/* View Switcher: Customer Receipt vs Barista Station Ticket vs Cup Sticker Labels */}
          <div className="max-sm:order-last max-sm:w-full justify-center flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setActiveView('customer')}
              className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                activeView === 'customer'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {isKhmer ? 'វិក្កយបត្រ' : 'Receipt'}
            </button>
            <button
              type="button"
              onClick={() => setActiveView('barista')}
              className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 cursor-pointer ${
                activeView === 'barista'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Utensils className="w-3 h-3" />
              <span>{isKhmer ? 'អ្នកឆុង' : 'Barista'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('label')}
              className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1 cursor-pointer ${
                activeView === 'label'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Tag className="w-3 h-3" />
              <span>{isKhmer ? 'ស្លាកកែវ' : 'Cup Labels'}</span>
            </button>
          </div>

          <button
            autoFocus aria-label={isKhmer ? 'បិទវិក្កយបត្រ' : 'Close receipt'}
            onClick={handleClose}
            className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Paper Layout Body */}
        <div className="p-2 sm:p-6 overflow-y-auto flex-1 bg-slate-50/80 flex items-start justify-center">
          {activeView === 'customer' ? (
            /* VIEW 1: CUSTOMER THERMAL RECEIPT */
            <div
              id="printable-receipt"
              className="bg-slate-100 text-slate-900 p-3 sm:p-6 rounded-2xl shadow-2xl font-mono text-xs border border-slate-300 relative w-full max-w-sm"
            >
              {/* Cafe Logo Header */}
              <div className="text-center pb-4 border-b border-dashed border-slate-400 space-y-1">
                <div className="flex justify-center mb-1">
                  <StoreLogo size="receipt" variant="monochrome" />
                </div>
                <h2 className="font-extrabold text-base tracking-widest uppercase">{storeInfo?.name || 'Aroma Roasters'}</h2>
                <p className="text-[10px] text-slate-600">{storeInfo?.address}</p>
                {storeInfo?.phone && <p className="text-[10px] text-slate-600">Tel: {storeInfo.phone}</p>}
              </div>

              {/* Order Info */}
              <div className="py-3 border-b border-dashed border-slate-400 text-[11px] space-y-1">
                <div className="flex justify-between">
                  <span className="font-bold">{isKhmer ? 'វិក្កយបត្រ #:' : 'Ticket #:'}</span>
                  <span className="font-bold text-slate-900">{receiptModalOrder.orderNumber}</span>
                </div>
                {receiptModalOrder.buzzerNumber && (
                  <div className="flex justify-between items-center text-amber-950 font-bold bg-amber-100/90 px-1.5 py-0.5 rounded border border-amber-300">
                    <span className="flex items-center gap-1">
                      {isKhmer ? '📟 លេខកណ្ដឹង / Buzzer:' : '📟 Pager / Buzzer:'}
                    </span>
                    <span className="font-mono text-xs font-black">#{receiptModalOrder.buzzerNumber}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>{isKhmer ? 'កាលបរិច្ឆេទ/ម៉ោង:' : 'Date/Time:'}</span>
                  <span>{formattedDate}</span>
                </div>
                {hasValue(order.cashierName) && <div className="flex justify-between text-slate-600">
                  <span>{isKhmer ? 'អ្នកឆុង/បេឡា:' : 'Barista:'}</span>
                  <span>{order.cashierName}</span>
                </div>}
                <div className="flex justify-between text-slate-600">
                  <span>{isKhmer ? 'អតិថិជន:' : 'Guest:'}</span>
                  <span>{receiptModalOrder.customerName || (isKhmer ? 'ភ្ញៀវទូទៅ' : 'Walk-in')}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{isKhmer ? 'ប្រភេទ:' : 'Order Type:'}</span>
                  <span className="font-bold uppercase text-slate-900">
                    {orderType}

                  </span>
                </div>
              </div>

              {/* Items List */}
              <div className="py-3 border-b border-dashed border-slate-400 space-y-2">
                <div className="flex justify-between font-bold text-slate-700 text-[10px] uppercase">
                  <span>{isKhmer ? 'ទំនិញ & បន្ថែម' : 'Item & Modifiers'}</span>
                  <span>{isKhmer ? 'ចំនួន x តម្លៃ' : 'Qty x Price'}</span>
                  <span>{isKhmer ? 'សរុប' : 'Total'}</span>
                </div>

                {receiptModalOrder.items.map((item, idx) => {
                  const matchedProd = products.find(p => p.id === item.productId || p.name === item.productName);
                  const itemDisplayName = isKhmer && (item.productNameKm || matchedProd?.nameKm)
                    ? (item.productNameKm || matchedProd.nameKm)
                    : item.productName;

                  return (
                    <div key={idx} className="space-y-0.5">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-bold truncate max-w-[170px]" title={itemDisplayName}>
                          {itemDisplayName}
                        </span>
                        <span className="text-slate-600">{item.quantity} @ {currency(item.unitPrice)}</span>
                        <span className="font-bold">{currency(item.subtotal)}</span>
                      </div>

                      {/* Modifiers line */}
                      {item.modifiers && Object.keys(item.modifiers).length > 0 && (
                        <p className="text-[10px] text-slate-600 pl-2">
                          ↳ {Object.values(item.modifiers).join(' • ')}
                        </p>
                      )}

                      {item.notes && (
                        <p className="text-[10px] text-slate-400 italic pl-2">
                          ↳ {isKhmer ? 'ចំណាំ:' : 'Special:'} {item.notes}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Totals Breakdown */}
              <div className="py-3 border-b border-dashed border-slate-400 space-y-1.5 text-[11px]">
                {hasValue(order.subtotal) && <div className="flex justify-between text-slate-600">
                  <span>{isKhmer ? 'សរុបរង:' : 'Subtotal:'}</span>
                  <span>{currency(order.subtotal)}</span>
                </div>}

                {receiptModalOrder.discount > 0 && (
                  <div className="flex justify-between text-rose-700 font-semibold">
                    <span>{isKhmer ? 'បានបញ្ចុះតម្លៃ / ពិន្ទុ:' : 'Discount / Loyalty Applied:'}</span>
                    <span>-{currency(order.discount)}</span>
                  </div>
                )}

                {hasValue(order.tax) && <div className="flex justify-between text-slate-600">
                  <span>{isKhmer ? 'ពន្ធអាករ:' : 'Sales Tax:'}</span>
                  <span>{currency(order.tax)}</span>
                </div>}

                <div className="flex justify-between text-sm font-extrabold pt-1 border-t border-slate-300">
                  <div>
                    <span>{isKhmer ? 'សរុបត្រូវទូទាត់:' : 'TOTAL:'}</span>
                    <span className="block text-[11px] font-bold text-amber-700">
                      {hasValue(order.total) && formatKHR(Number(order.total))}
                    </span>
                  </div>
                  <span className="text-base font-black">{currency(order.total)}</span>
                </div>
              </div>

              {/* Payment Details */}
              {(order.paymentMethod || hasValue(order.amountPaid) || hasValue(order.change)) && <div className="py-2.5 border-b border-dashed border-slate-400 text-[10px] space-y-1 text-slate-600">
                {hasValue(order.paymentMethod) && <div className="flex justify-between">
                  <span>{isKhmer ? 'វិធីសាស្ត្រទូទាត់:' : 'Payment Method:'}</span>
                  <span className="font-bold uppercase text-slate-900">
                    {getPaymentMethodDisplay(receiptModalOrder.paymentMethod)}
                  </span>
                </div>}
                {hasValue(order.amountPaid) && <div className="flex justify-between">
                  <span>{isKhmer ? 'ប្រាក់ទទួលបាន:' : 'Amount Tendered:'}</span>
                  <span>{currency(order.amountPaid)}</span>
                </div>}
                {hasValue(order.change) && <div className="flex justify-between font-bold text-slate-900">
                  <span>{isKhmer ? 'ប្រាក់អាប់:' : 'Change Due:'}</span>
                  <span>{currency(order.change)}</span>
                </div>}
              </div>}

              {/* Customer Loyalty Reward Score Summary */}
              {receiptModalOrder.loyaltyPointsEarned > 0 && (
                <div className="py-2.5 border-b border-dashed border-slate-400 text-[10px] space-y-1 bg-amber-50 p-2 rounded-lg my-2 border border-amber-200">
                  <div className="flex items-center gap-1 text-amber-800 font-bold">
                    <Sparkles className="w-3 h-3 text-amber-600" />
                    <span>{isKhmer ? 'សង្ខេបពិន្ទុសមាជិក VIP' : 'Aroma Loyalty Club Summary'}</span>
                  </div>
                  {receiptModalOrder.loyaltyPointsUsed > 0 && (
                    <div className="flex justify-between text-slate-700">
                      <span>{isKhmer ? 'ពិន្ទុបានប្រើ:' : 'Points Redeemed:'}</span>
                      <span className="font-bold text-rose-700">-{receiptModalOrder.loyaltyPointsUsed} {isKhmer ? 'ពិន្ទុ' : 'pts'}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-700">
                    <span>{isKhmer ? 'ពិន្ទុទទួលបានថ្មី:' : 'New Points Earned:'}</span>
                    <span className="font-bold text-emerald-700">+{receiptModalOrder.loyaltyPointsEarned} {isKhmer ? 'ពិន្ទុ' : 'pts'}</span>
                  </div>
                  {receiptModalOrder.newLoyaltyBalance !== undefined && (
                    <div className="flex justify-between text-slate-900 font-extrabold pt-0.5 border-t border-amber-200">
                      <span>{isKhmer ? 'ពិន្ទុនៅសល់:' : 'Available Balance:'}</span>
                      <span>{receiptModalOrder.newLoyaltyBalance} {isKhmer ? 'ពិន្ទុ' : 'Points'}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Barcode & Footer */}
              <div className="pt-3 text-center space-y-1.5">
                <div className="h-7 flex items-center justify-center gap-1 opacity-80">
                  {[4, 2, 6, 1, 3, 5, 2, 7, 2, 4, 1, 3, 6, 2, 5, 1, 4, 3, 2].map((w, i) => (
                    <span
                      key={i}
                      className="h-full bg-slate-50 inline-block"
                      style={{ width: `${w}px` }}
                    ></span>
                  ))}
                </div>
                <p className="text-[10px] text-slate-600 font-mono tracking-widest">
                  {receiptModalOrder.orderNumber}
                </p>
                {storeInfo?.wifiSsid && (
                  <p className="text-[9px] text-slate-600 font-mono pt-1 border-t border-dashed border-slate-300">
                    📶 Wi-Fi: <span className="font-bold">{storeInfo.wifiSsid}</span> | Pass: <span className="font-bold">{storeInfo.wifiPassword}</span>
                  </p>
                )}
                <p className="text-[10px] text-slate-400 italic">
                  {isKhmer 
                    ? 'កាហ្វេកិន និងឆុងស្រស់ៗដោយក្តីស្រលាញ់។ សូមពិសាដោយរីករាយ!'
                    : 'Freshly ground and roasted with passion. Enjoy your coffee!'}
                </p>
              </div>
            </div>
          ) : activeView === 'barista' ? (
            /* VIEW 2: BARISTA STATION KITCHEN TICKET */
            <div className="bg-amber-50 text-slate-900 p-3 sm:p-6 rounded-2xl shadow-2xl font-mono text-xs border-2 border-amber-600 relative w-full max-w-sm">
              <div className="text-center pb-3 border-b-2 border-slate-200 space-y-1">
                <div className="inline-block px-3 py-1 bg-slate-50 text-amber-400 rounded-lg text-xs font-black uppercase tracking-wider mb-1">
                  {isKhmer ? 'សន្លឹកការងារអ្នកឆុងកាហ្វេ' : 'BARISTA PREPARATION TICKET'}
                </div>
                <h3 className="text-2xl font-black tracking-tight">{receiptModalOrder.orderNumber}</h3>
                {receiptModalOrder.buzzerNumber && (
                  <div className="inline-block px-3 py-1 bg-amber-500 text-slate-900 font-black text-sm rounded-lg shadow-sm">
                    {isKhmer ? `📟 លេខកណ្ដឹង: #${receiptModalOrder.buzzerNumber}` : `📟 BUZZER / PAGER: #${receiptModalOrder.buzzerNumber}`}
                  </div>
                )}
                <div className="flex items-center justify-center gap-2 text-[11px] font-bold">
                  <span className="px-2 py-0.5 bg-amber-200 rounded border border-amber-400">
                    {orderType}

                  </span>
                  <span>•</span>
                  <span>{receiptModalOrder.customerName || (isKhmer ? 'ភ្ញៀវទូទៅ' : 'Walk-in Guest')}</span>
                </div>
              </div>

              {/* Barista Drink Items with Prominent Specs */}
              <div className="py-4 space-y-4 border-b-2 border-slate-200">
                {receiptModalOrder.items.map((item, idx) => {
                  const matchedProd = products.find(p => p.id === item.productId || p.name === item.productName);
                  const itemDisplayName = isKhmer && (item.productNameKm || matchedProd?.nameKm)
                    ? (item.productNameKm || matchedProd.nameKm)
                    : item.productName;

                  return (
                    <div key={idx} className="p-3 bg-white rounded-xl border border-slate-300 shadow-sm space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-lg bg-slate-50 text-white font-extrabold flex items-center justify-center text-xs">
                            {item.quantity}x
                          </span>
                          <h4 className="font-extrabold text-sm text-slate-900">{itemDisplayName}</h4>
                        </div>
                      </div>

                      {/* Drink Specs Badges */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {item.modifiers?.size && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-300 font-bold text-[10px]">
                            🥤 {item.modifiers.size}
                          </span>
                        )}
                        {item.modifiers?.sweetness && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-900 font-bold text-[10px]">
                            🍯 {isKhmer ? 'ស្ករ:' : 'Sugar:'} {item.modifiers.sweetness}
                          </span>
                        )}
                        {item.modifiers?.ice && (
                          <span className="px-2 py-0.5 rounded-md bg-sky-100 border border-sky-300 text-sky-900 font-bold text-[10px]">
                            🧊 {isKhmer ? 'ទឹកកក:' : 'Ice:'} {item.modifiers.ice}
                          </span>
                        )}
                        {item.modifiers?.milk && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-300 font-bold text-[10px]">
                            🥛 {item.modifiers.milk}
                          </span>
                        )}
                        {item.modifiers?.shots && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-50 text-white font-bold text-[10px]">
                            ☕ {item.modifiers.shots}
                          </span>
                        )}
                        {item.modifiers?.syrup && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 font-bold text-[10px]">
                            ✨ {item.modifiers.syrup}
                          </span>
                        )}
                      </div>

                      {item.notes && (
                        <div className="p-1.5 bg-rose-50 border border-rose-200 rounded text-rose-800 text-[10px] font-bold">
                          ⚠️ {isKhmer ? 'ចំណាំ:' : 'Note:'} {item.notes}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Ticket Footer */}
              <div className="pt-3 flex items-center justify-between text-[10px] font-bold text-slate-600">
                <span>{isKhmer ? 'បញ្ជូនម៉ោង:' : 'Dispatched:'} {formattedDate}</span>
                <span className="text-emerald-700 uppercase font-black">
                  {isKhmer ? 'បោះពុម្ពស្វ័យប្រវត្តិ • បញ្ជរ #1' : 'Auto-Printed • Espresso Bar #1'}
                </span>
              </div>
            </div>
          ) : (
            /* VIEW 3: DRINK CUP STICKERS / ITEM LABELS */
            <div className="w-full max-w-sm space-y-4 py-2">
              <div className="text-center pb-2">
                <span className="text-xs text-slate-500 font-semibold">
                  {isKhmer
                    ? `☕ ស្លាកបិទកែវ (${receiptModalOrder.items?.reduce((sum, i) => sum + (i.quantity || 1), 0) || 0} កែវសរុប)`
                    : `☕ Cup Sticker Labels (${receiptModalOrder.items?.reduce((sum, i) => sum + (i.quantity || 1), 0) || 0} Total Units)`}
                </span>
              </div>

              {receiptModalOrder.items?.flatMap((item, itemIdx) => {
                const qty = item.quantity || 1;
                const matchedProd = products.find(p => p.id === item.productId || p.name === item.productName);
                const itemDisplayName = isKhmer && (item.productNameKm || matchedProd?.nameKm)
                  ? (item.productNameKm || matchedProd.nameKm)
                  : item.productName;

                return Array.from({ length: qty }).map((_, unitIdx) => (
                  <div
                    key={`${itemIdx}-${unitIdx}`}
                    id="printable-cup-label"
                    className="bg-white text-slate-900 p-4 rounded-xl border-2 border-slate-900 shadow-xl font-mono text-xs space-y-2 relative"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-dashed border-slate-400 pb-1.5 text-[10px] font-bold">
                      <span className="flex items-center gap-1 uppercase tracking-wider text-amber-900">
                        ☕ Aroma Roasters
                      </span>
                      <div className="flex items-center gap-1">
                        {receiptModalOrder.buzzerNumber && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-900 font-black">
                            🔔 #{receiptModalOrder.buzzerNumber}
                          </span>
                        )}
                        <span className="px-1.5 py-0.5 rounded bg-slate-50 text-white font-black">
                          #{receiptModalOrder.orderNumber}
                        </span>
                      </div>
                    </div>

                    {/* Customer & Type */}
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="truncate max-w-[140px] text-slate-900">
                        {receiptModalOrder.customerName || (isKhmer ? 'ភ្ញៀវទូទៅ' : 'Walk-in')}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 text-[10px] uppercase">
                    {orderType}

                      </span>
                    </div>

                    {/* Product Name */}
                    <div className="pt-0.5">
                      <h4 className="text-sm font-black text-slate-900 tracking-tight leading-tight">
                        {itemDisplayName}
                      </h4>
                    </div>

                    {/* Modifiers List */}
                    {item.modifiers && Object.keys(item.modifiers).length > 0 ? (
                      <div className="text-[11px] space-y-0.5 bg-slate-100 p-2 rounded-lg border border-slate-200">
                        {item.modifiers.size && (
                          <div className="font-bold flex justify-between">
                            <span className="text-slate-600">{isKhmer ? 'ទំហំ:' : 'Size:'}</span>
                            <span className="text-slate-900">{item.modifiers.size}</span>
                          </div>
                        )}
                        {item.modifiers.sweetness && (
                          <div className="flex justify-between">
                            <span className="text-slate-600">{isKhmer ? 'ជាតិស្ករ:' : 'Sweetness:'}</span>
                            <span className="font-bold text-amber-900">{item.modifiers.sweetness}</span>
                          </div>
                        )}
                        {item.modifiers.ice && (
                          <div className="flex justify-between">
                            <span className="text-slate-600">{isKhmer ? 'ទឹកកក:' : 'Ice:'}</span>
                            <span className="font-bold text-sky-900">{item.modifiers.ice}</span>
                          </div>
                        )}
                        {item.modifiers?.milk && (
                          <div className="flex justify-between">
                            <span className="text-slate-600">{isKhmer ? 'ទឹកដោះគោ:' : 'Milk:'}</span>
                            <span className="font-bold text-slate-900">{item.modifiers.milk}</span>
                          </div>
                        )}
                        {item.modifiers?.shots && (
                          <div className="flex justify-between">
                            <span className="text-slate-600">{isKhmer ? 'កាហ្វេ:' : 'Shots:'}</span>
                            <span className="font-bold text-slate-900">{item.modifiers.shots}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-400 italic">
                        {isKhmer ? 'ការឆុងកម្រិតធម្មតា (គ្មានការកែប្រែ)' : 'Standard preparation (no custom modifiers)'}
                      </div>
                    )}

                    {/* Barista Notes */}
                    {item.notes && (
                      <div className="p-1 bg-amber-50 border border-amber-300 rounded text-amber-950 font-bold text-[10px]">
                        ⚠️ {item.notes}
                      </div>
                    )}

                    {/* Sticker Footer with Barcode Lines */}
                    <div className="pt-1 border-t border-dashed border-slate-400 flex items-center justify-between text-[9px] text-slate-600">
                      <span>{isKhmer ? `កែវទី ${unitIdx + 1} នៃ ${qty}` : `Cup ${unitIdx + 1} of ${qty}`}</span>
                      <span>{formattedDate}</span>
                    </div>

                    <div className="h-4 flex items-center justify-center gap-0.5 opacity-70">
                      {[2, 1, 3, 1, 2, 4, 1, 3, 2, 1, 3, 2, 1, 4, 2].map((w, i) => (
                        <span key={i} className="h-full bg-slate-50 inline-block" style={{ width: `${w}px` }}></span>
                      ))}
                    </div>
                  </div>
                ));
              })}
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50/90 flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="flex-1 py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-900 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>
              {isKhmer
                ? `បោះពុម្ព ${activeView === 'customer' ? 'វិក្កយបត្រ' : activeView === 'barista' ? 'សន្លឹកអ្នកឆុង' : 'ស្លាកកែវ'}`
                : `Print ${activeView === 'customer' ? 'Customer Receipt' : activeView === 'barista' ? 'Kitchen Ticket' : 'Cup Labels'}`}
            </span>
          </button>
          <button
            onClick={handleClose}
            className="flex-1 py-3 px-4 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition cursor-pointer"
          >
            {isKhmer ? 'បិទ' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};