import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useApp } from '../../context/AppContext';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Bike, 
  Store, 
  MapPin, 
  Phone, 
  User, 
  Tag, 
  Clock, 
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Sparkles,
  LogIn
} from 'lucide-react';

/**
 * Detect Cambodia mobile carrier
 */
const detectCarrier = (phone = '') => {
  const clean = phone.replace(/[^0-9]/g, '');
  if (/^(855|0)(10|15|16|69|70|86|87|93|96|98)/.test(clean)) {
    return { name: 'Smart Axiata 5G', color: 'bg-emerald-950 text-emerald-300 border-emerald-700/80', icon: '🟢' };
  }
  if (/^(855|0)(11|12|14|17|61|76|77|78|85|89|92|95|99)/.test(clean)) {
    return { name: 'Cellcard 4G LTE', color: 'bg-orange-950 text-orange-300 border-orange-700/80', icon: '🟠' };
  }
  if (/^(855|0)(88|97|71|66|67|68|90|31)/.test(clean)) {
    return { name: 'Metfone 4G', color: 'bg-rose-950 text-rose-300 border-rose-700/80', icon: '🔴' };
  }
  return null;
};

const PHNOM_PENH_DISTRICTS = [
  'Khan Boeng Keng Kang (BKK)',
  'Khan Daun Penh (Riverside)',
  'Khan Tuol Kork (TK)',
  'Khan Chamkarmon',
  'Khan Sen Sok',
  'Khan Chbar Ampov',
  'Khan Russey Keo',
  'Khan Meanchey',
  'Khan Chroy Changvar',
  'Khan Pur Senchey',
  'Khan Dangkao'
];

const STORE_BRANCHES = [
  { id: 'bkk1', name: 'Aroma BKK1 Flagship', address: '#42, Street 57, BKK1, Phnom Penh', hours: '6:30 AM - 9:00 PM' },
  { id: 'riverside', name: 'Aroma Riverside Café', address: '#118, Preah Sisowath Quay, Daun Penh', hours: '7:00 AM - 10:00 PM' },
  { id: 'tuolkork', name: 'Aroma TK Roastery', address: 'TK Avenue Mall, Street 315, Tuol Kork', hours: '7:00 AM - 8:30 PM' }
];

export const EcommerceCartDrawer = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
  onRequireAuth,
  initialOrderType = 'DELIVERY',
  initialBranch = 'bkk1',
  initialAddress = ''
}) => {
  const { isKhmer } = useLanguage();
  const { customerUser, storeInfo } = useApp();

  const currencyRate = storeInfo?.currencyRate || 4100;

  const [orderType, setOrderType] = useState(initialOrderType); // 'DELIVERY' | 'PICKUP'
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [district, setDistrict] = useState(PHNOM_PENH_DISTRICTS[0]);
  const [streetAddress, setStreetAddress] = useState(initialAddress || '');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [selectedBranch, setSelectedBranch] = useState(initialBranch || STORE_BRANCHES[0].id);

  // Sync fulfillment type whenever passed from parent Tube flow
  useEffect(() => {
    if (initialOrderType) {
      setOrderType(initialOrderType);
    }
  }, [initialOrderType, isOpen]);

  useEffect(() => {
    if (initialBranch) {
      setSelectedBranch(initialBranch);
    }
  }, [initialBranch, isOpen]);

  useEffect(() => {
    if (initialAddress && !streetAddress) {
      setStreetAddress(initialAddress);
    }
  }, [initialAddress, isOpen]);

  // Sync details from authenticated customer account
  useEffect(() => {
    if (customerUser) {
      if (customerUser.name) setCustomerName(customerUser.name);
      if (customerUser.phone) setCustomerPhone(customerUser.phone);
      if (customerUser.address) setStreetAddress(customerUser.address);
      if (customerUser.district) setDistrict(customerUser.district);
    }
  }, [customerUser, isOpen]);

  // Promo Code State
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');

  if (!isOpen) return null;

  const carrier = detectCarrier(customerPhone);

  // Subtotal Calculation
  const subtotal = cartItems.reduce((sum, item) => sum + (item.totalPrice || (item.unitPrice * item.quantity)), 0);

  // Discount Calculation
  let discount = 0;
  if (appliedPromo?.code === 'AROMA20') {
    discount = Math.round(subtotal * 0.20 * 100) / 100;
  }

  // Delivery Fee: $1.00 flat Standard Delivery, or FREE if pickup or subtotal >= 10 or FREESHIP promo
  let deliveryFee = 0;
  if (orderType === 'DELIVERY') {
    if (appliedPromo?.code === 'FREESHIP' || subtotal >= 10) {
      deliveryFee = 0;
    } else {
      deliveryFee = 1.00;
    }
  }

  const grandTotal = Math.max(0, Math.round((subtotal - discount + deliveryFee) * 100) / 100);
  const rielGrandTotal = Math.round(grandTotal * currencyRate).toLocaleString();

  const handleApplyPromo = (e) => {
    e.preventDefault();
    setPromoError('');
    const code = promoCodeInput.trim().toUpperCase();
    if (!code) return;

    if (code === 'AROMA20') {
      setAppliedPromo({ code: 'AROMA20', discountPercent: 20, description: '20% Off Artisan Coffee' });
      setPromoCodeInput('');
    } else if (code === 'FREESHIP') {
      setAppliedPromo({ code: 'FREESHIP', discountPercent: 0, description: 'Free Phnom Penh Delivery' });
      setPromoCodeInput('');
    } else {
      setPromoError(isKhmer ? 'កូដប្រូម៉ូសិនមិនត្រឹមត្រូវ' : 'Invalid promo code (Try AROMA20 or FREESHIP)');
    }
  };

  const handleCheckoutClick = () => {
    // 1. Mandatory Customer Account Verification (Real Email Only) before checkout
    if (!customerUser || !customerUser.email || !customerUser.email.includes('@')) {
      if (onRequireAuth) {
        onRequireAuth();
        return;
      }
    }

    if (!customerName.trim()) {
      alert(isKhmer ? 'សូមបញ្ចូលឈ្មោះរបស់អ្នក' : 'Please enter your name');
      return;
    }
    if (!customerPhone.trim()) {
      alert(isKhmer ? 'សូមបញ្ចូលលេខទូរស័ព្ទរបស់អ្នក' : 'Please enter your phone number');
      return;
    }
    if (orderType === 'DELIVERY' && !streetAddress.trim()) {
      alert(isKhmer ? 'សូមបញ្ចូលអាសយដ្ឋានផ្ទះ/ផ្លូវរបស់អ្នក' : 'Please enter your street & house delivery address');
      return;
    }

    const orderData = {
      orderType,
      deliveryType: orderType === 'DELIVERY' ? 'STANDARD' : null,
      deliveryMethod: orderType === 'DELIVERY' ? (isKhmer ? 'ដឹកជញ្ជូនស្តង់ដារ (២០-៣០ នាទី)' : 'Standard Delivery (20-30 mins)') : null,
      deliveryTimeEstimate: orderType === 'DELIVERY' ? '20-30 mins' : '10-15 mins',
      customerId: customerUser?.id,
      customerEmail: customerUser?.email,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      carrier: carrier?.name || 'Cambodia Mobile',
      deliveryAddress: orderType === 'DELIVERY' ? `${streetAddress.trim()}, ${district}, Phnom Penh` : null,
      deliveryLatitude: null,
      deliveryLongitude: null,
      deliveryNotes: orderType === 'DELIVERY' ? deliveryNotes.trim() : null,
      pickupBranch: orderType === 'PICKUP' ? STORE_BRANCHES.find(b => b.id === selectedBranch) : null,
      cartItems,
      subtotal,
      discount,
      appliedPromo,
      deliveryFee,
      grandTotal,
      rielGrandTotal
    };

    onProceedToCheckout(orderData);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm animate-fade-in font-sans">
      <div 
        className="w-full max-w-lg bg-white border-l border-slate-200 h-full flex flex-col shadow-2xl overflow-hidden text-slate-800 animate-drawer-slide"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-base sm:text-lg text-slate-900">
                {isKhmer ? 'កន្ត្រកកុម្ម៉ង់ទំនិញ' : 'Your Coffee Bag'}
              </h3>
              <p className="text-xs text-slate-500">
                {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} • Artisan Roastery
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {cartItems.length > 0 && onClearCart && (
              <button
                type="button"
                onClick={onClearCart}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 border border-slate-200 hover:border-rose-300 text-slate-600 hover:text-rose-600 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                title={isKhmer ? 'សម្អាតកន្ត្រកទាំងមូល' : 'Clear entire cart'}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isKhmer ? 'សម្អាតកន្ត្រក' : 'Clear'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 text-slate-800 bg-white">
          {cartItems.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-16 h-16 rounded-3xl bg-slate-50 border border-slate-200 flex items-center justify-center mx-auto text-slate-400">
                <ShoppingBag className="w-8 h-8 opacity-60" />
              </div>
              <h4 className="font-bold text-slate-800">
                {isKhmer ? 'កន្ត្រករបស់អ្នកទទេ' : 'Your bag is empty'}
              </h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                {isKhmer ? 'សូមជ្រើសរើសភេសជ្ជៈ ឬនំប៉័ងឆ្ងាញ់ៗពីម៉ឺនុយរបស់យើង' : 'Explore our specialty coffees, fresh roasts, and bakery items to start ordering.'}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition cursor-pointer shadow-sm"
              >
                {isKhmer ? 'មើលម៉ឺនុយឥឡូវនេះ' : 'Browse Menu'}
              </button>
            </div>
          ) : (
            <>
              {/* Order Mode Switcher: Delivery vs Pickup */}
              <div className="p-1 rounded-2xl bg-slate-100 border border-slate-200 grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => setOrderType('DELIVERY')}
                  className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer ${
                    orderType === 'DELIVERY'
                      ? 'bg-white text-slate-900 shadow-sm font-black'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Bike className="w-4 h-4 text-emerald-600" />
                  <span>{isKhmer ? 'ដឹកជញ្ជូនស្តង់ដារ (២០-៣០ នាទី)' : 'Standard Delivery (20-30m)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType('PICKUP')}
                  className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer ${
                    orderType === 'PICKUP'
                      ? 'bg-white text-slate-900 shadow-sm font-black'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Store className="w-4 h-4 text-emerald-600" />
                  <span>{isKhmer ? 'មកយកនៅហាង (១០-១៥ នាទី)' : 'Store Pickup (10-15m)'}</span>
                </button>
              </div>

              {/* Free Delivery Banner */}
              {orderType === 'DELIVERY' && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">🛵</span>
                    <div>
                      <span className="font-bold block">
                        {isKhmer ? 'សេវាដឹកជញ្ជូនស្តង់ដាររាជធានីភ្នំពេញ' : 'Standard Phnom Penh Delivery'}
                      </span>
                      <span className="text-[11px] text-slate-600 block">
                        {subtotal >= 10
                          ? (isKhmer ? '🎉 អបអរសាទរ! អ្នកទទួលបានការដឹកជញ្ជូនឥតគិតថ្លៃ!' : '🎉 You unlocked Free Phnom Penh Delivery!')
                          : (isKhmer 
                              ? `បន្ថែម $${(10 - subtotal).toFixed(2)} ទៀតដើម្បីទទួលបានដឹកឥតគិតថ្លៃ (តម្លៃដើម $1.00)` 
                              : `Add $${(10 - subtotal).toFixed(2)} more for Free Delivery (Standard rate: $1.00)`)}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-xs text-emerald-800 shrink-0">
                    {subtotal >= 10 ? (
                      <span className="text-emerald-700 font-black">FREE</span>
                    ) : (
                      <span>$1.00</span>
                    )}
                  </span>
                </div>
              )}

              {/* Cart Items List */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                  {isKhmer ? 'មុខទំនិញដែលបានជ្រើស' : 'Order Items'}
                </h4>
                <div className="space-y-2.5">
                  {cartItems.map((item, index) => (
                    <div 
                      key={`${item.productId}-${index}`}
                      className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex gap-3 text-xs"
                    >
                      <img
                        src={item.imageUrl || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=200&q=80'}
                        alt={item.name}
                        className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1">
                          <h5 className="font-bold text-slate-900 truncate text-sm">
                            {isKhmer ? item.nameKm : item.name}
                          </h5>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(index)}
                            className="text-slate-400 hover:text-rose-600 transition p-1 cursor-pointer"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Customization Specs summary */}
                        <div className="mt-0.5 space-y-0.5 text-[11px] text-slate-600">
                          {item.size && (
                            <span className="inline-block mr-2 text-emerald-800 font-semibold">
                              • {item.size}
                            </span>
                          )}
                          {item.ice && item.ice !== 'Hot' && (
                            <span className="inline-block mr-2 text-cyan-700 font-medium">
                              • Ice: {item.ice}
                            </span>
                          )}
                          {item.sweetness && (
                            <span className="inline-block mr-2 text-slate-700">
                              • Sweet: {item.sweetness}
                            </span>
                          )}
                          {item.milk && item.milk !== 'Fresh Whole Milk' && (
                            <span className="inline-block mr-2 text-emerald-700 font-medium">
                              • {item.milk}
                            </span>
                          )}
                          {item.addons && item.addons.length > 0 && (
                            <div className="text-[10px] text-emerald-700 font-medium">
                              + {item.addons.map(a => a.name).join(', ')}
                            </div>
                          )}
                          {item.specialNote && (
                            <div className="text-[10px] text-slate-500 italic">
                              "{item.specialNote}"
                            </div>
                          )}
                        </div>

                        {/* Price & Quantity Controls */}
                        <div className="mt-2 flex items-center justify-between">
                          <span className="font-mono font-black text-emerald-700 text-sm">
                            ${(item.totalPrice || (item.unitPrice * item.quantity)).toFixed(2)}
                          </span>

                          <div className="flex items-center bg-white border border-slate-200 rounded-xl p-0.5 shadow-xs">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(index, Math.max(1, item.quantity - 1))}
                              className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center font-mono font-bold text-xs text-slate-900">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                              className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Customer Contact & Delivery Info */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isKhmer ? 'ព័ត៌មានអតិថិជន & ទំនាក់ទំនង' : 'Customer & Contact Details'}</span>
                  </h4>
                  {customerUser && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {customerUser.tier || 'VIP Member'}
                    </span>
                  )}
                </div>

                {!customerUser ? (
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5 text-center shadow-xs">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-600">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-bold text-xs text-slate-800">
                        {isKhmer ? 'សូមចូលគណនីជាមួយ Gmail មុនពេលទិញកាហ្វេ' : 'Sign in with Gmail to order coffee'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {isKhmer ? 'ទទួលបាន ១០០ ពិន្ទុ & ត្រាកាហ្វេឌីជីថល និងតាមដានការដឹកជញ្ជូន Live' : 'Earn 100 points, coffee stamps, and track your coffee rider live'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onRequireAuth}
                      className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-900 font-black text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-xs border border-slate-200"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                      </svg>
                      <span>{isKhmer ? 'ចូលគណនីជាមួយ Google (Gmail)' : 'Sign In with Google (Gmail)'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        {isKhmer ? 'ឈ្មោះអតិថិជន' : 'Customer Name'} *
                      </label>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. Sokha Mean"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-bold text-slate-700">
                          {isKhmer ? 'លេខទូរស័ព្ទ' : 'Phone Number'} *
                        </label>
                        {carrier && (
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${carrier.color}`}>
                            {carrier.icon} {carrier.name}
                          </span>
                        )}
                      </div>
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="e.g. 012 888 999"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-mono"
                      />
                    </div>
                  </div>
                )}

                {orderType === 'DELIVERY' ? (
                  <div className="space-y-2.5 pt-1">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-rose-500" />
                          <span>{isKhmer ? 'ខណ្ឌ / តំបន់នៅភ្នំពេញ' : 'Phnom Penh District (Khan)'} *</span>
                        </label>
                        <span className="text-[10px] text-emerald-700 font-mono font-bold">Standard (20-30m)</span>
                      </div>
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 cursor-pointer"
                      >
                        {PHNOM_PENH_DISTRICTS.map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        {isKhmer ? 'ផ្ទះលេខ & ផ្លូវ' : 'Street & House Number'} *
                      </label>
                      <input
                        type="text"
                        value={streetAddress}
                        onChange={(e) => setStreetAddress(e.target.value)}
                        placeholder="e.g. #24B, Street 302, Sangkat BKK1"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        {isKhmer ? 'ចំណាំសម្រាប់ការដឹកជញ្ជូន' : 'Delivery Instructions'}
                      </label>
                      <input
                        type="text"
                        value={deliveryNotes}
                        onChange={(e) => setDeliveryNotes(e.target.value)}
                        placeholder="e.g. Ring the doorbell or call upon arrival"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 pt-1">
                    <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                      <Store className="w-3 h-3 text-emerald-600" />
                      <span>{isKhmer ? 'ជ្រើសរើសសាខាហាងសម្រាប់មកយក' : 'Select Pickup Branch'} *</span>
                    </label>
                    <div className="space-y-2">
                      {STORE_BRANCHES.map((b) => {
                        const isSelected = selectedBranch === b.id;
                        return (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => setSelectedBranch(b.id)}
                            className={`w-full p-2.5 rounded-xl border text-left transition cursor-pointer flex items-center justify-between ${
                              isSelected
                                ? 'bg-emerald-50 border-2 border-emerald-600 text-emerald-800 shadow-sm'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            <div>
                              <p className="font-bold text-xs text-slate-900">{b.name}</p>
                              <p className="text-[10px] text-slate-500">{b.address}</p>
                              <span className="text-[9px] text-emerald-700 font-mono mt-0.5 block font-bold">Open: {b.hours}</span>
                            </div>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Promo Code Accordion */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isKhmer ? 'កូដបញ្ចុះតម្លៃ' : 'Promo Code'}</span>
                  </span>
                  {appliedPromo && (
                    <span className="text-[10px] text-emerald-800 font-mono font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      ✓ {appliedPromo.code} Applied
                    </span>
                  )}
                </div>

                {appliedPromo ? (
                  <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-800">
                    <span>{appliedPromo.description}</span>
                    <button
                      type="button"
                      onClick={() => setAppliedPromo(null)}
                      className="text-slate-400 hover:text-rose-600 font-bold ml-2 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <input
                      type="text"
                      value={promoCodeInput}
                      onChange={(e) => setPromoCodeInput(e.target.value)}
                      placeholder="Try 'AROMA20' or 'FREESHIP'"
                      className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 font-mono uppercase"
                    />
                    <button
                      type="submit"
                      disabled={!promoCodeInput.trim()}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 disabled:opacity-40 text-slate-700 font-bold text-xs transition cursor-pointer"
                    >
                      {isKhmer ? 'ប្រើ' : 'Apply'}
                    </button>
                  </form>
                )}
                {promoError && (
                  <p className="text-[10px] text-rose-500 font-medium">{promoError}</p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Drawer Sticky Footer with Totals & Checkout Button */}
        {cartItems.length > 0 && (
          <div className="p-4 sm:p-5 bg-white border-t border-slate-200 space-y-3 shrink-0 shadow-lg">
            {/* Bill Summary */}
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center justify-between">
                <span>{isKhmer ? 'សរុបមុខទំនិញ (Subtotal)' : 'Subtotal'}</span>
                <span className="font-mono text-slate-800">${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between text-emerald-700 font-bold">
                  <span>{isKhmer ? 'បញ្ចុះតម្លៃ (Promo Discount)' : 'Discount'} ({appliedPromo?.code})</span>
                  <span className="font-mono">-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span>{isKhmer ? 'ថ្លៃដឹកជញ្ជូន (Delivery Fee)' : 'Delivery Fee'}</span>
                <span className="font-mono text-slate-800">
                  {deliveryFee === 0 ? <span className="text-emerald-700 font-bold">FREE</span> : `$${deliveryFee.toFixed(2)}`}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-sm sm:text-base font-black text-slate-900">
                <span>{isKhmer ? 'ទឹកប្រាក់សរុប (Total)' : 'Total Amount'}</span>
                <div className="text-right">
                  <span className="font-mono text-emerald-700 text-lg">${grandTotal.toFixed(2)}</span>
                  <span className="text-[11px] text-slate-500 block font-normal">≈ {rielGrandTotal} ៛</span>
                </div>
              </div>
            </div>

            {/* Customer Account Requirement Pill */}
            {!customerUser ? (
              <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between text-xs text-blue-800">
                <div className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-blue-600" />
                  <span>{isKhmer ? 'តម្រូវឱ្យចូល Gmail ដើម្បីកុម្ម៉ង់' : 'Gmail login required to order coffee'}</span>
                </div>
                <button
                  type="button"
                  onClick={onRequireAuth}
                  className="font-bold underline text-blue-700 hover:text-blue-900 cursor-pointer"
                >
                  {isKhmer ? 'ចូលគណនី Gmail' : 'Sign in with Gmail'}
                </button>
              </div>
            ) : (
              <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-800">
                <span className="truncate">👤 {customerUser.name} ({customerUser.tier || 'Member'})</span>
                <span className="font-mono font-bold text-emerald-700 shrink-0 ml-1">{customerUser.points || 0} pts</span>
              </div>
            )}

            {/* Checkout Action Button */}
            <button
              type="button"
              onClick={handleCheckoutClick}
              className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-black text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-emerald-600/30 btn-shimmer"
            >
              <span>{isKhmer ? 'បន្តទៅទូទាត់ប្រាក់' : 'Proceed to Checkout'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isKhmer ? 'ការទូទាត់សុវត្ថិភាពតាម Bakong KHQR & សាច់ប្រាក់' : 'Secure Checkout via Bakong KHQR & Cash on Delivery'}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

