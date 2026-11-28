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
    name: 'Aroma BKK1 Flagship', 
    nameKm: 'សាខា បឹងកេងកង ១ (ផ្លូវ ៥៧)', 
    address: 'Street 57, Sangkat Boeng Keng Kang 1, Phnom Penh', 
    hours: '6:30 AM - 9:00 PM',
    distance: '0.8 km',
    readyTime: '~10 mins'
  },
  { 
    id: 'tuolkork', 
    name: 'Aroma Toul Kork TK Avenue', 
    nameKm: 'សាខា ទួលគោក (TK Avenue)', 
    address: 'TK Avenue Mall, Street 315, Tuol Kork, Phnom Penh', 
    hours: '7:00 AM - 8:30 PM',
    distance: '3.2 km',
    readyTime: '~12 mins'
  },
  { 
    id: 'riverside', 
    name: 'Aroma Riverside Heritage', 
    nameKm: 'សាខា មាត់ទន្លេ (ដូនពេញ)', 
    address: '#118, Preah Sisowath Quay, Daun Penh, Phnom Penh', 
    hours: '7:00 AM - 10:00 PM',
    distance: '2.1 km',
    readyTime: '~10 mins'
  },
  { 
    id: 'edengarden', 
    name: 'Aroma Eden Garden Mall', 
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
      const idStr = String(c.id || '');
      const nameStr = String(c.name || c.id || '');
      const idLower = idStr.toLowerCase().trim();
      const nameLower = nameStr.toLowerCase().trim();

      // Strictly skip any 'all', 'all items', 'all menu' duplicates to eliminate the broken (0) count tab!
      if (idLower === 'all' || idLower === 'all items' || idLower === 'all menu' || nameLower === 'all' || nameLower === 'all items' || nameLower === 'all menu') {
        return;
      }

      let key = nameStr;
      let name = nameStr;
      let nameKm = c.nameKm || c.nameKhmer || nameStr;
      let id = c.id || nameStr;

      // Migrate Tube Signatures -> Aroma Signatures
      if (id === 'Tube Signatures' || name === 'Tube Signatures') {
        id = 'Aroma Signatures';
        key = 'Aroma Signatures';
        name = 'Aroma Signatures';
        nameKm = 'កាហ្វេពិសេស Aroma';
      }

      // Standardize Macchiato
      if (id === 'Machiato' || name === 'Machiato') {
        id = 'Macchiato';
        key = 'Macchiato';
        name = 'Macchiato';
        nameKm = c.nameKm || 'ម៉ាគីយ៉ាតូ';
      }

      catMap.set(key, { id, name, nameKm });
    });

    (products || []).forEach((p) => {
      if (!p.category) return;
      let cat = p.category;
      let catKm = p.categoryKm || p.categoryKhmer || cat;
      let catId = cat;

      if (cat === 'Tube Signatures') {
        cat = 'Aroma Signatures';
        catId = 'Aroma Signatures';
        catKm = 'កាហ្វេពិសេស Aroma';
      }

      if (cat === 'Machiato') {
        cat = 'Macchiato';
        catId = 'Macchiato';
        catKm = p.categoryKm || 'ម៉ាគីយ៉ាតូ';
      }

      const catLower = cat.toLowerCase().trim();
      if (catLower === 'all' || catLower === 'all items' || catLower === 'all menu') return;

      if (!catMap.has(cat)) {
        catMap.set(cat, {
          id: catId,
          name: cat,
          nameKm: catKm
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
      if (lower.includes('sign') || lower.includes('spec') || lower.includes('aroma') || lower.includes('tube')) return Sparkles;
      return Coffee;
    };

    const countForCategory = (catId, catName) => {
      return products.filter((p) => {
        if (p.category === catId || p.categoryId === catId || p.category === catName) return true;
        if (catId === 'Aroma Signatures' && (p.category === 'Aroma Signatures' || p.category === 'Tube Signatures')) return true;
        if (catId === 'Macchiato' && (p.category === 'Macchiato' || p.category === 'Machiato')) return true;
        return false;
      }).length;
    };

    const list = Array.from(catMap.values())
      .map((c) => ({
        ...c,
        icon: getIcon(c.name)
      }))
      // Filter out empty categories so customer never sees broken 0-count tabs
      .filter((c) => countForCategory(c.id, c.name) > 0);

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
    if (loc.success) {
      setCurrentDeliveryAddress('#57, Street 288, Sangkat Boeng Keng Kang 1, Phnom Penh');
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
        selectedCategory === 'all' ||
        p.category === selectedCategory ||
        p.categoryId === selectedCategory ||
        ((selectedCategory === 'Aroma Signatures' || selectedCategory === 'Tube Signatures') &&
          (p.category === 'Aroma Signatures' || p.category === 'Tube Signatures')) ||
        ((selectedCategory === 'Macchiato' || selectedCategory === 'Machiato') &&
          (p.category === 'Macchiato' || p.category === 'Machiato'));
      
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
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-emerald-500 selection:text-white transition-colors duration-300">
      {/* ─────────────────────────────────────────────────────────────
          1. TOP ANNOUNCEMENT & DELIVERY BANNER (CLEAN & MODERN)
      ────────────────────────────────────────────────────────────── */}
      <div className="bg-emerald-50 border-b border-emerald-100 py-2 px-3 sm:px-8 text-xs font-medium text-emerald-950 select-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-emerald-900 font-medium text-[11px] sm:text-xs shrink-0">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="truncate">
              {isKhmer 
                ? `🛵 ដឹកជញ្ជូនរហ័សទូទាំងភ្នំពេញ (២០-៣០ នាទី) • ដឹកឥតគិតថ្លៃសម្រាប់ការកុម្ម៉ង់ចាប់ពី $១០+` 
                : `🛵 Fast 20-30m City Delivery • Free Delivery on orders $10.00+`}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-4 text-emerald-800 font-mono text-[11px] shrink-0">
            <span>Rate: <strong className="text-emerald-950 font-semibold">$1 = {currencyRate} ៛</strong></span>
            <span>•</span>
            <span>Hotline: <a href="tel:+85523999881" className="text-emerald-700 hover:underline font-bold">023 999 881</a></span>
            <span>•</span>
            <span className="text-emerald-800 font-sans">📍 BKK1 Roastery HQ</span>
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. STICKY PUBLIC NAVBAR (CLEAN, MODERN, STANDARD)
      ────────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs transition-all">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo & Title (Adaptive: compact on phone, full on desktop) */}
          <a href="#" className="flex items-center gap-2.5 sm:gap-3 group cursor-pointer text-left shrink-0 select-none">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition shrink-0">
              <Coffee className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
            </div>
            <div className="shrink-0">
              <h1 className="font-black text-base sm:text-xl tracking-tight leading-none text-slate-900 flex items-center gap-1.5 whitespace-nowrap">
                <span className="sm:hidden">Aroma</span>
                <span className="hidden sm:inline">{storeName}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
              </h1>
              <p className="hidden sm:block text-[10px] text-emerald-700 font-bold tracking-widest uppercase mt-1 whitespace-nowrap">
                {isKhmer ? 'រោងកាហ្វេ & ហាងកាហ្វេពិសេស' : 'Artisan Roastery & Café'}
              </p>
            </div>
          </a>

          {/* Desktop Center Navigation Capsule (Shown on >= 1280px desktops) */}
          <nav className="hidden xl:flex items-center gap-1 p-1 rounded-2xl bg-slate-100 border border-slate-200 backdrop-blur-md shrink-0">
            <a 
              href="#menu" 
              className="px-3 py-1.5 rounded-xl font-bold text-xs text-slate-700 hover:text-slate-900 hover:bg-white transition-all cursor-pointer shadow-xs"
            >
              {isKhmer ? 'ម៉ឺនុយកាហ្វេ' : 'Menu'}
            </a>
            <a 
              href="#promos" 
              className="px-3 py-1.5 rounded-xl font-bold text-xs text-slate-700 hover:text-slate-900 hover:bg-white transition-all cursor-pointer shadow-xs"
            >
              {isKhmer ? 'ប្រូម៉ូសិន' : 'Offers'}
            </a>
            <button
              type="button"
              onClick={() => setIsTrackerOpen(true)}
              className="px-3 py-1.5 rounded-xl font-bold text-xs text-slate-700 hover:text-slate-900 hover:bg-white transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isKhmer ? 'តាមដានការកុម្ម៉ង់' : 'Track Order'}</span>
            </button>
            <a 
              href="#roastery" 
              className="px-3 py-1.5 rounded-xl font-bold text-xs text-slate-700 hover:text-slate-900 hover:bg-white transition-all cursor-pointer"
            >
              {isKhmer ? 'រោងកាហ្វេ' : 'Roastery'}
            </a>
            <a 
              href="#locations" 
              className="px-3 py-1.5 rounded-xl font-bold text-xs text-slate-700 hover:text-slate-900 hover:bg-white transition-all cursor-pointer"
            >
              {isKhmer ? 'សាខាហាង' : 'Locations'}
            </a>
          </nav>

          {/* Right Action Controls (Fully responsive: NEVER cut off on any screen) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Theme Switcher: Compact Button on Header (Pill inside Drawer) */}
            <ThemeSwitcher size="sm" variant="button" />

            {/* Language Switcher: Visible from sm up, without bulky font button on header */}
            <div className="hidden sm:block">
              <LanguageSwitcher size="sm" showFontSelector={false} />
            </div>

            {/* Customer Account Profile / Google Fast Sign-In */}
            {customerUser ? (
              <button
                type="button"
                onClick={() => setIsAccountModalOpen(true)}
                className="hidden sm:flex py-1.5 px-2.5 sm:px-3 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-xs items-center gap-1.5 sm:gap-2 transition cursor-pointer shadow-xs hover:border-emerald-500 shrink-0"
                title="My Account & Purchase History"
              >
                <div className="relative shrink-0">
                  {customerUser.avatar && !customerUser.avatar.includes('images.unsplash.com') ? (
                    <img
                      src={customerUser.avatar}
                      alt={customerUser.name}
                      className="w-5 h-5 rounded-full object-cover border border-emerald-400"
                    />
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-emerald-600 text-white font-black text-[10px] flex items-center justify-center">
                      {(customerUser.name || 'U').charAt(0).toUpperCase()}
                    </div>
                  )}
                  {(customerUser.isGoogleAccount || (customerUser.email && customerUser.email.toLowerCase().includes('@gmail.com'))) && (
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-white flex items-center justify-center p-[0.5px] shadow">
                      <GoogleLogoSvg className="w-full h-full" />
                    </div>
                  )}
                </div>
                <span className="hidden 2xl:inline truncate max-w-[80px] sm:max-w-[100px]">{customerUser.name}</span>
                <span className="text-[10px] font-mono text-emerald-700 font-black">⭐ {customerUser.points || 0}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthModalPrompt(isKhmer ? 'ចូលគណនីជាមួយ Google / Gmail ដើម្បីទទួលបាន ១០០ ពិន្ទុ & ត្រាកាហ្វេ!' : 'Sign in with Google / Gmail to earn 100 points & rewards!');
                  setIsAuthModalOpen(true);
                }}
                className="hidden sm:flex group relative overflow-hidden py-1.5 px-2.5 sm:px-3 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 hover:border-emerald-500 font-bold text-xs items-center gap-1.5 sm:gap-2 transition-all cursor-pointer shadow-xs hover:shadow-md hover:scale-[1.02] active:scale-95 shrink-0"
                title="Google & Gmail Fast Sign-In / Register"
              >
                <div className="flex items-center -space-x-1 shrink-0">
                  <GoogleLogoSvg className="w-4 h-4 shrink-0 group-hover:scale-110 transition-transform" />
                  <GmailLogoSvg className="w-3.5 h-3.5 shrink-0 group-hover:scale-110 transition-transform" />
                </div>
                <span className="hidden 2xl:inline font-sans font-bold whitespace-nowrap">
                  {isKhmer ? 'Google / ចូល' : 'Google Sign In'}
                </span>
                <span className="text-[10px] font-mono font-black text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded-full border border-emerald-200 shrink-0">
                  +100
                </span>
              </button>
            )}

            {/* Cart Bag Pill Button (ALWAYS shrink-0, whitespace-nowrap, NEVER cut off) */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative py-2 px-3 sm:px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-1.5 sm:gap-2 transition cursor-pointer shadow-md shadow-emerald-600/20 active:scale-95 shrink-0 whitespace-nowrap btn-shimmer"
              title="Open Shopping Bag"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline font-bold whitespace-nowrap">
                {totalCartCount > 0 ? `$${subtotal.toFixed(2)}` : (isKhmer ? 'កន្ត្រក' : 'Bag')}
              </span>
              {totalCartCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-white text-emerald-800 font-black text-[11px] flex items-center justify-center -mr-0.5 sm:-mr-1 shadow shrink-0 animate-bounce-subtle">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Mobile / Tablet Menu Hamburger (Visible below xl: 1280px) */}
            <button
              type="button"
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
              className="xl:hidden p-2 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:text-slate-900 transition cursor-pointer shadow-xs shrink-0"
              aria-label="Toggle navigation menu"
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
        <div className="xl:hidden bg-white/95 backdrop-blur-xl border-b border-slate-200/80 p-5 space-y-4 font-bold text-xs text-slate-700 shadow-xl animate-fade-in">
          <div className="grid grid-cols-2 gap-2 text-slate-700">
            <a 
              href="#menu" 
              onClick={() => setIsMobileNavOpen(false)} 
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 hover:text-amber-800 hover:bg-slate-100 transition flex items-center gap-2"
            >
              <Coffee className="w-4 h-4 text-amber-600" />
              <span>{isKhmer ? 'ម៉ឺនុយកាហ្វេ' : 'Explore Menu'}</span>
            </a>
            <a 
              href="#promos" 
              onClick={() => setIsMobileNavOpen(false)} 
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 hover:text-amber-800 hover:bg-slate-100 transition flex items-center gap-2"
            >
              <Tag className="w-4 h-4 text-amber-600" />
              <span>{isKhmer ? 'ប្រូម៉ូសិន' : 'Offers'}</span>
            </a>
            <a 
              href="#roastery" 
              onClick={() => setIsMobileNavOpen(false)} 
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 hover:text-amber-800 hover:bg-slate-100 transition flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>{isKhmer ? 'រោងកាហ្វេ' : 'Our Roastery'}</span>
            </a>
            <a 
              href="#locations" 
              onClick={() => setIsMobileNavOpen(false)} 
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 hover:text-amber-800 hover:bg-slate-100 transition flex items-center gap-2"
            >
              <Store className="w-4 h-4 text-amber-600" />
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
              className="w-full py-3 px-4 rounded-2xl bg-white border border-slate-200 hover:border-blue-500/50 text-slate-800 flex items-center justify-between font-bold text-xs shadow-sm hover:shadow transition cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex items-center -space-x-1">
                  <GoogleLogoSvg className="w-4 h-4" />
                  <GmailLogoSvg className="w-3.5 h-3.5" />
                </div>
                <span>{isKhmer ? 'ចូលជាមួយ Google / Gmail' : 'Sign In with Google / Gmail'}</span>
              </div>
              <span className="text-[10px] font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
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
              className="w-full py-3 px-4 rounded-2xl bg-white border border-amber-200 text-slate-800 flex items-center justify-between font-bold text-xs shadow-sm transition cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-full bg-amber-500 text-white font-black text-xs flex items-center justify-center">
                  {(customerUser.name || 'U').charAt(0).toUpperCase()}
                </div>
                <div className="text-left">
                  <p className="font-bold text-slate-900 leading-tight">{customerUser.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono">{customerUser.email || customerUser.phone}</p>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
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
            className="w-full text-left py-3 px-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-amber-300 text-slate-700 hover:text-amber-800 flex items-center justify-between transition cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" />
              <span>{isKhmer ? 'តាមដានការកុម្ម៉ង់ផ្ទាល់' : 'Live Order Tracking'}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            <span className="text-slate-600">{isKhmer ? 'រចនាបទ:' : 'Theme:'}</span>
            <ThemeSwitcher size="sm" variant="pill" />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            <span className="text-slate-600">{isKhmer ? 'ប្តូរភាសា:' : 'Language:'}</span>
            <LanguageSwitcher />
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          3. HERO SECTION: ARTISAN COFFEE ROASTERS
      ────────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden py-12 sm:py-20 px-4 sm:px-8 bg-gradient-to-b from-emerald-50/50 via-white to-slate-50 border-b border-slate-200">
        {/* Soft Ambient Glow Atmosphere Behind Hero */}
        <div className="absolute top-1/4 -left-20 w-96 h-96 rounded-full bg-emerald-300/20 blur-3xl pointer-events-none animate-ambient-glow" />
        <div className="absolute top-1/3 -right-20 w-96 h-96 rounded-full bg-amber-300/20 blur-3xl pointer-events-none animate-ambient-glow [animation-delay:4s]" />

        <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text & Call to Actions */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold animate-hero-fade-up-1 shadow-xs hover:scale-105 transition-transform duration-300 select-none">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              <span>{isKhmer ? 'កាហ្វេរសជាតិពិសេសកម្រិតខ្ពស់នៅភ្នំពេញ' : 'Specialty Coffee Roastery in Phnom Penh'}</span>
            </div>

            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight animate-hero-fade-up-2">
              {isKhmer ? (
                <>
                  កាហ្វេលីងថ្មីៗ <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700">
                    ដឹកជញ្ជូនដល់ផ្ទះអ្នក
                  </span>
                </>
              ) : (
                <>
                  Freshly Roasted Coffee, <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700">
                    Delivered to Your Door.
                  </span>
                </>
              )}
            </h2>

            <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal animate-hero-fade-up-3">
              {isKhmer 
                ? 'រសជាតិកាហ្វេពិតៗ ចម្រាញ់ចេញពីគ្រាប់កាហ្វេ Ethiopia Guji និង Mondulkiri លីងផ្ទាល់ក្នុងបរិមាណតិចៗ ដើម្បីរក្សាគុណភាពខ្ពស់បំផុត និងដឹកជញ្ជូនរហ័សទូទាំងភ្នំពេញ។' 
                : 'Single-origin beans ethically sourced from Ethiopian highlands and Mondulkiri, batch-roasted daily in Phnom Penh and handcrafted by artisan baristas.'}
            </p>

            {/* Quick Action CTAs */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2 animate-hero-fade-up-3">
              <a
                href="#menu"
                className="py-3.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm flex items-center gap-2 transition-all shadow-md shadow-emerald-600/25 hover:shadow-xl hover:shadow-emerald-600/35 hover:-translate-y-0.5 active:scale-95 cursor-pointer group btn-shimmer"
              >
                <Bike className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                <span>{isKhmer ? 'កុម្ម៉ង់ដឹកជញ្ជូនឥឡូវនេះ' : 'Order Delivery'}</span>
              </a>

              <a
                href="#menu"
                className="py-3.5 px-6 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-emerald-400 text-slate-800 font-bold text-sm flex items-center gap-2 transition-all shadow-xs hover:shadow-md hover:-translate-y-0.5 active:scale-95 cursor-pointer group btn-shimmer"
              >
                <Store className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform" />
                <span>{isKhmer ? 'មកយកនៅហាង' : 'Store Pickup'}</span>
              </a>
            </div>

            {/* Feature Pills */}
            <div className="pt-6 grid grid-cols-3 gap-3 border-t border-slate-200 text-left animate-hero-fade-up-4">
              <div className="p-2.5 rounded-2xl hover:bg-emerald-50/60 transition-all duration-300">
                <p className="font-mono font-black text-lg sm:text-xl text-emerald-700">30 Min</p>
                <p className="text-[11px] text-slate-500 font-medium">Fast City Delivery</p>
              </div>
              <div className="p-2.5 rounded-2xl hover:bg-emerald-50/60 transition-all duration-300">
                <p className="font-mono font-black text-lg sm:text-xl text-emerald-700">KHQR</p>
                <p className="text-[11px] text-slate-500 font-medium">Bakong / ABA Pay</p>
              </div>
              <div className="p-2.5 rounded-2xl hover:bg-emerald-50/60 transition-all duration-300">
                <p className="font-mono font-black text-lg sm:text-xl text-emerald-700">100%</p>
                <p className="text-[11px] text-slate-500 font-medium">Arabica Specialty</p>
              </div>
            </div>
          </div>

          {/* Right Visual Card Showcase: 100% Dynamic Real Bestseller */}
          <div className="lg:col-span-5 relative animate-hero-card">
            <div className="relative mx-auto max-w-md rounded-3xl overflow-hidden border border-slate-200 shadow-xl bg-white group animate-float-subtle card-shine-hover hover:shadow-2xl transition-all duration-500">
              <img
                src={bestSellerProduct?.imageUrl || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80'}
                alt={bestSellerProduct?.name || 'Artisan Specialty Coffee'}
                className="w-full h-80 sm:h-96 object-cover group-hover:scale-108 transition duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent" />
              
              {/* Floating Badge */}
              <div className="absolute top-4 left-4 p-2 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 text-xs font-bold text-slate-800 flex items-center gap-1.5 shadow-md animate-badge-bounce hover:scale-105 transition-transform select-none">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500 animate-pulse" />
                <span>4.9 / 5.0 ({orders.length > 0 ? `${orders.length * 3}+ orders` : '520+ Reviews'})</span>
              </div>

              {/* Bottom Card Content */}
              <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-white/95 backdrop-blur-xl border border-white/60 flex items-center justify-between shadow-xl group-hover:border-emerald-300/80 transition-all">
                <div className="overflow-hidden pr-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                    {isKhmer ? 'មុខទំនិញលក់ដាច់បំផុតប្រចាំខែ' : 'Bestseller of the Month'}
                  </span>
                  <h4 className="font-black text-sm text-slate-900 truncate">
                    {isKhmer ? (bestSellerProduct?.nameKm || bestSellerProduct?.name) : (bestSellerProduct?.name || 'Artisan Pour Over')}
                  </h4>
                  <p className="text-[11px] text-slate-500 font-mono truncate">
                    {bestSellerProduct?.category || 'Specialty Coffee'}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono font-black text-base text-emerald-700">
                    ${(bestSellerProduct?.price || 4.75).toFixed(2)}
                  </span>
                  <span className="text-[10px] text-slate-500 block font-normal">
                    ≈ {Math.round((bestSellerProduct?.price || 4.75) * currencyRate).toLocaleString()} ៛
                  </span>
                  {bestSellerProduct && (
                    <button
                      type="button"
                      onClick={() => setSelectedProductForModal(bestSellerProduct)}
                      className="mt-1 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition-all cursor-pointer shadow-sm hover:shadow-md hover:scale-105 active:scale-95 btn-shimmer"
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
      <section id="promos" className="py-8 px-4 sm:px-8 border-y border-stone-200/80 bg-stone-50/80">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Promo 1 */}
            <div className="p-4 rounded-2xl bg-white border border-amber-200/80 shadow-xs hover:shadow-lg hover:border-amber-400/80 hover:-translate-y-1.5 transition-all duration-300 flex items-center gap-3 card-shine-hover group cursor-pointer">
              <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-600 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                <Tag className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-amber-700 font-mono">Promo Code: AROMA20</span>
                <h4 className="font-black text-sm text-stone-900 group-hover:text-amber-800 transition-colors">{isKhmer ? 'បញ្ចុះតម្លៃ ២០% លើកដំបូង' : '20% Off First Online Order'}</h4>
                <p className="text-[11px] text-stone-500">Use code at checkout for any specialty coffee</p>
              </div>
            </div>

            {/* Promo 2 */}
            <div className="p-4 rounded-2xl bg-white border border-emerald-200/80 shadow-xs hover:shadow-lg hover:border-emerald-400/80 hover:-translate-y-1.5 transition-all duration-300 flex items-center gap-3 card-shine-hover group cursor-pointer">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                <Bike className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-emerald-700 font-mono">Orders $10+</span>
                <h4 className="font-black text-sm text-stone-900 group-hover:text-emerald-800 transition-colors">{isKhmer ? 'ដឹកជញ្ជូនឥតគិតថ្លៃនៅភ្នំពេញ' : 'Free Delivery in Phnom Penh'}</h4>
                <p className="text-[11px] text-stone-500">Automatically applied on orders over $10.00</p>
              </div>
            </div>

            {/* Promo 3 */}
            <div className="p-4 rounded-2xl bg-white border border-rose-200/80 shadow-xs hover:shadow-lg hover:border-rose-400/80 hover:-translate-y-1.5 transition-all duration-300 flex items-center gap-3 card-shine-hover group cursor-pointer">
              <div className="w-12 h-12 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-600 flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-rose-700 font-mono">Every Tuesday</span>
                <h4 className="font-black text-sm text-stone-900 group-hover:text-rose-800 transition-colors">{isKhmer ? 'ដូរកាហ្វេទឹកដោះគោ Oat ឥតគិតថ្លៃ' : 'Free Oatly Oat Milk Upgrade'}</h4>
                <p className="text-[11px] text-stone-500">Enjoy creamy plant-based goodness on us</p>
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
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1.5">
              <Coffee className="w-4 h-4" />
              <span>{isKhmer ? 'ម៉ឺនុយកាហ្វេ & នំប៉័ង' : 'Artisan Handcrafted Menu'}</span>
            </span>
            <h3 className="text-2xl sm:text-4xl font-black text-stone-900 tracking-tight mt-1">
              {isKhmer ? 'ជ្រើសរើសភេសជ្ជៈដែលអ្នកចូលចិត្ត' : 'Choose Your Daily Brew'}
            </h3>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400 transition-colors" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isKhmer ? 'ស្វែងរកកាហ្វេ, នំ, ឬរសជាតិ...' : 'Search drinks, bakery, roasts...'}
              className="w-full bg-white border border-stone-200 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300 shadow-xs"
            />
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            TUBE COFFEE ORDER FULFILLMENT SWITCHER (DELIVERY VS PICK-UP)
        ────────────────────────────────────────────────────────────── */}
        <div className="mb-8 p-4 sm:p-5 rounded-3xl bg-white border border-slate-200 shadow-sm">
          {/* Segmented 2-Way Tab Switcher */}
          <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-slate-100 border border-slate-200 max-w-md mx-auto">
            <button
              type="button"
              onClick={() => setFulfillmentMode('DELIVERY')}
              className={`py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer active:scale-95 ${
                fulfillmentMode === 'DELIVERY'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 scale-[1.02]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Bike className="w-4 h-4" />
              <span>{isKhmer ? 'ដឹកជញ្ជូន (Delivery)' : 'Delivery'}</span>
            </button>

            <button
              type="button"
              onClick={() => setFulfillmentMode('PICKUP')}
              className={`py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer active:scale-95 ${
                fulfillmentMode === 'PICKUP'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 scale-[1.02]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>{isKhmer ? 'ទៅយកនៅហាង (Pick-up)' : 'Pick-up'}</span>
            </button>
          </div>

          {/* Fulfillment Sub-Detail Strip */}
          <div 
            key={fulfillmentMode}
            className="mt-4 pt-3 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs animate-tab-slide"
          >
            {fulfillmentMode === 'DELIVERY' ? (
              <>
                <div className="flex items-center gap-3 text-stone-700 w-full sm:w-auto">
                  <div className="w-9 h-9 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-stone-900 truncate max-w-md">
                      {isKhmer ? 'ដឹកជញ្ជូនទៅកាន់:' : 'Delivering to:'} <span className="text-amber-700">{currentDeliveryAddress}</span>
                    </p>
                    <p className="text-[11px] text-stone-500 flex items-center gap-1.5 mt-0.5">
                      <Clock className="w-3 h-3 text-emerald-600" />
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
                  className="py-2 px-3.5 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-200 text-amber-800 hover:text-stone-900 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0"
                >
                  <MapPin className="w-3.5 h-3.5 text-amber-600" />
                  <span>{isKhmer ? 'ប្តូរអាសយដ្ឋាន' : 'Change Address'}</span>
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3 text-stone-700 w-full sm:w-auto">
                  <div className="w-9 h-9 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-600 shrink-0">
                    <Store className="w-4 h-4" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-bold text-stone-900 truncate max-w-md">
                      {isKhmer ? 'ទៅយកនៅសាខា:' : 'Pick up at:'} <span className="text-amber-700">{activeBranch?.nameKm || activeBranch?.name}</span>
                    </p>
                    <p className="text-[11px] text-stone-500 flex items-center gap-1.5 mt-0.5">
                      <Sparkles className="w-3 h-3 text-amber-600" />
                      <span>{activeBranch?.address} • <strong className="text-emerald-700">{isKhmer ? 'ឆុងរួចរាល់ក្នុង ~១០ នាទី (មិនបាច់តម្រង់ជួរ)' : 'Ready in ~10 mins (Skip queue)'}</strong></span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsBranchModalOpen(true)}
                  className="py-2 px-3.5 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-200 text-amber-800 hover:text-stone-900 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0"
                >
                  <Store className="w-3.5 h-3.5 text-amber-600" />
                  <span>{isKhmer ? 'ប្តូរសាខា' : 'Change Branch'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Dynamic Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-8 scroll-smooth">
          {dynamicCategories.map((cat) => {
            const isSelected = selectedCategory === cat.id ||
              (cat.id === 'Aroma Signatures' && selectedCategory === 'Tube Signatures') ||
              (cat.id === 'Macchiato' && selectedCategory === 'Machiato');
            const Icon = cat.icon || Coffee;
            const count = cat.id === 'ALL'
              ? products.length
              : products.filter((p) => {
                  if (p.category === cat.id || p.categoryId === cat.id || p.category === cat.name) return true;
                  if (cat.id === 'Aroma Signatures' && (p.category === 'Aroma Signatures' || p.category === 'Tube Signatures')) return true;
                  if (cat.id === 'Macchiato' && (p.category === 'Macchiato' || p.category === 'Machiato')) return true;
                  return false;
                }).length;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`py-2 px-4 rounded-2xl font-bold text-xs whitespace-nowrap flex items-center gap-2 transition-all duration-300 cursor-pointer shrink-0 hover:scale-105 active:scale-95 ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 font-black scale-[1.03]'
                    : 'bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:border-emerald-300 shadow-xs'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 transition-transform duration-300 ${isSelected ? 'scale-110' : ''}`} />
                <span>{isKhmer ? cat.nameKm : cat.name}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full transition-colors duration-200 ${
                  isSelected ? 'bg-emerald-800 text-white font-bold' : 'bg-slate-100 text-slate-600'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center space-y-3 bg-white rounded-3xl border border-slate-200 shadow-xs animate-fade-in">
            <Coffee className="w-10 h-10 mx-auto text-slate-400 opacity-60" />
            <p className="font-bold text-slate-700">
              {isKhmer ? 'រកមិនឃើញមុខទំនិញតាមការស្វែងរកនេះទេ' : 'No items match your search criteria.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('ALL');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-xs hover:bg-emerald-100 cursor-pointer transition-all active:scale-95"
            >
              {isKhmer ? 'បង្ហាញមុខទំនិញទាំងអស់' : 'Show All Items'}
            </button>
          </div>
        ) : (
          <div 
            key={`${selectedCategory}-${searchQuery}`}
            className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 lg:gap-6"
          >
            {filteredProducts.map((product, idx) => {
              const riel = Math.round((product.price || 0) * currencyRate).toLocaleString();
              const isOutOfStock = (product.stock !== undefined && product.stock <= 0) || product.isAutoDisabled;
              const isLowStock = !isOutOfStock && product.stock !== undefined && product.stock <= 5;
              const staggerDelay = `${Math.min(idx * 35, 350)}ms`;

              return (
                <div
                  key={product.id}
                  style={{ animationDelay: staggerDelay }}
                  className={`animate-card-in rounded-3xl bg-white border border-slate-200 overflow-hidden flex flex-col justify-between group hover:border-emerald-400 hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 ease-out shadow-xs card-shine-hover ${
                    isOutOfStock ? 'opacity-70 grayscale-20' : ''
                  }`}
                >
                  {/* Image Container */}
                  <div className="relative h-36 sm:h-44 md:h-48 w-full overflow-hidden bg-slate-50 flex items-center justify-center shrink-0">
                    <img
                      src={product.imageUrl || 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=500&q=80'}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/20 via-transparent to-transparent group-hover:opacity-40 transition-opacity duration-300" />

                    {/* Category Tag */}
                    <span className="absolute top-2 sm:top-3 left-2 sm:left-3 px-2 sm:px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider bg-white/95 backdrop-blur-md text-emerald-800 border border-slate-200 shadow-xs group-hover:bg-white group-hover:border-emerald-300 transition-colors">
                      {isKhmer ? (product.categoryKm || product.category) : product.category}
                    </span>

                    {/* Star Rating Badge */}
                    <div className="absolute bottom-2 sm:bottom-3 left-2 sm:left-3 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-md text-[10px] font-bold text-slate-800 border border-slate-200 flex items-center gap-1 shadow-xs group-hover:shadow-sm transition-all">
                      <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-500" />
                      <span>{product.rating || '4.5'}</span>
                    </div>

                    {/* Stock status badges */}
                    {isOutOfStock ? (
                      <span className="absolute top-2 sm:top-3 right-2 sm:right-3 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-black bg-slate-100 text-slate-500 border border-slate-300 backdrop-blur-md">
                        {isKhmer ? 'អស់ពីស្តុក' : 'Sold Out'}
                      </span>
                    ) : isLowStock ? (
                      <span className="absolute top-2 sm:top-3 right-2 sm:right-3 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 backdrop-blur-md animate-pulse">
                        {isKhmer ? `សល់ ${product.stock}` : `${product.stock} left`}
                      </span>
                    ) : null}
                  </div>

                  {/* Body Content */}
                  <div className="p-3 sm:p-4.5 flex-1 flex flex-col justify-between space-y-2.5 sm:space-y-3">
                    <div>
                      <h4 className="font-bold text-xs sm:text-base text-slate-900 group-hover:text-emerald-700 transition leading-snug line-clamp-1 sm:line-clamp-2 min-h-[1.25rem] sm:min-h-[2.75rem]">
                        {isKhmer ? (product.nameKm || product.name) : product.name}
                      </h4>
                      <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate mt-0.5">
                        {product.subtitle || (isKhmer ? 'កាហ្វេឈ្ងុយពិសេស' : 'with Chocolate')}
                      </p>
                      {isKhmer && product.nameKm && product.nameKm !== product.name && (
                        <p className="text-[10px] text-slate-400 font-medium truncate">{product.name}</p>
                      )}
                      {product.description && (
                        <p className="hidden sm:block text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed font-normal min-h-[2.5rem]">
                          {product.description}
                        </p>
                      )}
                    </div>

                    {/* Price & Action Button */}
                    <div className="pt-2 sm:pt-3 border-t border-slate-100 flex items-center justify-between gap-1 sm:gap-2 shrink-0">
                      <div className="min-w-0">
                        <span className="font-mono text-sm sm:text-lg font-black text-emerald-700 block truncate group-hover:text-emerald-600 transition-colors">
                          ${(product.price || 0).toFixed(2)}
                        </span>
                        <span className="text-[9px] sm:text-[10px] text-slate-500 block font-normal leading-none mt-0.5 truncate">
                          ≈ {riel} ៛
                        </span>
                      </div>

                      {isOutOfStock ? (
                        <button
                          type="button"
                          disabled
                          className="py-1.5 sm:py-2 px-2.5 sm:px-3.5 rounded-xl bg-slate-100 text-slate-400 font-bold text-[11px] sm:text-xs cursor-not-allowed shrink-0"
                        >
                          {isKhmer ? 'អស់' : 'Sold'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedProductForModal(product)}
                          className="py-2 px-3 sm:px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] sm:text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm hover:shadow-md hover:shadow-emerald-600/30 active:scale-95 group-hover:scale-105 shrink-0 whitespace-nowrap btn-shimmer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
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
      <section id="roastery" className="py-16 px-4 sm:px-8 bg-stone-50/80 border-t border-stone-200/80">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>{isKhmer ? 'រឿងរ៉ាវរោងកាហ្វេ' : 'The Roasting Philosophy'}</span>
            </span>
            <h3 className="text-2xl sm:text-4xl font-black text-stone-900 tracking-tight leading-tight">
              {isKhmer 
                ? 'ពីចំការកាហ្វេរហូតដល់កែវរបស់អ្នក' 
                : 'From Farm to Your Cup, Handcrafted with Passion.'}
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              {isKhmer
                ? 'យើងជ្រើសរើសតែគ្រាប់កាហ្វេ Arabica លំដាប់ថ្នាក់ Specialty ដែលដាំដុះលើដីភ្នំខ្ពស់ៗពីប្រទេសអេត្យូពី កូឡុំប៊ី និងខេត្តមណ្ឌលគិរី។ គ្រាប់កាហ្វេទាំងអស់ត្រូវបានលីងក្នុងរោងចក្រផ្ទាល់ខ្លួននៅភ្នំពេញក្នុងបរិមាណតិចតួច (Micro-Batch) ដើម្បីផ្តល់នូវក្លិនឈ្ងុយ និងរសជាតិផ្អែមធម្មជាតិនៃផ្លែឈើ។'
                : 'At Aroma Coffee Roastery, every batch of coffee is meticulously roasted in our BKK1 flagship roastery using eco-friendly fluid-bed roasters. We partner directly with organic coffee farmers to ensure direct trade, equitable wages, and exceptional bean profiles.'}
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-3.5 rounded-2xl bg-white border border-stone-200 shadow-xs">
                <p className="font-black text-sm text-amber-600">Ethically Sourced</p>
                <p className="text-[11px] text-stone-500 mt-0.5">100% Direct Trade with Farmers</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-white border border-stone-200 shadow-xs hover:shadow-md hover:border-emerald-300 hover:-translate-y-1 transition-all duration-300 card-shine-hover">
                <p className="font-black text-sm text-emerald-600">Fresh Roasted</p>
                <p className="text-[11px] text-stone-500 mt-0.5">Micro-batch roasted within 48 hours</p>
              </div>
            </div>
          </div>

          <div className="relative group overflow-hidden rounded-3xl border border-stone-200 shadow-xl card-shine-hover">
            <img
              src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80"
              alt="Coffee Roastery Machine"
              className="object-cover w-full h-80 sm:h-96 group-hover:scale-105 transition-transform duration-700 ease-out"
            />
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          7. CAFE LOCATIONS & HOURS
      ────────────────────────────────────────────────────────────── */}
      <section id="locations" className="py-16 px-4 sm:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
            {isKhmer ? 'សាខាហាងរបស់យើង' : 'Visit Our Roasteries'}
          </span>
          <h3 className="text-2xl sm:text-4xl font-black text-stone-900 tracking-tight">
            {isKhmer ? 'ទីតាំងហាង Aroma Coffee នៅភ្នំពេញ' : 'Store Locations & Open Hours'}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs hover:shadow-lg hover:border-amber-300 hover:-translate-y-1.5 transition-all duration-300 card-shine-hover group space-y-3 cursor-pointer">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
              <Store className="w-5 h-5" />
            </div>
            <h4 className="font-black text-base text-stone-900 group-hover:text-amber-800 transition-colors">{storeName} Flagship</h4>
            <p className="text-xs text-stone-600">{storeAddress}</p>
            <div className="pt-2 text-xs font-mono space-y-1 text-stone-700">
              <p className="text-emerald-700 font-bold">Open Daily: 6:30 AM - 9:00 PM</p>
              <p className="text-stone-500">Tel: {storePhone}</p>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs hover:shadow-lg hover:border-cyan-300 hover:-translate-y-1.5 transition-all duration-300 card-shine-hover group space-y-3 cursor-pointer">
            <div className="w-10 h-10 rounded-2xl bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-600 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
              <Store className="w-5 h-5" />
            </div>
            <h4 className="font-black text-base text-stone-900 group-hover:text-cyan-800 transition-colors">Riverside Café</h4>
            <p className="text-xs text-stone-600">#118, Preah Sisowath Quay, Daun Penh, Phnom Penh</p>
            <div className="pt-2 text-xs font-mono space-y-1 text-stone-700">
              <p className="text-emerald-700 font-bold">Open Daily: 7:00 AM - 10:00 PM</p>
              <p className="text-stone-500">Tel: +855 23 999 882</p>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-stone-200/80 shadow-xs hover:shadow-lg hover:border-rose-300 hover:-translate-y-1.5 transition-all duration-300 card-shine-hover group space-y-3 cursor-pointer">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
              <Store className="w-5 h-5" />
            </div>
            <h4 className="font-black text-base text-stone-900 group-hover:text-rose-800 transition-colors">TK Avenue Roastery</h4>
            <p className="text-xs text-stone-600">TK Avenue Mall, Street 315, Tuol Kork, Phnom Penh</p>
            <div className="pt-2 text-xs font-mono space-y-1 text-stone-700">
              <p className="text-emerald-700 font-bold">Open Daily: 7:00 AM - 8:30 PM</p>
              <p className="text-stone-500">Tel: +855 23 999 883</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          8. DYNAMIC SLIDESHOW FOOTER & LIVE MARQUEE SHOWCASE
      ────────────────────────────────────────────────────────────── */}
      <section className="pt-16 pb-6 px-4 sm:px-8 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto space-y-12">
          
          {/* 8A. DYNAMIC ROASTERY & MOMENTS SLIDESHOW (Only rendered when dynamic slides exist) */}
          {footerSlides && footerSlides.length > 0 && footerSlides[footerSlideIndex] && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold tracking-widest uppercase text-amber-700 font-mono flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>{isKhmer ? 'វិចិត្រសាល & សកម្មភាពផ្ទាល់' : 'Artisan Highlights & Story'}</span>
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
                    {isKhmer ? 'បទពិសោធន៍កាហ្វេសិល្បៈរបស់ Aroma' : 'The Aroma Coffee Roastery Experience'}
                  </h3>
                </div>

                {/* Slide Counter & Playback Indicator */}
                <div className="hidden sm:flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-amber-800 bg-amber-50 px-3 py-1 rounded-xl border border-amber-200">
                    0{footerSlideIndex + 1} / 0{footerSlides.length}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handlePrevFooterSlide}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-amber-500 hover:text-white border border-slate-200 text-slate-700 transition cursor-pointer shadow-xs"
                      title="Previous Slide"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextFooterSlide}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-amber-500 hover:text-white border border-slate-200 text-slate-700 transition cursor-pointer shadow-xs"
                      title="Next Slide"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Main Interactive Slide Display */}
              <div 
                className="relative w-full h-[360px] sm:h-[420px] md:h-[480px] rounded-3xl overflow-hidden border border-slate-200 shadow-xl group select-none"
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
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/75 to-transparent" />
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

                    <span className="sm:hidden text-xs font-mono font-bold text-amber-300 bg-slate-950/80 px-2.5 py-1 rounded-xl border border-slate-800">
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
                    <p className="text-xs sm:text-sm md:text-base text-slate-200 font-medium leading-relaxed max-w-xl">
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
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-2xl bg-slate-950/70 hover:bg-amber-500 text-slate-200 hover:text-white border border-slate-700/80 backdrop-blur-md flex items-center justify-center transition cursor-pointer opacity-0 group-hover:opacity-100 shadow-xl"
                    title="Previous"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextFooterSlide}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-2xl bg-slate-950/70 hover:bg-amber-500 text-slate-200 hover:text-white border border-slate-700/80 backdrop-blur-md flex items-center justify-center transition cursor-pointer opacity-0 group-hover:opacity-100 shadow-xl"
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
                            : 'w-2 bg-slate-400 hover:bg-slate-200'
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
          <div className="overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 py-3 relative select-none">
            <div className="flex items-center gap-8 whitespace-nowrap animate-marquee font-mono text-xs text-slate-700 font-bold">
              {(appFooterConfig?.tickerItems && appFooterConfig.tickerItems.length > 0
                ? appFooterConfig.tickerItems
                : [
                    { id: '1', icon: '☕', text: 'Fresh Micro-Batch Roasted Daily in BKK1', textKm: 'កាហ្វេលីងថ្មីៗប្រចាំថ្ងៃនៅបឹងកេងកង ១', color: 'text-amber-700' },
                    { id: '2', icon: '🛵', text: '20-30m Express Phnom Penh Delivery', textKm: 'ដឹកជញ្ជូនរហ័ស ២០-៣០ នាទីក្នុងភ្នំពេញ', color: 'text-emerald-700' },
                    { id: '3', icon: '⚡', text: 'Instant NBC Bakong KHQR Checkout', textKm: 'ទូទាត់ប្រាក់ភ្លាមៗតាមបាគង KHQR', color: 'text-sky-700' },
                    { id: '4', icon: '🥐', text: 'French Normandy Butter Pastries Baked 6:30 AM', textKm: 'នំ Croissant ប័រធម្មជាតិដុតក្តៅៗ ៦:៣០ ព្រឹក', color: 'text-amber-800' },
                    { id: '5', icon: '⭐', text: 'Earn 1 VIP Point per $1 with Aroma Club', textKm: 'សន្សំ ១ ពិន្ទុរាល់ចំណាយ ១ ដុល្លារ', color: 'text-purple-700' },
                    { id: '6', icon: '🌾', text: '100% Single Origin Arabica Beans', textKm: 'គ្រាប់កាហ្វេអារ៉ាប៊ីកាគុណភាពខ្ពស់ 100%', color: 'text-emerald-800' }
                  ]
              ).map((item, idx) => (
                <React.Fragment key={item.id || idx}>
                  <span className={`flex items-center gap-2 ${item.color || 'text-amber-700'}`}>
                    <span>{item.icon || '☕'}</span>
                    <span>{isKhmer ? (item.textKm || item.text) : item.text}</span>
                  </span>
                  <span className="text-slate-300">•</span>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* 8C. COMPREHENSIVE 4-COLUMN RICH MODERN FOOTER */}
          <div className="pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 text-xs">
            {/* Column 1: Roastery Identity & Live Store Hours */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-white font-black shadow-md text-lg">
                  ☕
                </div>
                <div>
                  <h4 className="font-black text-base text-slate-900">{storeName}</h4>
                  <p className="text-[11px] text-amber-700 font-medium">{storeNameKm} • {storeTagline}</p>
                </div>
              </div>
              <p className="text-slate-600 leading-relaxed text-[11px]">
                {isKhmer 
                  ? (appFooterConfig?.aboutKm || 'រោងម៉ាស៊ីនកាហ្វេសិល្បៈ និងហាងកាហ្វេពិសេសនៅរាជធានីភ្នំពេញ ផ្តល់ជូននូវរសជាតិកាហ្វេពិតៗ ឆុងស្រស់ៗ និងនំប៉័ងដុតរាល់ព្រឹក។')
                  : (appFooterConfig?.aboutEn || 'Specialty coffee roastery and artisan bakery in Phnom Penh, crafting direct farm-to-cup coffee and authentic French pastries.')}
              </p>
              <div className="space-y-2 pt-1 text-slate-700">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span className="text-[11px] text-slate-600">{appFooterConfig?.contactAddress || storeAddress}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                  <a href={`tel:${appFooterConfig?.contactPhone || storePhone}`} className="text-[11px] text-slate-600 hover:text-amber-800 transition font-mono">
                    {appFooterConfig?.contactPhone || storePhone}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-sky-600 shrink-0" />
                  <span className="text-[11px] font-mono text-emerald-700 font-bold">
                    {isKhmer 
                      ? (appFooterConfig?.openingHoursKm || appFooterConfig?.openingHours || 'បើកជារៀងរាល់ថ្ងៃ: ៦:៣០ ព្រឹក - ៩:០០ យប់') 
                      : (appFooterConfig?.openingHours || 'Open Daily: 6:30 AM - 9:00 PM')}
                  </span>
                </div>
              </div>
            </div>

            {/* Column 2: Quick Links & Menu Categories */}
            <div className="space-y-3">
              <h4 className="font-black text-sm text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-2">
                {isKhmer ? 'ម៉ឺនុយ & ឆានែល' : 'Menu & Channels'}
              </h4>
              <ul className="space-y-2 text-slate-600 text-[11px] font-medium">
                <li>
                  <a href="#menu" className="hover:text-amber-700 transition flex items-center gap-1.5">
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                    <span>Specialty Hot & Iced Coffee</span>
                  </a>
                </li>
                <li>
                  <a href="#menu" className="hover:text-amber-700 transition flex items-center gap-1.5">
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                    <span>Nitro Cold Brew & Drip Bar</span>
                  </a>
                </li>
                <li>
                  <a href="#menu" className="hover:text-amber-700 transition flex items-center gap-1.5">
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                    <span>French Butter Croissants & Pastries</span>
                  </a>
                </li>
                <li>
                  <a href="#locations" className="hover:text-amber-700 transition flex items-center gap-1.5">
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                    <span>Store Locations & Branches</span>
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsTrackerOpen(true)}
                    className="hover:text-amber-700 transition flex items-center gap-1.5 cursor-pointer text-left"
                  >
                    <ChevronRight className="w-3 h-3 text-amber-600" />
                    <span className="text-amber-700 font-bold">{isKhmer ? 'តាមដានការកុម្ម៉ង់ផ្ទាល់' : 'Live Order Tracking'}</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Dynamic Cafe Reel / Instagram Photo Grid */}
            <div className="space-y-3">
              <h4 className="font-black text-sm text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-2 flex items-center justify-between">
                <span>{isKhmer ? 'វិចិត្រសាលកាហ្វេ' : 'Roastery Moments'}</span>
                <span className="text-[10px] text-amber-700 lowercase font-mono">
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
                    className="relative aspect-square rounded-xl overflow-hidden group/pic border border-slate-200 bg-slate-100 shadow-xs"
                  >
                    <img 
                      src={photo.url} 
                      alt={photo.label}
                      className="w-full h-full object-cover group-hover/pic:scale-115 transition-transform duration-500" 
                    />
                    <div className="absolute inset-0 bg-slate-950/30 opacity-0 group-hover/pic:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] font-bold">
                      <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-slate-500">
                Tag #AromaCoffeeRoastery to be featured on our official channel.
              </p>
            </div>

            {/* Column 4: Aroma Coffee Club VIP Newsletter */}
            <div className="space-y-3">
              <h4 className="font-black text-sm text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-2">
                {isKhmer ? 'សមាជិក AROMA VIP CLUB' : 'Join Coffee Club'}
              </h4>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {isKhmer 
                  ? 'ចុះឈ្មោះដើម្បីទទួលបាន 50 ពិន្ទុភ្លាមៗ ព្រមទាំងការជូនដំណឹងអំពីប្រូម៉ូសិន និងគ្រាប់កាហ្វេពិសេសថ្មីៗ។' 
                  : 'Subscribe for 50 bonus reward points, exclusive secret menu tastings, and member flash drops.'}
              </p>

              {isSubscribedNewsletter ? (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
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
                      className="w-full py-2.5 pl-3.5 pr-10 rounded-xl bg-white border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:border-amber-500 transition shadow-xs"
                    />
                    <button
                      type="submit"
                      className="absolute right-1.5 top-1.5 p-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-white font-bold transition cursor-pointer"
                      title="Subscribe"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-500 block">
                    No spam ever. 1-click unsubscribe anytime.
                  </span>
                </form>
              )}

              {/* Supported Payment Badges */}
              <div className="pt-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                  Accepted Payments
                </span>
                <div className="flex items-center flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 font-mono text-[9px] font-black">
                    Bakong KHQR
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 font-mono text-[9px] font-bold">
                    ABA PAY
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-[9px] font-bold">
                    WING
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 font-mono text-[9px] font-bold">
                    VISA / MC
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-mono text-[9px] font-bold">
                    Cash (COD)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Copyright & Back to Top Strip */}
          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <p className="text-center sm:text-left">
              © {new Date().getFullYear()} {storeName} ({storeNameKm}). All Rights Reserved. Phnom Penh, Cambodia.
            </p>

            <div className="flex items-center gap-4">
              <a href="/privacy" className="hover:text-amber-700 underline underline-offset-2 transition cursor-pointer">
                {isKhmer ? 'គោលការណ៍ឯកជនភាព' : 'Privacy Policy'}
              </a>
              <span>•</span>
              <a href="/terms" className="hover:text-amber-700 underline underline-offset-2 transition cursor-pointer">
                {isKhmer ? 'លក្ខខណ្ឌប្រើប្រាស់' : 'Terms of Service'}
              </a>
              <span>•</span>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="flex items-center gap-1 text-slate-500 hover:text-amber-700 transition cursor-pointer font-bold"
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
            className="w-full py-3.5 px-5 rounded-3xl bg-emerald-600 hover:bg-emerald-500 text-white font-black flex items-center justify-between shadow-2xl shadow-emerald-950/20 border border-emerald-400 transition-all cursor-pointer active:scale-95 group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white text-emerald-800 flex items-center justify-center font-black text-sm shadow">
                {totalCartCount}
              </div>
              <div className="text-left leading-tight">
                <p className="text-[10px] uppercase tracking-wider text-emerald-100 font-extrabold flex items-center gap-1">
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
            <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider bg-white/20 group-hover:bg-white/30 px-3.5 py-2 rounded-2xl transition">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in font-sans">
          <div 
            className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xl p-6 space-y-5 animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-900">
                    {isKhmer ? 'ជ្រើសរើសសាខា Aroma Coffee' : 'Select Aroma Coffee Outlet'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isKhmer ? 'ទៅយកកាហ្វេភ្លាមៗ មិនបាច់រង់ចាំតម្រង់ជួរ' : 'Pick up quickly without waiting in line'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsBranchModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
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
                        ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-400/20 shadow-sm'
                        : 'bg-slate-50/70 border-slate-200 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-slate-900">
                          {isKhmer ? b.nameKm : b.name}
                        </h4>
                        {isSelected && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span>{b.address}</span>
                      </p>
                      <p className="text-[11px] text-slate-500 flex items-center gap-2">
                        <span>🕒 {b.hours}</span>
                        <span>•</span>
                        <span className="text-emerald-700 font-bold">⚡ Ready in {b.readyTime}</span>
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-mono font-bold text-amber-700 block">
                        {b.distance}
                      </span>
                      <button
                        type="button"
                        className={`mt-2 py-1.5 px-3 rounded-xl text-xs font-bold transition ${
                          isSelected
                            ? 'bg-amber-500 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in font-sans">
          <div 
            className="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xl p-6 space-y-5 animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-900">
                    {isKhmer ? 'ប្តូរទីតាំងដឹកជញ្ជូន' : 'Set Delivery Address'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isKhmer ? 'ដឹកជញ្ជូនរហ័សទូទាំងរាជធានីភ្នំពេញ' : 'Fast door-to-door courier across Phnom Penh'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddressModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Hardware Live GPS Quick Pin */}
            <button
              type="button"
              onClick={handleUseLiveGps}
              disabled={isLocatingGps}
              className="w-full py-3 px-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-xs active:scale-95"
            >
              <LocateFixed className={`w-4 h-4 ${isLocatingGps ? 'animate-spin' : ''}`} />
              <span>
                {isLocatingGps
                  ? (isKhmer ? 'កំពុងស្វែងរកទីតាំងបច្ចុប្បន្ន...' : 'Finding Current Location...')
                  : (isKhmer ? '📍 ប្រើប្រាស់ទីតាំងបច្ចុប្បន្ន' : '📍 Use Current Location')}
              </span>
            </button>

            {/* Quick District Pills */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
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
                        ? 'bg-amber-500 text-white font-black shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Street Address Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                {isKhmer ? 'ឬបញ្ចូលអាសយដ្ឋានលម្អិត:' : 'Or enter exact street/building details:'}
              </label>
              <input
                type="text"
                value={addressInputText}
                onChange={(e) => setAddressInputText(e.target.value)}
                placeholder="e.g. #45, St. 288, Sangkat Boeng Keng Kang 1, Phnom Penh"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddressModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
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
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-black text-xs shadow-xs"
              >
                {isKhmer ? 'រក្សាទុក' : 'Save Address'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Sticky Bottom Cart Pill for Mobile Phones */}
      {totalCartCount > 0 && (
        <div className="sm:hidden fixed bottom-4 left-4 right-4 z-40 animate-bounce-subtle">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm flex items-center justify-between shadow-xl shadow-emerald-950/20 active:scale-98 transition border border-emerald-400"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white text-emerald-800 flex items-center justify-center shadow-xs">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <span className="font-bold">{isKhmer ? 'កន្ត្រកកាហ្វេ' : 'View Bag'}</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-800 text-white font-mono text-xs font-black">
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

