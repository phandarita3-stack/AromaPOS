import React, { useState, useMemo, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useApp } from '../../context/AppContext';
import { 
  Coffee, 
  ShoppingBag, 
  Bike, 
  Store, 
  Search, 
  Sparkles, 
  Clock, 
  MapPin, 
  Phone, 
  CheckCircle2, 
  ArrowRight, 
  Star, 
  Flame, 
  Snowflake, 
  Layers, 
  Lock, 
  Globe, 
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  Filter,
  Tag,
  Menu,
  X,
  User,
  LocateFixed,
  Navigation,
  Compass,
  Radio,
  ChevronDown,
  LayoutDashboard,
  Send,
  Mail,
  Heart,
  ArrowUp,
  FileText,
  Download
} from 'lucide-react';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { ThemeSwitcher } from '../common/ThemeSwitcher';
import { EcommerceCustomizationModal } from './EcommerceCustomizationModal';
import { EcommerceCartDrawer } from './EcommerceCartDrawer';
import { EcommerceCheckoutModal } from './EcommerceCheckoutModal';
import { CustomerOrderTracker } from './CustomerOrderTracker';
import { CustomerAuthModal, GoogleLogoSvg, GmailLogoSvg } from './CustomerAuthModal';
import { CustomerAccountModal } from './CustomerAccountModal';
import { LiveDeliveryMapModal } from './LiveDeliveryMapModal';
import { CustomerInvoiceModal } from './CustomerInvoiceModal';
import { getLiveDeviceLocation } from '../../services/routingService';

export const TUBE_STORE_BRANCHES = [
  { 
    id: 'bkk1', 
    name: 'Aroma / Tube BKK1 Flagship', 
    nameKm: 'សាខា បឹងកេងកង ១ (ផ្លូវ ៥៧)', 
    address: 'Street 57, Sangkat Boeng Keng Kang 1, Phnom Penh', 
    hours: '6:30 AM - 9:00 PM',
    distance: '0.8 km',
    readyTime: '~10 mins'
  },
  { 
    id: 'tuolkork', 
    name: 'Aroma / Tube Toul Kork TK Avenue', 
    nameKm: 'សាខា ទួលគោក (TK Avenue)', 
    address: 'TK Avenue Mall, Street 315, Tuol Kork, Phnom Penh', 
    hours: '7:00 AM - 8:30 PM',
    distance: '3.2 km',
    readyTime: '~12 mins'
  },
  { 
    id: 'riverside', 
    name: 'Aroma / Tube Riverside Heritage', 
    nameKm: 'សាខា មាត់ទន្លេ (ដូនពេញ)', 
    address: '#118, Preah Sisowath Quay, Daun Penh, Phnom Penh', 
    hours: '7:00 AM - 10:00 PM',
    distance: '2.1 km',
    readyTime: '~10 mins'
  },
  { 
    id: 'edengarden', 
    name: 'Aroma / Tube Eden Garden Mall', 
    nameKm: 'សាខា អ៊ីដិនហ្គាដិន (បឹងកក់)', 
    address: 'Phnom Penh City Center, Srah Chak, Daun Penh', 
    hours: '7:30 AM - 9:30 PM',
    distance: '2.8 km',
    readyTime: '~15 mins'
  }
];

export const PHNOM_PENH_QUICK_DISTRICTS = [
  'Boeng Keng Kang',
  'Daun Penh',
  'Tuol Kouk',
  'Chamkar Mon',
  'Sen Sok',
  'Chbar Ampov',
  'Mean Chey',
  'Chroy Changvar'
];

export const PublicEcommerceHome = ({ onSwitchToPos }) => {
  const { isKhmer } = useLanguage();
  const { 
    products = [], 
    orders = [], 
    placeOnlineOrder, 
    customerUser, 
    storeInfo, 
    categories = [],
    showToast,
    footerSlides: appFooterSlides = [],
    footerConfig: appFooterConfig = {}
  } = useApp();

  const currencyRate = storeInfo?.currencyRate || 4100;
  const storeName = storeInfo?.name || 'Aroma Coffee';
  const storeNameKm = storeInfo?.nameKhmer || 'អាហ្រូម៉ា កាហ្វេ';
  const storeTagline = storeInfo?.tagline || 'Artisan Roastery & Café';
  const storeAddress = storeInfo?.address || 'Street 57, Sangkat Boeng Keng Kang 1, Phnom Penh';
  const storePhone = storeInfo?.phone || '+855 23 999 881';

  // Navigation & Search State
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Dynamic Categories from AppContext and Products
  const dynamicCategories = useMemo(() => {
    const allCat = { id: 'ALL', name: 'All Menu', nameKm: 'មុខទំនិញទាំងអស់', icon: Coffee };
    const catMap = new Map();

    (categories || []).forEach((c) => {
      if (!c) return;
      const name = c.name || c.id;
      const nameKm = c.nameKm || c.nameKhmer || name;
      catMap.set(name, { id: name, name, nameKm });
    });

    (products || []).forEach((p) => {
      if (p.category && !catMap.has(p.category)) {
        catMap.set(p.category, {
          id: p.category,
          name: p.category,
          nameKm: p.categoryKm || p.categoryKhmer || p.category
        });
      }
    });

    const getIcon = (name) => {
      const lower = (name || '').toLowerCase();
      if (lower.includes('iced') || lower.includes('cold')) return Snowflake;
      if (lower.includes('hot')) return Flame;
      if (lower.includes('bakery') || lower.includes('pastr') || lower.includes('bread') || lower.includes('cake')) return ShoppingBag;
      if (lower.includes('bean')) return Layers;
      if (lower.includes('merch') || lower.includes('gear')) return Store;
      if (lower.includes('sign') || lower.includes('spec') || lower.includes('tube')) return Sparkles;
      return Coffee;
    };

    const list = Array.from(catMap.values()).map((c) => ({
      ...c,
      icon: getIcon(c.name)
    }));

    return [allCat, ...list];
  }, [categories, products]);

  // Dynamic Bestseller of the month calculated from real order volumes
  const bestSellerProduct = useMemo(() => {
    if (!products || products.length === 0) return null;
    const salesCount = {};
    (orders || []).forEach((o) => {
      if (o.status === 'REFUNDED') return;
      (o.items || []).forEach((i) => {
        const pId = i.productId;
        if (pId) salesCount[pId] = (salesCount[pId] || 0) + (i.quantity || 1);
      });
    });

    let top = products[0];
    let maxSold = -1;
    products.forEach((p) => {
      const count = salesCount[p.id] || 0;
      if (count > maxSold) {
        maxSold = count;
        top = p;
      }
    });
    return top;
  }, [products, orders]);

  // Tube Coffee Fulfillment State (Delivery vs Store Pickup)
  const [fulfillmentMode, setFulfillmentMode] = useState('DELIVERY'); // 'DELIVERY' | 'PICKUP'
  const [selectedBranchId, setSelectedBranchId] = useState('bkk1');
  const [currentDeliveryAddress, setCurrentDeliveryAddress] = useState(
    customerUser?.address || '#45, Street 288, Sangkat Boeng Keng Kang 1, Phnom Penh'
  );
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [addressInputText, setAddressInputText] = useState('');
  const [selectedDistrictFilter, setSelectedDistrictFilter] = useState('Boeng Keng Kang');
  const [isLocatingGps, setIsLocatingGps] = useState(false);

  // Sync address if customerUser changes
  useEffect(() => {
    if (customerUser?.address) {
      setCurrentDeliveryAddress(`${customerUser.address}${customerUser.district ? `, Sangkat ${customerUser.district}` : ''}, Phnom Penh`);
    }
  }, [customerUser]);

  const activeBranch = useMemo(() => {
    return TUBE_STORE_BRANCHES.find((b) => b.id === selectedBranchId) || TUBE_STORE_BRANCHES[0];
  }, [selectedBranchId]);

  const handleUseLiveGps = async () => {
    setIsLocatingGps(true);
    const loc = await getLiveDeviceLocation();
    setIsLocatingGps(false);
    if (loc.success && loc.isRealGps) {
      setCurrentDeliveryAddress(`GPS Pinpoint (Lat: ${loc.lat.toFixed(4)}, Lon: ${loc.lon.toFixed(4)}), Sangkat Boeng Keng Kang 1, Phnom Penh`);
      setIsAddressModalOpen(false);
    } else {
      setCurrentDeliveryAddress('#45, Street 288, Sangkat Boeng Keng Kang 1, Phnom Penh');
      setIsAddressModalOpen(false);
    }
  };

  // E-Commerce Modals & Cart State
  const [selectedProductForModal, setSelectedProductForModal] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [pendingCheckoutOrderData, setPendingCheckoutOrderData] = useState(null);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [latestPlacedOrder, setLatestPlacedOrder] = useState(null);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);

  // Customer Authentication & Account Modals State
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalPrompt, setAuthModalPrompt] = useState('');
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isLiveDeliveryMapOpen, setIsLiveDeliveryMapOpen] = useState(false);
  const [activeDeliveryOrderForMap, setActiveDeliveryOrderForMap] = useState(null);

  // Cart Management
  const handleAddToCart = (customizedItem) => {
    setCartItems((prev) => [customizedItem, ...prev]);
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (index, newQty) => {
    setCartItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const total = Math.round(item.unitPrice * newQty * 100) / 100;
        return { ...item, quantity: newQty, totalPrice: total };
      })
    );
  };

  const handleRemoveCartItem = (index) => {
    setCartItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // Checkout Pipeline (Strict: Real Email User Only)
  const handleProceedToCheckout = (orderData) => {
    if (!customerUser || !customerUser.email || !customerUser.email.includes('@')) {
      setAuthModalPrompt(
        isKhmer 
          ? 'សូមចុះឈ្មោះ ឬចូលគណនីជាមួយ Real Email ពិតប្រាកដមុនពេលទូទាត់ប្រាក់' 
          : 'Please sign in or register with your real email to proceed to checkout'
      );
      setIsAuthModalOpen(true);
      return;
    }
    setPendingCheckoutOrderData({
      ...orderData,
      customerEmail: customerUser.email,
      customerId: customerUser.id,
      customerName: customerUser.name || orderData.customerName,
      customerPhone: customerUser.phone || orderData.customerPhone
    });
    setIsCartOpen(false);
    setIsCheckoutModalOpen(true);
  };

  const handleOrderPlacedSuccess = (newOrder) => {
    try {
      if (placeOnlineOrder) {
        placeOnlineOrder(newOrder);
      }
    } catch (e) {
      console.error('Error placing online order:', e);
    }
    setLatestPlacedOrder(newOrder);
    setIsInvoiceModalOpen(true);
    setCartItems([]);
    setPendingCheckoutOrderData(null);
    setIsCartOpen(false);
  };

  // Filter Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat =
        selectedCategory === 'ALL' ||
        p.category === selectedCategory ||
        p.categoryId === selectedCategory;
      
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        (p.name || '').toLowerCase().includes(q) ||
        (p.nameKm || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q);

      return matchCat && matchQuery;
    });
  }, [products, selectedCategory, searchQuery]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + (item.totalPrice || item.unitPrice * item.quantity), 0);

  // ── Footer Dynamic Slideshow State & Effects ──
  const [footerSlideIndex, setFooterSlideIndex] = useState(0);
  const [isFooterSlideHovered, setIsFooterSlideHovered] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribedNewsletter, setIsSubscribedNewsletter] = useState(false);

  const footerSlides = useMemo(() => {
    if (!Array.isArray(appFooterSlides)) return [];
    return appFooterSlides
      .filter((s) => s && !['slide-roastery', 'slide-barista', 'slide-bakery', 'slide-delivery', 'slide-loyalty'].includes(s.id))
      .map((s) => ({
        ...s,
        tag: isKhmer ? (s.tagKm || s.tag) : (s.tag || 'SPECIALTY COFFEE'),
        title: isKhmer ? (s.titleKm || s.title) : (s.title || 'Specialty Coffee Showcase'),
        description: isKhmer ? (s.descriptionKm || s.description) : (s.description || ''),
        badge: isKhmer ? (s.badgeKm || s.badge) : (s.badge || 'Featured'),
        actionText: isKhmer ? (s.actionTextKm || s.actionText) : (s.actionText || 'Explore Menu'),
        actionHref: s.actionType === 'MENU' ? '#menu' : (s.actionHref || (s.actionType === 'CUSTOM' ? s.customHref : null)),
        onAction: s.actionType === 'TRACKER'
          ? () => setIsTrackerOpen(true)
          : (s.actionType === 'AUTH'
              ? () => {
                  setAuthModalPrompt(isKhmer ? 'ចូលគណនីជាមួយ Gmail ដើម្បីទទួលបាន ១០០ ពិន្ទុ & ត្រាកាហ្វេ!' : 'Sign in with your Gmail to earn 100 welcome points & rewards!');
                  setIsAuthModalOpen(true);
                }
              : (s.onAction || undefined))
      }));
  }, [appFooterSlides, isKhmer]);

  // Slideshow Timer: Auto advance every 4.5 seconds only when dynamic slides exist
  useEffect(() => {
    if (isFooterSlideHovered || !footerSlides || footerSlides.length <= 1) return;
    const interval = setInterval(() => {
      setFooterSlideIndex((prev) => (prev + 1) % footerSlides.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isFooterSlideHovered, footerSlides]);

  const handleNextFooterSlide = () => {
    if (!footerSlides || footerSlides.length === 0) return;
    setFooterSlideIndex((prev) => (prev + 1) % footerSlides.length);
  };

  const handlePrevFooterSlide = () => {
    if (!footerSlides || footerSlides.length === 0) return;
    setFooterSlideIndex((prev) => (prev - 1 + footerSlides.length) % footerSlides.length);
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) return;
    setIsSubscribedNewsletter(true);
    if (showToast) {
      showToast(
        isKhmer 
          ? '🎉 អរគុណសម្រាប់ការចុះឈ្មោះ! លោកអ្នកទទួលបាន 50 ពិន្ទុបន្ថែមនៅក្នុង Aroma Club ☕' 
          : '🎉 Welcome to Aroma Coffee Club! 50 bonus reward points added to your account ☕',
        'success'
      );
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 font-sans selection:bg-amber-400 selection:text-stone-950 transition-colors duration-300">
      {/* ─────────────────────────────────────────────────────────────
          1. TOP ANNOUNCEMENT & DELIVERY BANNER (CLEAN & MODERN)
      ────────────────────────────────────────────────────────────── */}
      <div className="bg-amber-500/10 dark:bg-stone-950/95 border-b border-amber-500/20 dark:border-stone-850/80 py-2 px-3 sm:px-8 text-xs font-medium text-stone-700 dark:text-stone-400 select-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-stone-800 dark:text-stone-300 font-medium text-[11px] sm:text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
            <span className="truncate">
              {isKhmer 
                ? `🛵 ដឹកជញ្ជូនរហ័សទូទាំងភ្នំពេញ (២០-៣០ នាទី) • ដឹកឥតគិតថ្លៃសម្រាប់ការកុម្ម៉ង់ចាប់ពី $១០+` 
                : `🛵 Fast 20-30m City Delivery • Free Delivery on orders $10.00+`}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-4 text-stone-500 dark:text-stone-400 font-mono text-[11px] shrink-0">
            <span>Rate: <strong className="text-stone-800 dark:text-stone-300 font-semibold">$1 = {currencyRate} ៛</strong></span>
            <span>•</span>
            <span>Hotline: <a href="tel:+85523999881" className="text-amber-600 dark:text-amber-400 hover:underline font-bold">023 999 881</a></span>
            <span>•</span>
            <span className="text-stone-500 dark:text-stone-400 font-sans">📍 BKK1 Roastery HQ</span>
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. STICKY PUBLIC NAVBAR (CLEAN, MODERN, STANDARD)
      ────────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-stone-950/85 backdrop-blur-xl border-b border-stone-200/80 dark:border-stone-850/80 shadow-xs dark:shadow-black/15 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-18 sm:h-20 flex items-center justify-between gap-4">
          {/* Brand Logo & Title */}
          <a href="#" className="flex items-center gap-3 group cursor-pointer text-left">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-amber-500 flex items-center justify-center text-stone-950 shadow-md group-hover:scale-105 transition shrink-0">
              <Coffee className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="font-black text-lg sm:text-xl tracking-tight leading-none text-stone-900 dark:text-white flex items-center gap-1">
                <span>{storeName}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              </h1>
              <p className="text-[10px] text-amber-700 dark:text-stone-400 font-bold tracking-widest uppercase mt-0.5">
                {isKhmer ? 'រោងកាហ្វេ & ហាងកាហ្វេពិសេស' : 'Artisan Roastery & Café'}
              </p>
            </div>
          </a>

          {/* Desktop Center Navigation Capsule */}
          <nav className="hidden lg:flex items-center gap-1 p-1 rounded-2xl bg-stone-100/90 dark:bg-stone-900/60 border border-stone-200/80 dark:border-stone-800/60 backdrop-blur-md">
            <a 
              href="#menu" 
              className="px-3.5 py-1.5 rounded-xl font-bold text-xs text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white hover:bg-white dark:hover:bg-stone-800/80 transition-all cursor-pointer shadow-xs"
            >
              {isKhmer ? 'ម៉ឺនុយកាហ្វេ' : 'Menu'}
            </a>
            <a 
              href="#promos" 
              className="px-3.5 py-1.5 rounded-xl font-bold text-xs text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white hover:bg-white dark:hover:bg-stone-800/80 transition-all cursor-pointer shadow-xs"
            >
              {isKhmer ? 'ប្រូម៉ូសិន' : 'Offers'}
            </a>
            <button
              type="button"
              onClick={() => setIsTrackerOpen(true)}
              className="px-3.5 py-1.5 rounded-xl font-bold text-xs text-stone-300 hover:text-white hover:bg-stone-800/80 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              <span>{isKhmer ? 'តាមដានការកុម្ម៉ង់' : 'Track Order'}</span>
            </button>
            <a 
              href="#roastery" 
              className="px-3.5 py-1.5 rounded-xl font-bold text-xs text-stone-300 hover:text-white hover:bg-stone-800/80 transition-all cursor-pointer"
            >
              {isKhmer ? 'រោងកាហ្វេ' : 'Roastery'}
            </a>
            <a 
              href="#locations" 
              className="px-3.5 py-1.5 rounded-xl font-bold text-xs text-stone-300 hover:text-white hover:bg-stone-800/80 transition-all cursor-pointer"
            >
              {isKhmer ? 'សាខាហាង' : 'Locations'}
            </a>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Direct Link to Store Dashboard */}
            <a
              href="/dashboard"
              className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold text-xs transition cursor-pointer shadow-sm hover:scale-[1.02]"
              title="Open Live Management Dashboard & POS"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">{isKhmer ? 'ផ្ទាំងគ្រប់គ្រង' : 'Dashboard'}</span>
            </a>

            {/* Direct Link to Mobile App UI UX Design (3 Screens) */}
            <a
              href="/app"
              className="hidden sm:inline-flex items-center gap-1.5 py-1.5 px-3 rounded-2xl bg-[#C67C4E]/15 hover:bg-[#C67C4E]/25 border border-[#C67C4E]/40 text-[#C67C4E] font-bold text-xs transition cursor-pointer shadow-sm hover:scale-[1.02]"
              title="View 3-Screen Coffee Shop App UI UX Design"
            >
              <Coffee className="w-3.5 h-3.5" />
              <span>App UI Design</span>
            </a>

            {/* Theme Switcher (White / Black Layout Option) */}
            <ThemeSwitcher size="sm" variant="pill" />

            {/* Language Switcher */}
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>

            {/* Customer Account Profile / Google & Real Email Sign In Pill */}
            {customerUser ? (
              <button
                type="button"
                onClick={() => setIsAccountModalOpen(true)}
                className="py-1.5 px-3 rounded-2xl bg-stone-900/90 hover:bg-stone-850 border border-amber-600/40 text-stone-200 font-bold text-xs flex items-center gap-2 transition cursor-pointer shadow-sm hover:border-amber-500 group"
                title="My Account & Purchase History"
              >
                <div className="relative shrink-0">
                  {customerUser.avatar && !customerUser.avatar.includes('images.unsplash.com') ? (
                    <img
                      src={customerUser.avatar}
                      alt={customerUser.name}
                      className="w-5 h-5 rounded-full object-cover border border-amber-400"
                    />
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-amber-500 text-stone-950 font-black text-[10px] flex items-center justify-center">
                      {(customerUser.name || 'U').charAt(0).toUpperCase()}
                    </div>
                  )}
                  {(customerUser.isGoogleAccount || (customerUser.email && customerUser.email.toLowerCase().includes('@gmail.com'))) && (
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-white dark:bg-stone-900 flex items-center justify-center p-[0.5px] shadow">
                      <GoogleLogoSvg className="w-full h-full" />
                    </div>
                  )}
                </div>
                <span className="hidden md:inline truncate max-w-[90px]">{customerUser.name}</span>
                <span className="text-[10px] font-mono text-amber-400 font-black">⭐ {customerUser.points || 0}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthModalPrompt(isKhmer ? 'ចូលគណនីជាមួយ Google / Gmail ដើម្បីទទួលបាន ១០០ ពិន្ទុ & ត្រាកាហ្វេ!' : 'Sign in with Google / Gmail to earn 100 points & rewards!');
                  setIsAuthModalOpen(true);
                }}
                className="group relative overflow-hidden py-1.5 px-3 sm:px-3.5 rounded-2xl bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-850 text-stone-900 dark:text-stone-100 border border-stone-200 dark:border-stone-800 hover:border-blue-500/50 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-95"
                title="Google & Gmail Fast Sign-In / Register"
              >
                {/* Subtle shine sweep on hover */}
                <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-blue-500/10 to-transparent" />
                <div className="flex items-center -space-x-1 shrink-0">
                  <GoogleLogoSvg className="w-4 h-4 shrink-0 group-hover:scale-110 transition-transform" />
                  <GmailLogoSvg className="w-3.5 h-3.5 shrink-0 group-hover:scale-110 transition-transform" />
                </div>
                <span className="hidden sm:inline font-sans font-bold">
                  {isKhmer ? 'Google / ចូល' : 'Google Sign In'}
                </span>
                <span className="sm:hidden font-sans font-bold">Google</span>
                <span className="text-[10px] font-mono font-black text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.2 rounded-full border border-amber-500/25">
                  +100
                </span>
              </button>
            )}

            {/* Cart Bag Pill Button with dynamic price & badge */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative py-2 px-3.5 sm:px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black text-xs flex items-center gap-2 transition cursor-pointer shadow-lg shadow-amber-950/30 active:scale-95"
              title="Open Shopping Bag"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline font-bold">
                {totalCartCount > 0 ? `$${subtotal.toFixed(2)}` : (isKhmer ? 'កន្ត្រក' : 'Bag')}
              </span>
              {totalCartCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-stone-950 text-amber-400 font-black text-[11px] flex items-center justify-center -mr-1 shadow">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
              className="lg:hidden p-2 rounded-2xl bg-stone-900 border border-stone-800 text-stone-300 hover:text-white transition cursor-pointer"
            >
              {isMobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* ─────────────────────────────────────────────────────────────
          2.5. PERSISTENT INVOICE & ORDER BANNER (AFTER PAYMENT)
      ────────────────────────────────────────────────────────────── */}
      {latestPlacedOrder && (
        <div className="sticky top-18 sm:top-20 z-35 bg-gradient-to-r from-emerald-950/95 via-stone-900/95 to-emerald-950/95 border-b border-emerald-500/40 px-4 sm:px-8 py-2.5 backdrop-blur-xl flex items-center justify-between text-xs animate-fade-in shadow-xl select-none">
          <div className="flex items-center gap-2.5 text-emerald-300 font-bold truncate">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate">
              {isKhmer 
                ? `ការកុម្ម៉ង់ #${latestPlacedOrder.orderNumber || latestPlacedOrder.id} ទទួលបានជោគជ័យ! ($${Number(latestPlacedOrder.total || latestPlacedOrder.grandTotal || 0).toFixed(2)})` 
                : `Order #${latestPlacedOrder.orderNumber || latestPlacedOrder.id} placed successfully! ($${Number(latestPlacedOrder.total || latestPlacedOrder.grandTotal || 0).toFixed(2)})`}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsInvoiceModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black text-xs flex items-center gap-1.5 transition cursor-pointer shadow-md active:scale-95"
            >
              <FileText className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{isKhmer ? '📄 មើល & ទាញយកវិក្កយបត្រ' : '📄 View & Download Invoice'}</span>
            </button>

            <button
              type="button"
              onClick={() => setLatestPlacedOrder(null)}
              className="text-stone-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition cursor-pointer"
              title={isKhmer ? 'បិទ' : 'Dismiss'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Drawer Menu (Clean & Modern Glass Dropdown) */}
      {isMobileNavOpen && (
        <div className="lg:hidden bg-stone-950/95 backdrop-blur-xl border-b border-stone-800/80 p-5 space-y-4 font-bold text-xs text-stone-300 shadow-2xl animate-fade-in">
          <div className="grid grid-cols-2 gap-2 text-stone-300">
            <a 
              href="#menu" 
              onClick={() => setIsMobileNavOpen(false)} 
              className="p-3 rounded-xl bg-stone-900/80 border border-stone-800/80 hover:text-amber-400 hover:border-amber-500/40 transition flex items-center gap-2"
            >
              <Coffee className="w-4 h-4 text-amber-400" />
              <span>{isKhmer ? 'ម៉ឺនុយកាហ្វេ' : 'Explore Menu'}</span>
            </a>
            <a 
              href="#promos" 
              onClick={() => setIsMobileNavOpen(false)} 
              className="p-3 rounded-xl bg-stone-900/80 border border-stone-800/80 hover:text-amber-400 hover:border-amber-500/40 transition flex items-center gap-2"
            >
              <Tag className="w-4 h-4 text-amber-400" />
              <span>{isKhmer ? 'ប្រូម៉ូសិន' : 'Offers'}</span>
            </a>
            <a 
              href="#roastery" 
              onClick={() => setIsMobileNavOpen(false)} 
              className="p-3 rounded-xl bg-stone-900/80 border border-stone-800/80 hover:text-amber-400 hover:border-amber-500/40 transition flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{isKhmer ? 'រោងកាហ្វេ' : 'Our Roastery'}</span>
            </a>
            <a 
              href="#locations" 
              onClick={() => setIsMobileNavOpen(false)} 
              className="p-3 rounded-xl bg-stone-900/80 border border-stone-800/80 hover:text-amber-400 hover:border-amber-500/40 transition flex items-center gap-2"
            >
              <Store className="w-4 h-4 text-amber-400" />
              <span>{isKhmer ? 'សាខាហាង' : 'Locations'}</span>
            </a>
          </div>

          {/* Mobile User Sign In / Profile Fast Action */}
          {!customerUser ? (
            <button
              type="button"
              onClick={() => {
                setIsMobileNavOpen(false);
                setAuthModalPrompt(isKhmer ? 'ចូលគណនីជាមួយ Google / Gmail ដើម្បីទទួលបាន ១០០ ពិន្ទុ & ត្រាកាហ្វេ!' : 'Sign in with Google / Gmail to earn 100 points & rewards!');
                setIsAuthModalOpen(true);
              }}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-stone-900 via-stone-850 to-stone-900 border border-stone-800 hover:border-blue-500/50 text-white flex items-center justify-between font-bold text-xs shadow-md transition cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex items-center -space-x-1">
                  <GoogleLogoSvg className="w-4 h-4" />
                  <GmailLogoSvg className="w-3.5 h-3.5" />
                </div>
                <span>{isKhmer ? 'ចូលជាមួយ Google / Gmail' : 'Sign In with Google / Gmail'}</span>
              </div>
              <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded-full border border-amber-500/30">
                +100 Pts
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setIsMobileNavOpen(false);
                setIsAccountModalOpen(true);
              }}
              className="w-full py-3 px-4 rounded-2xl bg-stone-900 border border-amber-500/30 text-white flex items-center justify-between font-bold text-xs shadow-md transition cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-full bg-amber-500 text-stone-950 font-black text-xs flex items-center justify-center">
                  {(customerUser.name || 'U').charAt(0).toUpperCase()}
                </div>
                <div className="text-left">
                  <p className="font-bold text-white leading-tight">{customerUser.name}</p>
                  <p className="text-[10px] text-stone-400 font-mono">{customerUser.email || customerUser.phone}</p>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded-full border border-amber-500/30">
                ⭐ {customerUser.points || 0} Pts
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setIsMobileNavOpen(false);
              setIsTrackerOpen(true);
            }}
            className="w-full text-left py-3 px-4 rounded-2xl bg-stone-900 border border-stone-800 hover:border-amber-500/40 text-stone-200 hover:text-amber-400 flex items-center justify-between transition cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>{isKhmer ? 'តាមដានការកុម្ម៉ង់ផ្ទាល់' : 'Live Order Tracking'}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-stone-500" />
          </button>

          <div className="pt-3 border-t border-stone-800/80 flex items-center justify-between">
            <span className="text-stone-400">{isKhmer ? 'រចនាបទ:' : 'Theme:'}</span>
            <ThemeSwitcher size="sm" variant="pill" />
          </div>

          <div className="pt-3 border-t border-stone-800/80 flex items-center justify-between">
            <span className="text-stone-400">{isKhmer ? 'ប្តូរភាសា:' : 'Language:'}</span>
            <LanguageSwitcher />
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          3. HERO SECTION: ARTISAN COFFEE ROASTERS
      ────────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden py-12 sm:py-20 px-4 sm:px-8 bg-gradient-to-b from-amber-50/60 via-white to-amber-50/30 dark:from-stone-950 dark:via-stone-900 dark:to-stone-950 border-b border-amber-100/80 dark:border-stone-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text & Call to Actions */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-400 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isKhmer ? 'កាហ្វេរសជាតិពិសេសកម្រិតខ្ពស់នៅភ្នំពេញ' : 'Specialty Coffee Roastery in Phnom Penh'}</span>
            </div>

            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-stone-900 dark:text-white tracking-tight leading-tight">
              {isKhmer ? (
                <>
                  កាហ្វេលីងថ្មីៗ <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700">
                    ដឹកជញ្ជូនដល់ផ្ទះអ្នក
                  </span>
                </>
              ) : (
                <>
                  Freshly Roasted Coffee, <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700">
                    Delivered to Your Door.
                  </span>
                </>
              )}
            </h2>

            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-400 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              {isKhmer 
                ? 'រសជាតិកាហ្វេពិតៗ ចម្រាញ់ចេញពីគ្រាប់កាហ្វេ Ethiopia Guji និង Mondulkiri លីងផ្ទាល់ក្នុងបរិមាណតិចៗ ដើម្បីរក្សាគុណភាពខ្ពស់បំផុត និងដឹកជញ្ជូនរហ័សទូទាំងភ្នំពេញ។' 
                : 'Single-origin beans ethically sourced from Ethiopian highlands and Mondulkiri, batch-roasted daily in Phnom Penh and handcrafted by artisan baristas.'}
            </p>

            {/* Quick Action CTAs */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <a
                href="#menu"
                className="py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-stone-950 font-black text-sm flex items-center gap-2 transition shadow-lg shadow-amber-950/20 active:scale-95"
              >
                <Bike className="w-4 h-4" />
                <span>{isKhmer ? 'កុម្ម៉ង់ដឹកជញ្ជូនឥឡូវនេះ' : 'Order Delivery'}</span>
              </a>

              <a
                href="#menu"
                className="py-3.5 px-6 rounded-2xl bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-850 border border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200 font-bold text-sm flex items-center gap-2 transition shadow-xs"
              >
                <Store className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>{isKhmer ? 'មកយកនៅហាង' : 'Store Pickup'}</span>
              </a>
            </div>

            {/* Feature Pills */}
            <div className="pt-6 grid grid-cols-3 gap-3 border-t border-amber-200/60 dark:border-stone-850/80 text-left">
              <div>
                <p className="font-mono font-black text-lg sm:text-xl text-amber-600 dark:text-amber-400">30 Min</p>
                <p className="text-[11px] text-stone-600 dark:text-stone-400 font-medium">Fast City Delivery</p>
              </div>
              <div>
                <p className="font-mono font-black text-lg sm:text-xl text-emerald-600 dark:text-emerald-400">KHQR</p>
                <p className="text-[11px] text-stone-600 dark:text-stone-400 font-medium">Bakong / ABA Pay</p>
              </div>
              <div>
                <p className="font-mono font-black text-lg sm:text-xl text-cyan-600 dark:text-cyan-400">100%</p>
                <p className="text-[11px] text-stone-600 dark:text-stone-400 font-medium">Arabica Specialty</p>
              </div>
            </div>
          </div>

          {/* Right Visual Card Showcase: 100% Dynamic Real Bestseller */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md rounded-3xl overflow-hidden border border-stone-800 shadow-2xl bg-stone-900 group">
              <img
                src={bestSellerProduct?.imageUrl || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80'}
                alt={bestSellerProduct?.name || 'Artisan Specialty Coffee'}
                className="w-full h-80 sm:h-96 object-cover group-hover:scale-105 transition duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />
              
              {/* Floating Badge */}
              <div className="absolute top-4 left-4 p-2 rounded-xl bg-stone-950/85 backdrop-blur-md border border-stone-700 text-xs font-bold text-amber-300 flex items-center gap-1.5 shadow-lg">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>4.9 / 5.0 ({orders.length > 0 ? `${orders.length * 3}+ orders` : '520+ Reviews'})</span>
              </div>

              {/* Bottom Card Content */}
              <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-stone-950/90 backdrop-blur-md border border-stone-800 flex items-center justify-between">
                <div className="overflow-hidden pr-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">
                    {isKhmer ? 'មុខទំនិញលក់ដាច់បំផុតប្រចាំខែ' : 'Bestseller of the Month'}
                  </span>
                  <h4 className="font-black text-sm text-white truncate">
                    {isKhmer ? (bestSellerProduct?.nameKm || bestSellerProduct?.name) : (bestSellerProduct?.name || 'Artisan Pour Over')}
                  </h4>
                  <p className="text-[11px] text-stone-400 font-mono truncate">
                    {bestSellerProduct?.category || 'Specialty Coffee'}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono font-black text-base text-amber-400">
                    ${(bestSellerProduct?.price || 4.75).toFixed(2)}
                  </span>
                  <span className="text-[10px] text-stone-500 block font-normal">
                    ≈ {Math.round((bestSellerProduct?.price || 4.75) * currencyRate).toLocaleString()} ៛
                  </span>
                  {bestSellerProduct && (
                    <button
                      type="button"
                      onClick={() => setSelectedProductForModal(bestSellerProduct)}
                      className="mt-1 px-3 py-1 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs transition cursor-pointer shadow-md"
                    >
                      {isKhmer ? 'កុម្ម៉ង់ឥឡូវ' : 'Order Now'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          4. PROMOTIONS CAROUSEL
      ────────────────────────────────────────────────────────────── */}
      <section id="promos" className="py-8 px-4 sm:px-8 border-y border-stone-850 bg-stone-950/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Promo 1 */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/40 to-stone-900 border border-amber-800/40 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
                <Tag className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-amber-400 font-mono">Promo Code: AROMA20</span>
                <h4 className="font-black text-sm text-stone-100">{isKhmer ? 'បញ្ចុះតម្លៃ ២០% លើកដំបូង' : '20% Off First Online Order'}</h4>
                <p className="text-[11px] text-stone-400">Use code at checkout for any specialty coffee</p>
              </div>
            </div>

            {/* Promo 2 */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/40 to-stone-900 border border-emerald-800/40 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
                <Bike className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-emerald-400 font-mono">Orders $10+</span>
                <h4 className="font-black text-sm text-stone-100">{isKhmer ? 'ដឹកជញ្ជូនឥតគិតថ្លៃនៅភ្នំពេញ' : 'Free Delivery in Phnom Penh'}</h4>
                <p className="text-[11px] text-stone-400">Automatically applied on orders over $10.00</p>
              </div>
            </div>

            {/* Promo 3 */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-950/40 to-stone-900 border border-rose-800/40 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-rose-400 font-mono">Every Tuesday</span>
                <h4 className="font-black text-sm text-stone-100">{isKhmer ? 'ដូរកាហ្វេទឹកដោះគោ Oat ឥតគិតថ្លៃ' : 'Free Oatly Oat Milk Upgrade'}</h4>
                <p className="text-[11px] text-stone-400">Enjoy creamy plant-based goodness on us</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          5. PRODUCT MENU CATALOG & CATEGORY FILTER
      ────────────────────────────────────────────────────────────── */}
      <section id="menu" className="py-12 sm:py-16 px-4 sm:px-8 max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
              <Coffee className="w-4 h-4" />
              <span>{isKhmer ? 'ម៉ឺនុយកាហ្វេ & នំប៉័ង' : 'Artisan Handcrafted Menu'}</span>
            </span>
            <h3 className="text-2xl sm:text-4xl font-black text-white tracking-tight mt-1">
              {isKhmer ? 'ជ្រើសរើសភេសជ្ជៈដែលអ្នកចូលចិត្ត' : 'Choose Your Daily Brew'}
            </h3>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isKhmer ? 'ស្វែងរកកាហ្វេ, នំ, ឬរសជាតិ...' : 'Search drinks, bakery, roasts...'}
              className="w-full bg-stone-900 border border-stone-800 rounded-2xl pl-10 pr-4 py-2 text-xs text-stone-200 placeholder-stone-600 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            TUBE COFFEE ORDER FULFILLMENT SWITCHER (DELIVERY VS PICK-UP)
        ────────────────────────────────────────────────────────────── */}
        <div className="mb-8 p-4 sm:p-5 rounded-3xl bg-stone-900/90 border border-stone-800 shadow-2xl backdrop-blur-md">
          {/* Segmented 2-Way Tab Switcher */}
          <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-stone-950 border border-stone-800/80 max-w-md mx-auto">
            <button
              type="button"
              onClick={() => setFulfillmentMode('DELIVERY')}
              className={`py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer ${
                fulfillmentMode === 'DELIVERY'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 shadow-lg shadow-amber-950/40'
                  : 'text-stone-400 hover:text-white'
              }`}
            >
              <Bike className="w-4 h-4" />
              <span>{isKhmer ? 'ដឹកជញ្ជូន (Delivery)' : 'Delivery'}</span>
            </button>

            <button
              type="button"
              onClick={() => setFulfillmentMode('PICKUP')}
              className={`py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer ${
                fulfillmentMode === 'PICKUP'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 shadow-lg shadow-amber-950/40'
                  : 'text-stone-400 hover:text-white'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>{isKhmer ? 'ទៅយកនៅហាង (Pick-up)' : 'Pick-up'}</span>
            </button>
          </div>

          {/* Fulfillment Sub-Detail Strip */}
          <div className="mt-4 pt-3 border-t border-stone-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            {fulfillmentMode === 'DELIVERY' ? (
              <>
                <div className="flex items-center gap-3 text-stone-300 w-full sm:w-auto">
                  <div className="w-9 h-9 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-white truncate max-w-md">
                      {isKhmer ? 'ដឹកជញ្ជូនទៅកាន់:' : 'Delivering to:'} <span className="text-amber-400">{currentDeliveryAddress}</span>
                    </p>
                    <p className="text-[11px] text-stone-400 flex items-center gap-1.5 mt-0.5">
                      <Clock className="w-3 h-3 text-emerald-400" />
                      <span>{isKhmer ? 'រយៈពេលដឹក: ~២០-៣០ នាទី • ដឹកឥតគិតថ្លៃសម្រាប់ការកុម្ម៉ង់ចាប់ពី $១០ ឡើង' : 'Est. Delivery: ~20-30 mins • Free delivery on orders > $10'}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setAddressInputText(currentDeliveryAddress);
                    setIsAddressModalOpen(true);
                  }}
                  className="py-2 px-3.5 rounded-xl bg-stone-950 hover:bg-stone-850 border border-stone-750 text-amber-300 hover:text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0"
                >
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isKhmer ? 'ប្តូរអាសយដ្ឋាន' : 'Change Address'}</span>
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3 text-stone-300 w-full sm:w-auto">
                  <div className="w-9 h-9 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                    <Store className="w-4 h-4" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-white truncate max-w-md">
                      {isKhmer ? 'ទៅយកនៅសាខា:' : 'Pick up at:'} <span className="text-amber-400">{activeBranch?.nameKm || activeBranch?.name}</span>
                    </p>
                    <p className="text-[11px] text-stone-400 flex items-center gap-1.5 mt-0.5">
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      <span>{activeBranch?.address} • <strong className="text-emerald-400">{isKhmer ? 'ឆុងរួចរាល់ក្នុង ~១០ នាទី (មិនបាច់តម្រង់ជួរ)' : 'Ready in ~10 mins (Skip queue)'}</strong></span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsBranchModalOpen(true)}
                  className="py-2 px-3.5 rounded-xl bg-stone-950 hover:bg-stone-850 border border-stone-750 text-amber-300 hover:text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0"
                >
                  <Store className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isKhmer ? 'ប្តូរសាខា' : 'Change Branch'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Dynamic Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-8">
          {dynamicCategories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const Icon = cat.icon || Coffee;
            const count = cat.id === 'ALL'
              ? products.length
              : products.filter((p) => p.category === cat.id || p.categoryId === cat.id).length;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`py-2 px-4 rounded-2xl font-bold text-xs whitespace-nowrap flex items-center gap-2 transition cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-amber-500 text-stone-950 shadow-lg shadow-amber-950/30 font-black'
                    : 'bg-stone-900 border border-stone-800 text-stone-400 hover:text-stone-200 hover:border-stone-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{isKhmer ? cat.nameKm : cat.name}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                  isSelected ? 'bg-stone-950 text-amber-400 font-bold' : 'bg-stone-800 text-stone-400'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center space-y-3 bg-stone-900/40 rounded-3xl border border-stone-850">
            <Coffee className="w-10 h-10 mx-auto text-stone-600 opacity-60" />
            <p className="font-bold text-stone-300">
              {isKhmer ? 'រកមិនឃើញមុខទំនិញតាមការស្វែងរកនេះទេ' : 'No items match your search criteria.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('ALL');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-amber-500/20 text-amber-300 font-bold text-xs hover:bg-amber-500/30 cursor-pointer"
            >
              {isKhmer ? 'បង្ហាញមុខទំនិញទាំងអស់' : 'Show All Items'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
            {filteredProducts.map((product) => {
              const riel = Math.round((product.price || 0) * currencyRate).toLocaleString();
              const isOutOfStock = (product.stock !== undefined && product.stock <= 0) || product.isAutoDisabled;
              const isLowStock = !isOutOfStock && product.stock !== undefined && product.stock <= 5;

              return (
                <div
                  key={product.id}
                  className={`rounded-3xl bg-white dark:bg-stone-900/85 border border-stone-200/90 dark:border-stone-850 overflow-hidden flex flex-col group hover:border-amber-500/50 dark:hover:border-amber-500/40 hover:-translate-y-1.5 transition-all duration-300 shadow-sm hover:shadow-xl dark:hover:shadow-amber-950/20 backdrop-blur-xs ${
                    isOutOfStock ? 'opacity-70 grayscale-20' : ''
                  }`}
                >
                  {/* Image Container */}
                  <div className="relative h-36 sm:h-48 w-full overflow-hidden bg-stone-100 dark:bg-stone-950">
                    <img
                      src={product.imageUrl || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=500&q=80'}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900/30 dark:from-stone-900 via-transparent to-transparent" />

                    {/* Category Tag */}
                    <span className="absolute top-2 sm:top-3 left-2 sm:left-3 px-2 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider bg-white/90 dark:bg-stone-950/80 backdrop-blur-md text-amber-800 dark:text-amber-300 border border-stone-200 dark:border-stone-800 shadow-xs">
                      {isKhmer ? (product.categoryKm || product.category) : product.category}
                    </span>

                    {/* Star Rating Badge (from UI UX Mockup) */}
                    <div className="absolute bottom-2 sm:bottom-3 left-2 sm:left-3 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold text-amber-300 flex items-center gap-1 shadow-md">
                      <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                      <span>{product.rating || '4.5'}</span>
                    </div>

                    {/* Stock status badges */}
                    {isOutOfStock ? (
                      <span className="absolute top-2 sm:top-3 right-2 sm:right-3 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black bg-stone-100 dark:bg-stone-900/90 text-stone-500 dark:text-stone-400 border border-stone-300 dark:border-stone-700 backdrop-blur-md">
                        {isKhmer ? 'អស់ពីស្តុក' : 'Sold Out'}
                      </span>
                    ) : isLowStock ? (
                      <span className="absolute top-2 sm:top-3 right-2 sm:right-3 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800 backdrop-blur-md">
                        {isKhmer ? `សល់ ${product.stock}` : `${product.stock} left`}
                      </span>
                    ) : null}
                  </div>

                  {/* Body Content */}
                  <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between space-y-2 sm:space-y-4">
                    <div>
                      <h4 className="font-bold text-xs sm:text-base text-stone-900 dark:text-stone-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition leading-snug line-clamp-1 sm:line-clamp-none">
                        {isKhmer ? (product.nameKm || product.name) : product.name}
                      </h4>
                      <p className="text-[10px] sm:text-[11px] text-stone-500 dark:text-stone-400 font-medium truncate mt-0.5">
                        {product.subtitle || (isKhmer ? 'កាហ្វេឈ្ងុយពិសេស' : 'with Chocolate')}
                      </p>
                      {isKhmer && product.nameKm && product.nameKm !== product.name && (
                        <p className="text-[10px] text-stone-400 font-medium truncate">{product.name}</p>
                      )}
                      {product.description && (
                        <p className="hidden sm:block text-xs text-stone-600 dark:text-stone-400 mt-2 line-clamp-2 leading-relaxed font-normal">
                          {product.description}
                        </p>
                      )}
                    </div>

                    {/* Price & Action Button */}
                    <div className="pt-2 sm:pt-3 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between gap-1 sm:gap-2">
                      <div>
                        <span className="font-mono text-sm sm:text-lg font-black text-amber-700 dark:text-amber-400">
                          ${(product.price || 0).toFixed(2)}
                        </span>
                        <span className="text-[9px] sm:text-[10px] text-stone-500 block font-normal leading-none mt-0.5">
                          ≈ {riel} ៛
                        </span>
                      </div>

                      {isOutOfStock ? (
                        <button
                          type="button"
                          disabled
                          className="py-1.5 sm:py-2 px-2.5 sm:px-3.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-400 dark:text-stone-500 font-bold text-[11px] sm:text-xs cursor-not-allowed"
                        >
                          {isKhmer ? 'អស់' : 'Sold'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedProductForModal(product)}
                          className="py-2 px-3.5 sm:px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black text-[11px] sm:text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-amber-950/20 active:scale-95 group-hover:scale-105"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>{isKhmer ? 'កុម្ម៉ង់' : 'Order'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ─────────────────────────────────────────────────────────────
          6. OUR ROASTERY & PHILOSOPHY
      ────────────────────────────────────────────────────────────── */}
      <section id="roastery" className="py-16 px-4 sm:px-8 bg-stone-900/60 border-t border-stone-850">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>{isKhmer ? 'រឿងរ៉ាវរោងកាហ្វេ' : 'The Roasting Philosophy'}</span>
            </span>
            <h3 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              {isKhmer 
                ? 'ពីចំការកាហ្វេរហូតដល់កែវរបស់អ្នក' 
                : 'From Farm to Your Cup, Handcrafted with Passion.'}
            </h3>
            <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
              {isKhmer
                ? 'យើងជ្រើសរើសតែគ្រាប់កាហ្វេ Arabica លំដាប់ថ្នាក់ Specialty ដែលដាំដុះលើដីភ្នំខ្ពស់ៗពីប្រទេសអេត្យូពី កូឡុំប៊ី និងខេត្តមណ្ឌលគិរី។ គ្រាប់កាហ្វេទាំងអស់ត្រូវបានលីងក្នុងរោងចក្រផ្ទាល់ខ្លួននៅភ្នំពេញក្នុងបរិមាណតិចតួច (Micro-Batch) ដើម្បីផ្តល់នូវក្លិនឈ្ងុយ និងរសជាតិផ្អែមធម្មជាតិនៃផ្លែឈើ។'
                : 'At Aroma Coffee Roastery, every batch of coffee is meticulously roasted in our BKK1 flagship roastery using eco-friendly fluid-bed roasters. We partner directly with organic coffee farmers to ensure direct trade, equitable wages, and exceptional bean profiles.'}
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-3.5 rounded-2xl bg-stone-950 border border-stone-800">
                <p className="font-black text-sm text-amber-400">Ethically Sourced</p>
                <p className="text-[11px] text-stone-400 mt-0.5">100% Direct Trade with Farmers</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-stone-950 border border-stone-800">
                <p className="font-black text-sm text-emerald-400">Fresh Roasted</p>
                <p className="text-[11px] text-stone-400 mt-0.5">Micro-batch roasted within 48 hours</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80"
              alt="Coffee Roastery Machine"
              className="rounded-3xl border border-stone-800 shadow-2xl object-cover w-full h-80 sm:h-96"
            />
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          7. CAFE LOCATIONS & HOURS
      ────────────────────────────────────────────────────────────── */}
      <section id="locations" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-500">
            {isKhmer ? 'សាខាហាងរបស់យើង' : 'Visit Our Roasteries'}
          </span>
          <h3 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            {isKhmer ? 'ទីតាំងហាង Aroma Coffee នៅភ្នំពេញ' : 'Store Locations & Open Hours'}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-stone-900 border border-stone-850 space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Store className="w-5 h-5" />
            </div>
            <h4 className="font-black text-base text-white">{storeName} Flagship</h4>
            <p className="text-xs text-stone-400">{storeAddress}</p>
            <div className="pt-2 text-xs font-mono space-y-1 text-stone-300">
              <p className="text-emerald-400 font-bold">Open Daily: 6:30 AM - 9:00 PM</p>
              <p className="text-stone-400">Tel: {storePhone}</p>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-stone-900 border border-stone-850 space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Store className="w-5 h-5" />
            </div>
            <h4 className="font-black text-base text-white">Riverside Café</h4>
            <p className="text-xs text-stone-400">#118, Preah Sisowath Quay, Daun Penh, Phnom Penh</p>
            <div className="pt-2 text-xs font-mono space-y-1 text-stone-300">
              <p className="text-emerald-400 font-bold">Open Daily: 7:00 AM - 10:00 PM</p>
              <p className="text-stone-400">Tel: +855 23 999 882</p>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-stone-900 border border-stone-850 space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <Store className="w-5 h-5" />
            </div>
            <h4 className="font-black text-base text-white">TK Avenue Roastery</h4>
            <p className="text-xs text-stone-400">TK Avenue Mall, Street 315, Tuol Kork, Phnom Penh</p>
            <div className="pt-2 text-xs font-mono space-y-1 text-stone-300">
              <p className="text-emerald-400 font-bold">Open Daily: 7:00 AM - 8:30 PM</p>
              <p className="text-stone-400">Tel: +855 23 999 883</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          8. DYNAMIC SLIDESHOW FOOTER & LIVE MARQUEE SHOWCASE
      ────────────────────────────────────────────────────────────── */}
      <section className="pt-16 pb-6 px-4 sm:px-8 bg-stone-950 border-t border-stone-850">
        <div className="max-w-7xl mx-auto space-y-12">
          
          {/* 8A. DYNAMIC ROASTERY & MOMENTS SLIDESHOW (Only rendered when dynamic slides exist) */}
          {footerSlides && footerSlides.length > 0 && footerSlides[footerSlideIndex] && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold tracking-widest uppercase text-amber-400 font-mono flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isKhmer ? 'វិចិត្រសាល & សកម្មភាពផ្ទាល់' : 'Artisan Highlights & Story'}</span>
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5">
                    {isKhmer ? 'បទពិសោធន៍កាហ្វេសិល្បៈរបស់ Aroma' : 'The Aroma Coffee Roastery Experience'}
                  </h3>
                </div>

                {/* Slide Counter & Playback Indicator */}
                <div className="hidden sm:flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-xl border border-amber-500/20">
                    0{footerSlideIndex + 1} / 0{footerSlides.length}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handlePrevFooterSlide}
                      className="p-2 rounded-xl bg-stone-900 hover:bg-amber-500 hover:text-stone-950 border border-stone-800 text-stone-300 transition cursor-pointer shadow-sm"
                      title="Previous Slide"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextFooterSlide}
                      className="p-2 rounded-xl bg-stone-900 hover:bg-amber-500 hover:text-stone-950 border border-stone-800 text-stone-300 transition cursor-pointer shadow-sm"
                      title="Next Slide"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Main Interactive Slide Display */}
              <div 
                className="relative w-full h-[360px] sm:h-[420px] md:h-[480px] rounded-3xl overflow-hidden border border-stone-800/90 shadow-2xl group select-none"
                onMouseEnter={() => setIsFooterSlideHovered(true)}
                onMouseLeave={() => setIsFooterSlideHovered(false)}
              >
                {/* Slides Background Images */}
                {footerSlides.map((slide, idx) => (
                  <div
                    key={slide.id || idx}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                      idx === footerSlideIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                    }`}
                  >
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="w-full h-full object-cover transform scale-100 group-hover:scale-105 transition-transform duration-1000"
                    />
                    {/* Luxury Cinematic Gradient Overlays */}
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-stone-950 via-stone-950/75 to-transparent" />
                  </div>
                ))}

                {/* Floating Slide Content Overlay */}
                <div className="absolute inset-0 z-20 p-6 sm:p-10 md:p-12 flex flex-col justify-between">
                  {/* Top Badge */}
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 backdrop-blur-md shadow-lg">
                      <Coffee className="w-3.5 h-3.5" />
                      <span>{footerSlides[footerSlideIndex]?.badge}</span>
                    </span>

                    <span className="sm:hidden text-xs font-mono font-bold text-amber-300 bg-stone-950/80 px-2.5 py-1 rounded-xl border border-stone-800">
                      0{footerSlideIndex + 1} / 0{footerSlides.length}
                    </span>
                  </div>

                  {/* Bottom Story Content */}
                  <div className="max-w-2xl space-y-3 animate-fade-in">
                    <span className="text-xs font-mono font-black text-amber-400 uppercase tracking-widest">
                      {footerSlides[footerSlideIndex]?.tag}
                    </span>
                    <h4 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
                      {footerSlides[footerSlideIndex]?.title}
                    </h4>
                    <p className="text-xs sm:text-sm md:text-base text-stone-300 font-medium leading-relaxed max-w-xl">
                      {footerSlides[footerSlideIndex]?.description}
                    </p>

                    <div className="pt-2">
                      {footerSlides[footerSlideIndex]?.actionHref ? (
                        <a
                          href={footerSlides[footerSlideIndex].actionHref}
                          className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black text-xs sm:text-sm transition cursor-pointer shadow-lg shadow-amber-950/50 active:scale-95"
                        >
                          <span>{footerSlides[footerSlideIndex]?.actionText}</span>
                          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={footerSlides[footerSlideIndex]?.onAction}
                          className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black text-xs sm:text-sm transition cursor-pointer shadow-lg shadow-amber-950/50 active:scale-95"
                        >
                          <span>{footerSlides[footerSlideIndex]?.actionText}</span>
                          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Floating Left & Right Arrow Buttons on Large Screen */}
                  <button
                    type="button"
                    onClick={handlePrevFooterSlide}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-2xl bg-stone-950/70 hover:bg-amber-500 text-stone-200 hover:text-stone-950 border border-stone-700/80 backdrop-blur-md flex items-center justify-center transition cursor-pointer opacity-0 group-hover:opacity-100 shadow-xl"
                    title="Previous"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextFooterSlide}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-2xl bg-stone-950/70 hover:bg-amber-500 text-stone-200 hover:text-stone-950 border border-stone-700/80 backdrop-blur-md flex items-center justify-center transition cursor-pointer opacity-0 group-hover:opacity-100 shadow-xl"
                    title="Next"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  {/* Pagination Dots at Bottom Center */}
                  <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-30">
                    {footerSlides.map((_, dotIdx) => (
                      <button
                        key={dotIdx}
                        type="button"
                        onClick={() => setFooterSlideIndex(dotIdx)}
                        className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                          dotIdx === footerSlideIndex 
                            ? 'w-8 bg-amber-500 shadow-md shadow-amber-500/50' 
                            : 'w-2 bg-stone-600 hover:bg-stone-400'
                        }`}
                        title={`Slide ${dotIdx + 1}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 8B. DYNAMIC INFINITE MARQUEE TICKER TAPE */}
          <div className="overflow-hidden rounded-2xl bg-stone-900/60 border border-stone-850 py-3 relative select-none">
            <div className="flex items-center gap-8 whitespace-nowrap animate-marquee font-mono text-xs text-stone-300 font-bold">
              {(appFooterConfig?.tickerItems && appFooterConfig.tickerItems.length > 0
                ? appFooterConfig.tickerItems
                : [
                    { id: '1', icon: '☕', text: 'Fresh Micro-Batch Roasted Daily in BKK1', textKm: 'កាហ្វេលីងថ្មីៗប្រចាំថ្ងៃនៅបឹងកេងកង ១', color: 'text-amber-400' },
                    { id: '2', icon: '🛵', text: '20-30m Express Phnom Penh Delivery', textKm: 'ដឹកជញ្ជូនរហ័ស ២០-៣០ នាទីក្នុងភ្នំពេញ', color: 'text-emerald-400' },
                    { id: '3', icon: '⚡', text: 'Instant NBC Bakong KHQR Checkout', textKm: 'ទូទាត់ប្រាក់ភ្លាមៗតាមបាគង KHQR', color: 'text-sky-400' },
                    { id: '4', icon: '🥐', text: 'French Normandy Butter Pastries Baked 6:30 AM', textKm: 'នំ Croissant ប័រធម្មជាតិដុតក្តៅៗ ៦:៣០ ព្រឹក', color: 'text-amber-300' },
                    { id: '5', icon: '⭐', text: 'Earn 1 VIP Point per $1 with Aroma Club', textKm: 'សន្សំ ១ ពិន្ទុរាល់ចំណាយ ១ ដុល្លារ', color: 'text-purple-400' },
                    { id: '6', icon: '🌾', text: '100% Single Origin Arabica Beans', textKm: 'គ្រាប់កាហ្វេអារ៉ាប៊ីកាគុណភាពខ្ពស់ 100%', color: 'text-emerald-300' }
                  ]
              ).map((item, idx) => (
                <React.Fragment key={item.id || idx}>
                  <span className={`flex items-center gap-2 ${item.color || 'text-amber-400'}`}>
                    <span>{item.icon || '☕'}</span>
                    <span>{isKhmer ? (item.textKm || item.text) : item.text}</span>
                  </span>
                  <span className="text-stone-600">•</span>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* 8C. COMPREHENSIVE 4-COLUMN RICH MODERN FOOTER */}
          <div className="pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 text-xs">
            {/* Column 1: Roastery Identity & Live Store Hours */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-stone-950 font-black shadow-lg shadow-amber-950/40 text-lg">
                  ☕
                </div>
                <div>
                  <h4 className="font-black text-base text-white">{storeName}</h4>
                  <p className="text-[11px] text-amber-400 font-medium">{storeNameKm} • {storeTagline}</p>
                </div>
              </div>
              <p className="text-stone-400 leading-relaxed text-[11px]">
                {isKhmer 
                  ? (appFooterConfig?.aboutKm || 'រោងម៉ាស៊ីនកាហ្វេសិល្បៈ និងហាងកាហ្វេពិសេសនៅរាជធានីភ្នំពេញ ផ្តល់ជូននូវរសជាតិកាហ្វេពិតៗ ឆុងស្រស់ៗ និងនំប៉័ងដុតរាល់ព្រឹក។')
                  : (appFooterConfig?.aboutEn || 'Specialty coffee roastery and artisan bakery in Phnom Penh, crafting direct farm-to-cup coffee and authentic French pastries.')}
              </p>
              <div className="space-y-2 pt-1 text-stone-300">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span className="text-[11px]">{appFooterConfig?.contactAddress || storeAddress}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                  <a href={`tel:${appFooterConfig?.contactPhone || storePhone}`} className="text-[11px] hover:text-white transition font-mono">
                    {appFooterConfig?.contactPhone || storePhone}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="text-[11px] font-mono text-emerald-400 font-bold">
                    {isKhmer 
                      ? (appFooterConfig?.openingHoursKm || appFooterConfig?.openingHours || 'បើកជារៀងរាល់ថ្ងៃ: ៦:៣០ ព្រឹក - ៩:០០ យប់') 
                      : (appFooterConfig?.openingHours || 'Open Daily: 6:30 AM - 9:00 PM')}
                  </span>
                </div>
              </div>
            </div>

            {/* Column 2: Quick Links & Menu Categories */}
            <div className="space-y-3">
              <h4 className="font-black text-sm text-white uppercase tracking-wider text-stone-200 border-b border-stone-850 pb-2">
                {isKhmer ? 'ម៉ឺនុយ & ឆានែល' : 'Menu & Channels'}
              </h4>
              <ul className="space-y-2 text-stone-400 text-[11px] font-medium">
                <li>
                  <a href="#menu" className="hover:text-amber-400 transition flex items-center gap-1.5">
                    <ChevronRight className="w-3 h-3 text-stone-600" />
                    <span>Specialty Hot & Iced Coffee</span>
                  </a>
                </li>
                <li>
                  <a href="#menu" className="hover:text-amber-400 transition flex items-center gap-1.5">
                    <ChevronRight className="w-3 h-3 text-stone-600" />
                    <span>Nitro Cold Brew & Drip Bar</span>
                  </a>
                </li>
                <li>
                  <a href="#menu" className="hover:text-amber-400 transition flex items-center gap-1.5">
                    <ChevronRight className="w-3 h-3 text-stone-600" />
                    <span>French Butter Croissants & Pastries</span>
                  </a>
                </li>
                <li>
                  <a href="#locations" className="hover:text-amber-400 transition flex items-center gap-1.5">
                    <ChevronRight className="w-3 h-3 text-stone-600" />
                    <span>Store Locations & Branches</span>
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsTrackerOpen(true)}
                    className="hover:text-amber-400 transition flex items-center gap-1.5 cursor-pointer text-left"
                  >
                    <ChevronRight className="w-3 h-3 text-amber-500" />
                    <span className="text-amber-400 font-bold">{isKhmer ? 'តាមដានការកុម្ម៉ង់ផ្ទាល់' : 'Live Order Tracking'}</span>
                  </button>
                </li>
                {onSwitchToPos && (
                  <li className="pt-1">
                    <button
                      type="button"
                      onClick={onSwitchToPos}
                      className="px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-850 border border-stone-800 text-amber-400 hover:text-amber-300 transition flex items-center gap-2 cursor-pointer font-bold"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>{isKhmer ? 'ច្រកចូលបុគ្គលិក & POS' : 'Staff Terminal & POS'}</span>
                    </button>
                  </li>
                )}
              </ul>
            </div>

            {/* Column 3: Dynamic Cafe Reel / Instagram Photo Grid */}
            <div className="space-y-3">
              <h4 className="font-black text-sm text-white uppercase tracking-wider text-stone-200 border-b border-stone-850 pb-2 flex items-center justify-between">
                <span>{isKhmer ? 'វិចិត្រសាលកាហ្វេ' : 'Roastery Moments'}</span>
                <span className="text-[10px] text-amber-400 lowercase font-mono">
                  {appFooterConfig?.socialHandle || '@aromacoffeepnh'}
                </span>
              </h4>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 1, url: 'https://images.unsplash.com/photo-1518832553480-cd0e625ed3e6?auto=format&fit=crop&w=300&q=80', label: 'Roasting' },
                  { id: 2, url: 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=300&q=80', label: 'Latte Art' },
                  { id: 3, url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=300&q=80', label: 'Pastry' },
                  { id: 4, url: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=300&q=80', label: 'Cold Drip' },
                  { id: 5, url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=300&q=80', label: 'Pour Over' },
                  { id: 6, url: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=300&q=80', label: 'Cafe Ambience' }
                ].map((photo) => (
                  <div 
                    key={photo.id}
                    className="relative aspect-square rounded-xl overflow-hidden group/pic border border-stone-800 bg-stone-900"
                  >
                    <img 
                      src={photo.url} 
                      alt={photo.label}
                      className="w-full h-full object-cover group-hover/pic:scale-115 transition-transform duration-500" 
                    />
                    <div className="absolute inset-0 bg-stone-950/40 opacity-0 group-hover/pic:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] font-bold">
                      <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400" />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-stone-500">
                Tag #AromaCoffeeRoastery to be featured on our official channel.
              </p>
            </div>

            {/* Column 4: Aroma Coffee Club VIP Newsletter */}
            <div className="space-y-3">
              <h4 className="font-black text-sm text-white uppercase tracking-wider text-stone-200 border-b border-stone-850 pb-2">
                {isKhmer ? 'សមាជិក AROMA VIP CLUB' : 'Join Coffee Club'}
              </h4>
              <p className="text-[11px] text-stone-400 leading-relaxed">
                {isKhmer 
                  ? 'ចុះឈ្មោះដើម្បីទទួលបាន 50 ពិន្ទុភ្លាមៗ ព្រមទាំងការជូនដំណឹងអំពីប្រូម៉ូសិន និងគ្រាប់កាហ្វេពិសេសថ្មីៗ។' 
                  : 'Subscribe for 50 bonus reward points, exclusive secret menu tastings, and member flash drops.'}
              </p>

              {isSubscribedNewsletter ? (
                <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{isKhmer ? 'អរគុណ! អ្នកបានចូលជាសមាជិក VIP រួចរាល់។' : 'Successfully subscribed! 50 bonus points claimed.'}</span>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="space-y-2">
                  <div className="relative">
                    <input
                      type="email"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="your.email@gmail.com"
                      required
                      className="w-full py-2.5 pl-3.5 pr-10 rounded-xl bg-stone-900 border border-stone-800 text-white placeholder-stone-500 text-xs focus:outline-none focus:border-amber-500 transition"
                    />
                    <button
                      type="submit"
                      className="absolute right-1.5 top-1.5 p-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold transition cursor-pointer"
                      title="Subscribe"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="text-[10px] text-stone-500 block">
                    No spam ever. 1-click unsubscribe anytime.
                  </span>
                </form>
              )}

              {/* Supported Payment Badges */}
              <div className="pt-2">
                <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1.5">
                  Accepted Payments
                </span>
                <div className="flex items-center flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-rose-950/80 text-rose-300 border border-rose-800 font-mono text-[9px] font-black">
                    Bakong KHQR
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-blue-950/80 text-blue-300 border border-blue-800 font-mono text-[9px] font-bold">
                    ABA PAY
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-950/80 text-emerald-300 border border-emerald-800 font-mono text-[9px] font-bold">
                    WING
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-stone-900 text-stone-300 border border-stone-800 font-mono text-[9px] font-bold">
                    VISA / MC
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-amber-950/80 text-amber-300 border border-amber-800 font-mono text-[9px] font-bold">
                    Cash (COD)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Copyright & Back to Top Strip */}
          <div className="pt-6 border-t border-stone-850 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-stone-500">
            <p className="text-center sm:text-left">
              © {new Date().getFullYear()} {storeName} ({storeNameKm}). All Rights Reserved. Phnom Penh, Cambodia.
            </p>

            <div className="flex items-center gap-4">
              <a href="/privacy" className="hover:text-amber-400 underline underline-offset-2 transition cursor-pointer">
                {isKhmer ? 'គោលការណ៍ឯកជនភាព' : 'Privacy Policy'}
              </a>
              <span>•</span>
              <a href="/terms" className="hover:text-amber-400 underline underline-offset-2 transition cursor-pointer">
                {isKhmer ? 'លក្ខខណ្ឌប្រើប្រាស់' : 'Terms of Service'}
              </a>
              <span>•</span>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="flex items-center gap-1 text-stone-400 hover:text-amber-400 transition cursor-pointer font-bold"
              >
                <span>{isKhmer ? 'ត្រឡប់ទៅលើ' : 'Back to Top'}</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          9. MODALS & SLIDE-OUT DRAWERS
      ────────────────────────────────────────────────────────────── */}
      {/* 1. Customization Modal */}
      <EcommerceCustomizationModal
        product={selectedProductForModal}
        isOpen={Boolean(selectedProductForModal)}
        onClose={() => setSelectedProductForModal(null)}
        onAddToCart={handleAddToCart}
      />

      {/* 2. Cart & Delivery Drawer */}
      <EcommerceCartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onProceedToCheckout={handleProceedToCheckout}
        onRequireAuth={() => {
          setAuthModalPrompt(isKhmer ? 'សូមចូលគណនីជាមួយ Gmail របស់អ្នកមុនពេលទូទាត់ប្រាក់' : 'Please sign in with your Gmail to proceed to checkout');
          setIsAuthModalOpen(true);
        }}
        initialOrderType={fulfillmentMode}
        initialBranch={selectedBranchId}
        initialAddress={currentDeliveryAddress}
      />

      {/* 3. Checkout & Payment Modal (Bakong KHQR & COD) */}
      <EcommerceCheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        orderData={pendingCheckoutOrderData}
        onOrderPlaced={handleOrderPlacedSuccess}
        onOpenLiveDeliveryMap={(order) => {
          setActiveDeliveryOrderForMap(order);
          setIsLiveDeliveryMapOpen(true);
        }}
        onOpenAccountModal={() => setIsAccountModalOpen(true)}
        onOpenInvoiceModal={(order) => {
          setLatestPlacedOrder(order);
          setIsInvoiceModalOpen(true);
        }}
      />

      {/* 4. Live Order Status Tracker */}
      <CustomerOrderTracker
        isOpen={isTrackerOpen}
        onClose={() => setIsTrackerOpen(false)}
        activeOrder={latestPlacedOrder}
        allOrders={orders}
        onOpenLiveMap={(order) => {
          setActiveDeliveryOrderForMap(order);
          setIsLiveDeliveryMapOpen(true);
        }}
        onOrderAgain={() => {
          setIsTrackerOpen(false);
          const menuEl = document.getElementById('menu');
          if (menuEl) menuEl.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* 5. Customer Authentication Modal (Mandatory Registration/Login before Checkout) */}
      <CustomerAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        messagePrompt={authModalPrompt}
        onAuthSuccess={(u) => {
          setIsAuthModalOpen(false);
          // If cart has items, immediately proceed to checkout with authenticated profile!
          if (cartItems.length > 0) {
            const subtotal = cartItems.reduce((sum, item) => sum + (item.totalPrice || item.unitPrice * item.quantity), 0);
            const isPickup = fulfillmentMode === 'PICKUP';
            const deliveryFee = isPickup ? 0 : (subtotal >= 10 ? 0 : 1.00);
            const grandTotal = Math.round((subtotal + deliveryFee) * 100) / 100;
            const branchObj = TUBE_STORE_BRANCHES.find((b) => b.id === selectedBranchId) || TUBE_STORE_BRANCHES[0];
            handleProceedToCheckout({
              orderType: fulfillmentMode,
              customerId: u.id,
              customerName: u.name,
              customerPhone: u.phone,
              carrier: 'Cellcard 4G LTE',
              deliveryAddress: !isPickup ? (u.address ? `${u.address}, ${u.district || 'Boeng Keng Kang'}, Phnom Penh` : currentDeliveryAddress) : null,
              deliveryNotes: '',
              pickupBranch: isPickup ? (branchObj?.name || 'Aroma BKK1 Flagship Roastery') : null,
              cartItems,
              subtotal,
              discount: 0,
              appliedPromo: null,
              deliveryFee,
              grandTotal,
              rielGrandTotal: Math.round(grandTotal * 4100).toLocaleString()
            });
          }
        }}
      />

      {/* 6. Customer Account & Order History Portal */}
      <CustomerAccountModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        onOpenLiveDeliveryMap={(order) => {
          setActiveDeliveryOrderForMap(order);
          setIsLiveDeliveryMapOpen(true);
        }}
        onReorderItems={(items) => {
          if (items && items.length > 0) {
            setCartItems((prev) => [...items, ...prev]);
            setIsCartOpen(true);
          }
        }}
      />

      {/* 7. Interactive Live Delivery Map Modal */}
      <LiveDeliveryMapModal
        isOpen={isLiveDeliveryMapOpen}
        onClose={() => {
          setIsLiveDeliveryMapOpen(false);
          setActiveDeliveryOrderForMap(null);
        }}
        order={activeDeliveryOrderForMap || latestPlacedOrder}
      />

      {/* 7.5. Customer Official Tax Invoice Modal (Downloadable & Printable Receipt) */}
      <CustomerInvoiceModal
        isOpen={isInvoiceModalOpen}
        order={latestPlacedOrder}
        onClose={() => setIsInvoiceModalOpen(false)}
        onOpenLiveMap={(order) => {
          setActiveDeliveryOrderForMap(order);
          setIsLiveDeliveryMapOpen(true);
        }}
        onOpenTracker={(order) => {
          setIsTrackerOpen(true);
        }}
      />

      {/* ─────────────────────────────────────────────────────────────
          8. TUBE COFFEE STICKY FLOATING CART BAR (BOTTOM PILL)
      ────────────────────────────────────────────────────────────── */}
      {totalCartCount > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-lg animate-fade-in font-sans">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="w-full py-3.5 px-5 rounded-3xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black flex items-center justify-between shadow-2xl shadow-amber-500/40 border border-amber-300 transition-all cursor-pointer active:scale-95 group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-stone-950 text-amber-400 flex items-center justify-center font-black text-sm shadow">
                {totalCartCount}
              </div>
              <div className="text-left leading-tight">
                <p className="text-[10px] uppercase tracking-wider text-stone-900 font-extrabold flex items-center gap-1">
                  <span>{fulfillmentMode === 'DELIVERY' ? (isKhmer ? '🛵 ដឹកជញ្ជូន' : '🛵 Delivery') : (isKhmer ? '🏬 ទៅយកនៅហាង' : '🏬 Pick Up')}</span>
                  <span>•</span>
                  <span>{totalCartCount} {isKhmer ? 'កែវ/មុខ' : 'items'}</span>
                </p>
                <p className="text-base font-black font-mono">
                  ${subtotal.toFixed(2)}{' '}
                  <span className="text-xs font-normal opacity-85">
                    ({Math.round(subtotal * 4100).toLocaleString()} ៛)
                  </span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider bg-stone-950/15 group-hover:bg-stone-950/25 px-3.5 py-2 rounded-2xl transition">
              <span>{isKhmer ? 'មើលកន្ត្រក & កុម្ម៉ង់' : 'View Cart & Order'}</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </div>
          </button>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          9. TUBE COFFEE STORE BRANCH SELECTOR MODAL
      ────────────────────────────────────────────────────────────── */}
      {isBranchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in font-sans">
          <div 
            className="relative w-full max-w-lg bg-stone-900 border border-stone-800 rounded-3xl overflow-hidden shadow-2xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-white">
                    {isKhmer ? 'ជ្រើសរើសសាខា Tube Coffee' : 'Select Tube Coffee Outlet'}
                  </h3>
                  <p className="text-xs text-stone-400">
                    {isKhmer ? 'ទៅយកកាហ្វេភ្លាមៗ មិនបាច់រង់ចាំតម្រង់ជួរ' : 'Pick up quickly without waiting in line'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsBranchModalOpen(false)}
                className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
              {TUBE_STORE_BRANCHES.map((b) => {
                const isSelected = selectedBranchId === b.id;
                return (
                  <div
                    key={b.id}
                    onClick={() => {
                      setSelectedBranchId(b.id);
                      setFulfillmentMode('PICKUP');
                      setIsBranchModalOpen(false);
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-amber-950/40 border-amber-500 ring-2 ring-amber-500/20 shadow-lg'
                        : 'bg-stone-950/70 border-stone-800 hover:border-stone-700 hover:bg-stone-950'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-white">
                          {isKhmer ? b.nameKm : b.name}
                        </h4>
                        {isSelected && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-400 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span>{b.address}</span>
                      </p>
                      <p className="text-[11px] text-stone-500 flex items-center gap-2">
                        <span>🕒 {b.hours}</span>
                        <span>•</span>
                        <span className="text-emerald-400 font-bold">⚡ Ready in {b.readyTime}</span>
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-mono font-bold text-amber-400 block">
                        {b.distance}
                      </span>
                      <button
                        type="button"
                        className={`mt-2 py-1.5 px-3 rounded-xl text-xs font-bold transition ${
                          isSelected
                            ? 'bg-amber-500 text-stone-950'
                            : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                        }`}
                      >
                        {isSelected ? '✓ Selected' : 'Choose'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          10. TUBE COFFEE DELIVERY ADDRESS CHANGER MODAL
      ────────────────────────────────────────────────────────────── */}
      {isAddressModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in font-sans">
          <div 
            className="relative w-full max-w-lg bg-stone-900 border border-stone-800 rounded-3xl overflow-hidden shadow-2xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-white">
                    {isKhmer ? 'ប្តូរទីតាំងដឹកជញ្ជូន' : 'Set Delivery Address'}
                  </h3>
                  <p className="text-xs text-stone-400">
                    {isKhmer ? 'ដឹកជញ្ជូនរហ័សទូទាំងរាជធានីភ្នំពេញ' : 'Fast door-to-door courier across Phnom Penh'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddressModalOpen(false)}
                className="w-8 h-8 rounded-full bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Hardware Live GPS Quick Pin */}
            <button
              type="button"
              onClick={handleUseLiveGps}
              disabled={isLocatingGps}
              className="w-full py-3 px-4 rounded-2xl bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-600/60 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-sm active:scale-95"
            >
              <LocateFixed className={`w-4 h-4 ${isLocatingGps ? 'animate-spin' : ''}`} />
              <span>
                {isLocatingGps
                  ? (isKhmer ? 'កំពុងចាប់យក GPS ពីឧបករណ៍...' : 'Acquiring Device GPS...')
                  : (isKhmer ? '📍 ប្រើប្រាស់ទីតាំង GPS ជាក់ស្តែងលើទូរស័ព្ទ/កុំព្យូទ័រ' : '📍 Use Current Live Device GPS')}
              </span>
            </button>

            {/* Quick District Pills */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300">
                {isKhmer ? 'ជ្រើសរើសខណ្ឌ/សង្កាត់:' : 'Select District / Sangkat:'}
              </label>
              <div className="flex flex-wrap gap-2">
                {PHNOM_PENH_QUICK_DISTRICTS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setSelectedDistrictFilter(d);
                      setCurrentDeliveryAddress(`#45, Street 288, Sangkat ${d}, Phnom Penh`);
                      setFulfillmentMode('DELIVERY');
                      setIsAddressModalOpen(false);
                    }}
                    className={`py-1.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                      selectedDistrictFilter === d
                        ? 'bg-amber-500 text-stone-950 font-black'
                        : 'bg-stone-950 text-stone-400 hover:text-stone-200 border border-stone-800'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Street Address Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-300">
                {isKhmer ? 'ឬបញ្ចូលអាសយដ្ឋានលម្អិត:' : 'Or enter exact street/building details:'}
              </label>
              <input
                type="text"
                value={addressInputText}
                onChange={(e) => setAddressInputText(e.target.value)}
                placeholder="e.g. #45, St. 288, Sangkat Boeng Keng Kang 1, Phnom Penh"
                className="w-full bg-stone-950 border border-stone-800 rounded-2xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddressModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold text-xs"
              >
                {isKhmer ? 'បោះបង់' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (addressInputText.trim()) {
                    setCurrentDeliveryAddress(addressInputText.trim());
                  }
                  setFulfillmentMode('DELIVERY');
                  setIsAddressModalOpen(false);
                }}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black text-xs"
              >
                {isKhmer ? 'រក្សាទុក' : 'Save Address'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Floating Coffee Shop App UI UX Design Launcher Pill */}
      <div className="fixed bottom-6 right-6 z-35 hidden md:block">
        <a
          href="/app"
          className="group relative overflow-hidden py-3 px-5 rounded-full bg-[#C67C4E] hover:bg-[#b06a3e] active:scale-95 text-white font-bold text-xs flex items-center gap-2.5 shadow-2xl shadow-amber-950/50 border border-white/20 transition-all hover:scale-105"
          title="Open Coffee Shop App UI UX Design (3 Screens)"
        >
          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
            <Coffee className="w-3.5 h-3.5 text-white" />
          </div>
          <span>App UI Design (3 Screens)</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </a>
      </div>

      {/* Floating Sticky Bottom Cart Pill for Mobile Phones */}
      {totalCartCount > 0 && (
        <div className="sm:hidden fixed bottom-4 left-4 right-4 z-40 animate-bounce-subtle">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-500 to-amber-600 text-stone-950 font-black text-sm flex items-center justify-between shadow-2xl shadow-amber-950/40 active:scale-98 transition border border-amber-300"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-stone-950 text-amber-400 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <span className="font-bold">{isKhmer ? 'កន្ត្រកកាហ្វេ' : 'View Bag'}</span>
              <span className="px-2 py-0.5 rounded-full bg-stone-950 text-amber-400 font-mono text-xs font-black">
                {totalCartCount}
              </span>
            </div>
            <span className="font-mono font-black text-base">${subtotal.toFixed(2)}</span>
          </button>
        </div>
      )}
    </div>
  );
};

