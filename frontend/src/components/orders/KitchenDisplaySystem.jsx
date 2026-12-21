import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Coffee,
  Flame,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChefHat,
  ShoppingBag,
  Sparkles,
  RotateCcw,
  Check,
  Timer,
  Volume2,
  Tag
} from 'lucide-react';
import { soundService } from '../../services/soundService';
import { CupStickerModal } from '../pos/CupStickerModal';

export const KitchenDisplaySystem = () => {
  const { orders, products = [], showToast, user } = useApp();
  const { isKhmer } = useLanguage();
  const [stationFilter, setStationFilter] = useState('all'); // all, hot, cold, pastry
  const [orderStatuses, setOrderStatuses] = useState(() => {
    try {
      const saved = localStorage.getItem('aromapos_kds_statuses');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const saveStatuses = (next) => {
    setOrderStatuses(next);
    try {
      localStorage.setItem('aromapos_kds_statuses', JSON.stringify(next));
    } catch (e) { }
  };

  const handleUpdateStatus = (orderId, newStatus) => {
    const next = { ...orderStatuses, [orderId]: newStatus };
    saveStatuses(next);
    if (newStatus === 'COMPLETED') {
      showToast(
        isKhmer
          ? `វិក្កយបត្រ #${orderId} ឆុងរួចរាល់! បានបញ្ជូនទៅបញ្ជរទទួលភេសជ្ជៈ ☕`
          : `Ticket #${orderId} marked as completed! Dispatched to pickup counter. ☕`,
        'success'
      );
    } else if (newStatus === 'IN_PROGRESS') {
      showToast(
        isKhmer
          ? `ចាប់ផ្តើមឆុងការកម្ម៉ង់ #${orderId}`
          : `Started brewing order #${orderId}`,
        'info'
      );
    }
  };

  const handleResetTicket = (orderId) => {
    const next = { ...orderStatuses };
    delete next[orderId];
    saveStatuses(next);
    showToast(
      isKhmer
        ? `បានទាញវិក្កយបត្រ #${orderId} ត្រឡប់មកជួរឆុងវិញ`
        : `Ticket #${orderId} recalled to brewing queue`,
      'info'
    );
  };

  // Barista Call Customer with Chime & Khmer Voice Announcement
  const handleCallCustomer = (order) => {
    // Play emergency chime to get customer's attention
    if (soundService?.playEmergencyAlarmSound) {
      soundService.playEmergencyAlarmSound('CHIME');
    }

    const buzzerText = order.buzzerNumber ? `${order.buzzerNumber}` : `Order #${order.orderNumber || String(order.id ?? '').slice(-4)}`;
    const guest = order.customerName || (isKhmer ? 'ភ្ញៀវ' : 'Guest');

    // Get drink names from order items
    const getDrinkNames = () => {
      if (!order.items || order.items.length === 0) return '';

      const drinkNames = order.items.map((item, idx) => {
        const matchedProd = products.find(p => p.id === item.productId || p.name === (item.productName || item.name));
        const displayName = isKhmer && (item.productNameKm || matchedProd?.nameKm)
          ? (item.productNameKm || matchedProd.nameKm)
          : item.productName || item.name || matchedProd?.name || (isKhmer ? 'ភេសជ្ជៈ' : 'drink');

        // Add quantity if more than 1
        const qty = item.quantity > 1 ? `${item.quantity} ` : '';
        return `${qty}${displayName}`;
      });

      return drinkNames.join(isKhmer ? ' និង ' : ' and ');
    };

    // Delay voice announcement by 500ms to let the chime play first
    setTimeout(() => {
      if (isKhmer) {
        // Khmer voice announcement with order code and drink names: "លេខ ORD-1043, សូមអញ្ជើញភ្ញៀវលេខ 42, កាហ្វេឡាតេ និង កាហ្វេអាមេរិកាណូ, មកទទួលភេសជ្ជៈ"
        const drinks = getDrinkNames();
        const orderCode = order.orderNumber || order.id || '';
        let khmerText = '';

        if (order.buzzerNumber) {
          khmerText = drinks
            ? `លេខ ${orderCode}, សូមអញ្ជើញភ្ញៀវលេខ ${order.buzzerNumber}, ${drinks}, មកទទួលភេសជ្ជៈ`
            : `លេខ ${orderCode}, សូមអញ្ជើញភ្ញៀវលេខ ${order.buzzerNumber} មកទទួលភេសជ្ជៈ`;
        } else {
          khmerText = drinks
            ? `លេខ ${orderCode}, សូមអញ្ជើញភ្ញៀវ, ${drinks}, មកទទួលភេសជ្ជៈ`
            : `លេខ ${orderCode}, សូមអញ្ជើញភ្ញៀវមកទទួលភេសជ្ជៈ`;
        }

        if (soundService?.speakKhmerPhrase) {
          soundService.speakKhmerPhrase(khmerText);
        }
      } else {
        // English voice announcement with order code and drink names
        const drinks = getDrinkNames();
        const orderCode = order.orderNumber || order.id || '';
        let englishText = '';

        if (order.buzzerNumber) {
          englishText = drinks
            ? `Order number ${orderCode}, attention guest number ${order.buzzerNumber}, ${drinks}, your order is ready for pickup!`
            : `Order number ${orderCode}, attention guest number ${order.buzzerNumber}, your order is ready for pickup!`;
        } else {
          englishText = drinks
            ? `Order number ${orderCode}, attention guest, ${drinks}, your order is ready for pickup!`
            : `Order number ${orderCode}, attention guest, your order is ready for pickup!`;
        }

        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          try {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(englishText);
            utterance.rate = 0.95;
            utterance.pitch = 1.0;
            utterance.lang = 'en-US';
            window.speechSynthesis.speak(utterance);
          } catch (e) { }
        }
      }
    }, 500);

    showToast(
      isKhmer
        ? `📢 បានហៅ ${guest} (${buzzerText})! សំឡេងកណ្ដឹង & សំឡេងប្រកាសត្រូវបានចាក់។`
        : `📢 Called ${guest} (${buzzerText})! Audio chime & voice broadcast played.`,
      'success'
    );
  };

  // Cup Sticker Label Modal State
  const [stickerModal, setStickerModal] = useState({ isOpen: false, order: null, item: null });
  const handleOpenStickerModal = (order, item) => {
    setStickerModal({ isOpen: true, order, item: item || order.items[0] });
  };

  // Filter orders
  const tickets = orders.filter(o => !['CANCELLED', 'REFUNDED'].includes(o.status));
  const activeOrders = tickets.filter((o) => {
    const status = orderStatuses[o.id] || 'PENDING';
    return status !== 'COMPLETED';
  });

  const completedOrders = tickets.filter((o) => {
    const status = orderStatuses[o.id] || 'PENDING';
    return status === 'COMPLETED';
  });

  const getElapsedSeconds = (createdAt) => {
    const created = new Date(createdAt).getTime();
    return Math.max(0, Math.floor((currentTime - created) / 1000));
  };

  const formatElapsed = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const formatModifierGroup = (key) => {
    if (!isKhmer) return key;
    const map = {
      size: 'ទំហំ',
      sweetness: 'ជាតិស្ករ',
      ice: 'ទឹកកក',
      milk: 'ទឹកដោះគោ',
      shots: 'កាហ្វេ',
      syrup: 'ស៊ីរ៉ូ'
    };
    return map[key] || key;
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 md:p-7 space-y-5 bg-slate-50 text-slate-800 select-none">
      {/* Top Bar with Live Station Metrics */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-500 shadow-md">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-slate-900">
                  {isKhmer ? 'ប្រព័ន្ធបង្ហាញផ្ទះបាយ (KDS)' : 'Kitchen queue'}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 animate-pulse">
                  {isKhmer ? '● ជួររៀបចំភេសជ្ជៈផ្ទាល់' : '● LIVE BARISTA QUEUE'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {isKhmer
                  ? 'វិក្កយបត្រភេសជ្ជៈសកម្ម ទំហំកែវ កម្រិតជាតិស្ករ & ទឹកកក និងការឆុងភេសជ្ជៈ'
                  : 'Start a ticket, then mark it ready for pickup.'}
              </p>
            </div>
          </div>
        </div>

        {/* Station Stat Badges */}
        <div className="grid grid-cols-3 gap-2 shrink-0">
          <div className="px-4 py-2 rounded-xl bg-white shadow-xs border border-slate-200 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">
              {isKhmer ? 'កំពុងរង់ចាំឆុង' : 'Pending Queue'}
            </span>
            <span className="text-xl font-extrabold text-amber-700 font-mono">{activeOrders.length}</span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-white shadow-xs border border-slate-200 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">
              {isKhmer ? 'ឆុងរួចរាល់' : 'Fulfilled'}
            </span>
            <span className="text-xl font-extrabold text-emerald-700 font-mono">{completedOrders.length}</span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-white shadow-xs border border-slate-200 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">
              {isKhmer ? 'គោលដៅល្បឿន' : 'Target Speed'}
            </span>
            <span className="text-xl font-extrabold text-slate-800 font-mono">&lt; 3:00</span>
          </div>
        </div>
      </div>

      {/* Orders Grid */}
      {activeOrders.length === 0 ? (
        <div className="p-6 md:p-16 rounded-3xl bg-white shadow-xs border border-slate-200 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-900">
              {isKhmer ? 'ភេសជ្ជៈទាំងអស់ត្រូវបានឆុងរួចរាល់!' : 'All Drink Tickets Fulfilled!'}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {isKhmer
                ? 'ជួររៀបចំភេសជ្ជៈនៅទទេស្អាត។ ការកម្ម៉ង់ថ្មីពីបញ្ជរ POS នឹងបង្ហាញនៅទីនេះភ្លាមៗ។'
                : 'The beverage station queue is completely clear. Incoming orders from the POS terminal will appear here instantly.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {activeOrders.map((order, index) => {
            const status = orderStatuses[order.id] || 'PENDING';
            const elapsed = getElapsedSeconds(order.createdAt);
            const isDelayed = elapsed > 300; // > 5 mins
            const isWarning = elapsed > 180 && !isDelayed; // > 3 mins

            return (
              <div
                key={order.id}
                className={`rounded-2xl border transition-all duration-300 shadow-xl overflow-hidden flex flex-col justify-between ${isDelayed
                  ? 'bg-rose-50/20 border-rose-200/80 ring-1 ring-rose-500/50'
                  : isWarning
                    ? 'bg-amber-50/20 border-amber-200/80'
                    : 'bg-white shadow-xs/90 border-slate-200'
                  }`}
              >
                {/* Ticket Top Header */}
                <div className="p-4 border-b border-slate-200/80 flex flex-wrap gap-2 items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-base text-amber-700">
                      #{String(order.orderNumber || order.id).replace(/^#/, '')}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${order.channel === 'ONLINE_ECOMMERCE'
                      ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-700'
                      : order.orderType === 'DINE_IN'
                        ? 'bg-amber-50/80 text-amber-300 border border-amber-200'
                        : 'bg-sky-950/80 text-sky-300 border border-sky-800'
                      }`}>
                      {order.channel === 'ONLINE_ECOMMERCE'
                        ? (order.orderType === 'DELIVERY' ? '🛵 Online Delivery' : '🛍️ Online Pickup')
                        : order.orderType === 'DINE_IN'
                          ? (isKhmer ? '🍽️ ញ៉ាំនៅហាង' : '🍽️ Dine-In')
                          : (isKhmer ? '🥡 ខ្ចប់ទៅក្រៅ' : '🥡 Takeaway')}
                    </span>
                    {order.buzzerNumber && (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
                        🔔 {order.buzzerNumber}
                      </span>
                    )}
                  </div>

                  {/* Online Delivery / Customer Details Pill */}
                  {order.channel === 'ONLINE_ECOMMERCE' && (order.customerPhone || order.deliveryAddress) && (
                    <div className="order-last w-full p-2 rounded-xl bg-cyan-50 border border-cyan-200 text-xs text-cyan-800">
                      {order.customerPhone && <p className="font-bold">{order.customerPhone}</p>}
                      {order.deliveryAddress && (
                        <p className="text-[10px] text-slate-700 truncate mt-0.5">📍 {order.deliveryAddress}</p>
                      )}
                    </div>
                  )}

                  {/* Elapsed Live Timer */}
                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl font-mono text-xs font-bold border ${isDelayed
                    ? 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse'
                    : isWarning
                      ? 'bg-amber-50 text-amber-700 border-amber-300'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}>
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatElapsed(elapsed)}</span>
                  </div>
                </div>

                {/* Customer & Server Info */}
                <div className="px-4 py-2 bg-white/60 border-b border-slate-200/60 flex items-center justify-between text-xs text-slate-500">
                  <span>{isKhmer ? 'ភ្ញៀវ:' : 'Guest:'} <strong className="text-slate-800">{order.customerName || (order.channel === 'ONLINE_ECOMMERCE' ? (isKhmer ? 'អនឡាញ' : 'Online') : (isKhmer ? 'ភ្ញៀវទូទៅ' : 'Walk-in Guest'))}</strong></span>
                  <span>{isKhmer ? 'បេឡាធិការ:' : 'Cashier:'} <strong className="text-slate-700">{order.cashierName || (isKhmer ? 'បុគ្គលិក' : 'Staff')}</strong></span>
                </div>

                {/* Items Preparation List */}
                <div className="p-4 space-y-3 flex-1 overflow-y-auto max-h-[300px]">
                  {order.items.map((item, idx) => {
                    const matchedProd = products.find(p => p.id === item.productId || p.name === (item.productName || item.name));
                    const itemImg = item.imageUrl || matchedProd?.imageUrl;
                    const itemDisplayName = isKhmer && (item.productNameKm || matchedProd?.nameKm)
                      ? (item.productNameKm || matchedProd.nameKm)
                      : item.productName || item.name || matchedProd?.name || (isKhmer ? 'មុខទំនិញ' : 'Item');

                    return (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-white/50 border border-slate-200/80 space-y-1.5"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2.5">
                            <span className="w-6 h-6 rounded-lg bg-amber-600/30 text-amber-700 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                              {item.quantity}x
                            </span>
                            <div className="relative w-8 h-8 rounded-lg overflow-hidden bg-white shadow-xs border border-slate-200 shrink-0">
                              {itemImg ? (
                                <img
                                  src={itemImg}
                                  alt={itemDisplayName}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    const fb = e.currentTarget.parentElement?.querySelector('.fallback-icon');
                                    if (fb) fb.classList.remove('hidden');
                                  }}
                                />
                              ) : null}
                              <div className={`w-full h-full flex items-center justify-center bg-white shadow-xs text-slate-600 fallback-icon ${itemImg ? 'hidden' : ''}`}>
                                <Coffee className="w-3.5 h-3.5 text-amber-500/50" />
                              </div>
                            </div>
                            <span className="font-bold text-sm text-slate-900">{itemDisplayName}</span>
                          </div>
                        </div>

                        {/* Modifier Scores & Barista Specs */}
                        {item.modifiers && Object.keys(item.modifiers).length > 0 && (
                          <div className="pl-10 space-y-1 text-xs">
                            {Object.entries(item.modifiers).map(([group, val]) => (
                              <div key={group} className="flex items-center gap-1 text-[11px] text-amber-700/90 font-medium">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                <span className="capitalize">{formatModifierGroup(group)}:</span>
                                <span className="font-bold text-slate-800">{val}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {item.notes && (
                          <p className="pl-10 text-[11px] text-rose-300 italic font-sans bg-rose-50/30 p-1 rounded border border-rose-900/40">
                            {isKhmer ? 'ចំណាំ:' : 'Note:'} "{item.notes}"
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Action Footer */}
                <div className="p-3 border-t border-slate-200/80 bg-slate-50/80 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    {/* Call Customer Audio & Chime Button */}
                    <button
                      type="button"
                      onClick={() => handleCallCustomer(order)}
                      className="flex-1 py-1.5 px-2.5 rounded-xl bg-amber-50 hover:bg-amber-900 border border-amber-700/60 text-amber-300 font-bold text-[11px] flex items-center justify-center gap-1.5 transition cursor-pointer"
                      title={isKhmer ? "សំឡេងកណ្ដឹង & ប្រកាសហៅទទួលភេសជ្ជៈ" : "Audio Chime & Voice Call for Pickup"}
                    >
                      <Volume2 className="w-3.5 h-3.5 text-amber-700" />
                      <span>
                        {order.buzzerNumber
                          ? (isKhmer ? `ហៅ ${order.buzzerNumber}` : `Call ${order.buzzerNumber}`)
                          : (isKhmer ? 'ហៅភ្ញៀវ' : 'Call Guest')}
                      </span>
                    </button>

                    {/* Print Cup Label Sticker */}
                    <button
                      type="button"
                      onClick={() => handleOpenStickerModal(order, order.items[0])}
                      className="py-1.5 px-2.5 rounded-xl bg-white shadow-xs hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-[11px] flex items-center justify-center gap-1 transition cursor-pointer"
                      title={isKhmer ? "បោះពុម្ពស្លាកបិទកែវ 50mm" : "Print 50mm Barista Cup Sticker"}
                    >
                      <Tag className="w-3.5 h-3.5 text-amber-700" />
                      <span>{isKhmer ? 'ស្លាកកែវ' : 'Sticker'}</span>
                    </button>
                  </div>

                  {status === 'PENDING' ? (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'IN_PROGRESS')}
                      className="w-full py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-900 font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-lg cursor-pointer"
                    >
                      <Flame className="w-4 h-4" />
                      <span>{isKhmer ? 'ចាប់ផ្តើមឆុង' : 'Start Brewing'}</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'COMPLETED')}
                      className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-900 font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-lg cursor-pointer"
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>{isKhmer ? 'ឆុងរួចរាល់ & ប្រគល់ជូន' : 'Complete & Dispatch'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Recently Completed Orders Drawer */}
      {completedOrders.length > 0 && (
        <div className="mt-8 pt-6 border-t border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>
                {isKhmer
                  ? `ភេសជ្ជៈដែលបានឆុងរួចរាល់ថ្មីៗ (${completedOrders.length})`
                  : `Recently Fulfilled Beverage Tickets (${completedOrders.length})`}
              </span>
            </h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {completedOrders.slice(0, 4).map((o) => (
              <div
                key={o.id}
                className="p-3 rounded-xl bg-white/60 border border-slate-200 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-slate-700 block">#{String(o.orderNumber || o.id).replace(/^#/, '')}</span>
                  <span className="text-[10px] text-slate-400 truncate block max-w-[120px]">
                    {o.customerName || (isKhmer ? 'ភ្ញៀវ' : 'Guest')}
                  </span>
                </div>
                <button
                  onClick={() => handleResetTicket(o.id)}
                  className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-700 text-[10px] text-amber-700 flex items-center gap-1 transition cursor-pointer"
                  title={isKhmer ? "ទាញវិក្កយបត្រត្រឡប់មកជួរឆុងវិញ" : "Recall ticket back to brewing queue"}
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isKhmer ? 'ទាញមកវិញ' : 'Recall'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 50mm Cup Label Thermal Sticker Modal */}
      <CupStickerModal
        isOpen={stickerModal.isOpen}
        onClose={() => setStickerModal({ isOpen: false, order: null, item: null })}
        order={stickerModal.order}
        item={stickerModal.item}
      />
    </div>
  );
};
