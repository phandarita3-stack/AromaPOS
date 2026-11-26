import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { StoreLogo } from '../common/StoreLogo';
import { 
  Search, 
  Coffee, 
  Flame, 
  Snowflake, 
  Croissant, 
  Sparkles, 
  CupSoda, 
  Utensils,
  Apple,
  Milk,
  Heart,
  Award,
  Plus, 
  Minus, 
  Trash2, 
  ShoppingBag, 
  Receipt, 
  CreditCard, 
  AlertTriangle,
  FileEdit,
  ArrowRight,
  SlidersHorizontal,
  XCircle,
  Phone,
  QrCode,
  Coins,
  CheckCircle2,
  FolderPlus,
  Minimize2,
  Tv,
  Lock,
  Unlock,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Copy,
  X
} from 'lucide-react';
import { CheckoutModal } from './CheckoutModal';
import { ReceiptModal } from './ReceiptModal';
import { ProductModifierModal } from './ProductModifierModal';
import { CategoryModal } from './CategoryModal';

export const PosTerminal = () => {
  const {
    products,
    cart,
    addToCart,
    duplicateCartItem,
    updateCartQuantity,
    updateItemNotes,
    removeFromCart,
    voidCartItem,
    clearCart,
    orderType,
    setOrderType,
    customerName,
    setCustomerName,
    buzzerNumber,
    setBuzzerNumber,
    isMorningComboActive,
    setIsMorningComboActive,
    isHappyHourActive,
    setIsHappyHourActive,
    isRedeemingFreeStampDrink,
    setIsRedeemingFreeStampDrink,
    discountPercent,
    setDiscountPercent,
    setAuthorizedDiscount,
    isCashier,
    customers,
    linkedCustomer,
    appliedPoints,
    linkCustomer,
    unlinkCustomer,
    applyLoyaltyPoints,
    cartTotals,
    categories,
    isPosFocusMode,
    setIsPosFocusMode,
    isCustomerPreviewOpen,
    setIsCustomerPreviewOpen,
    openCustomerDisplayWindow,
    lockScreen,
    user,
    activeShift,
    openShiftModal,
    showToast,
    storeInfo,
    orders = [],
    setReceiptModalOrder
  } = useApp();

  const { t, language, setLanguage, isKhmer, formatKHR, formatUSD } = useLanguage();

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [customerPhoneQuery, setCustomerPhoneQuery] = useState('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [modifyingProduct, setModifyingProduct] = useState(null);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteInput, setNoteInput] = useState('');
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);
  const [isTablePickerOpen, setIsTablePickerOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Horizontal Category Scroll states & refs
  const categoryScrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);
  const hasMovedRef = useRef(false);

  const checkScrollability = useCallback(() => {
    const el = categoryScrollRef.current;
    if (!el) return;
    const hasLeft = el.scrollLeft > 6;
    const hasRight = el.scrollLeft + el.clientWidth < el.scrollWidth - 6;
    setCanScrollLeft(hasLeft);
    setCanScrollRight(hasRight);
  }, []);

  useEffect(() => {
    const el = categoryScrollRef.current;
    if (!el) return;

    checkScrollability();

    // Natural wheel to horizontal scroll listener with passive: false so page doesn't scroll vertically
    const handleWheel = (e) => {
      if (el.scrollWidth > el.clientWidth) {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX) || Math.abs(e.deltaX) > 0) {
          e.preventDefault();
          const delta = e.deltaX !== 0 ? e.deltaX : e.deltaY;
          el.scrollLeft += delta * 1.2;
          checkScrollability();
        }
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        checkScrollability();
      });
      ro.observe(el);
    }
    window.addEventListener('resize', checkScrollability);

    return () => {
      el.removeEventListener('wheel', handleWheel);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', checkScrollability);
    };
  }, [checkScrollability, categories]);

  const scrollCategories = (direction) => {
    const el = categoryScrollRef.current;
    if (!el) return;
    const amount = direction === 'left' ? -240 : 240;
    el.scrollBy({ left: amount, behavior: 'smooth' });
    setTimeout(checkScrollability, 350);
  };

  const handleMouseDown = (e) => {
    const el = categoryScrollRef.current;
    if (!el) return;
    isDraggingRef.current = true;
    hasMovedRef.current = false;
    startXRef.current = e.pageX - el.offsetLeft;
    scrollLeftRef.current = el.scrollLeft;
  };

  const handleMouseMove = (e) => {
    if (!isDraggingRef.current) return;
    const el = categoryScrollRef.current;
    if (!el) return;
    const x = e.pageX - el.offsetLeft;
    const walk = (x - startXRef.current) * 1.3;
    if (Math.abs(walk) > 5) {
      hasMovedRef.current = true;
    }
    el.scrollLeft = scrollLeftRef.current - walk;
    checkScrollability();
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  const handleCategoryClick = (catId) => {
    if (hasMovedRef.current) {
      hasMovedRef.current = false;
      return;
    }
    setSelectedCategory(catId);
  };

  const handleNewCategoryClick = () => {
    if (hasMovedRef.current) {
      hasMovedRef.current = false;
      return;
    }
    setIsCategoryModalOpen(true);
  };

  // Category Icon mapper
  const getCategoryIcon = (iconName) => {
    switch (iconName) {
      case 'Flame': return <Flame className="w-4 h-4" />;
      case 'Snowflake': return <Snowflake className="w-4 h-4" />;
      case 'Croissant': return <Croissant className="w-4 h-4" />;
      case 'Sparkles': return <Sparkles className="w-4 h-4" />;
      case 'CupSoda': return <CupSoda className="w-4 h-4" />;
      case 'Utensils': return <Utensils className="w-4 h-4" />;
      case 'Apple': return <Apple className="w-4 h-4" />;
      case 'Milk': return <Milk className="w-4 h-4" />;
      case 'Heart': return <Heart className="w-4 h-4" />;
      case 'Award': return <Award className="w-4 h-4" />;
      default: return <Coffee className="w-4 h-4" />;
    }
  };

  // Filtered products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory =
        selectedCategory === 'all' || p.category === selectedCategory;
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.nameKm && p.nameKm.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.sku && p.sku.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const handleProductClick = (product) => {
    if (!activeShift) {
      showToast(
        isKhmer ? 'សូមបើកហាង/វេនជាមុនសិន មុនពេលចាប់ផ្តើមលក់' : 'Store is closed. Please open store first before making a sale.',
        'warning'
      );
      openShiftModal('OPEN');
      return;
    }

    if (product.isAutoDisabled || product.stock <= 0) return;

    // For drinks, open modifier modal for customization options (size, sweetness, ice, milk, shots)
    if (
      product.category === 'Hot Coffee' || 
      product.category === 'Iced Coffee' || 
      product.category === 'Specialty' ||
      (product.category && product.category.toLowerCase().includes('tea'))
    ) {
      setModifyingProduct(product);
    } else {
      addToCart(product);
    }
  };

  const handleQuickAdd = (e, product) => {
    e.stopPropagation();
    if (!activeShift) {
      showToast(
        isKhmer ? 'សូមបើកហាង/វេនជាមុនសិន មុនពេលចាប់ផ្តើមលក់' : 'Store is closed. Please open store first before making a sale.',
        'warning'
      );
      openShiftModal('OPEN');
      return;
    }
    if (product.isAutoDisabled || product.stock <= 0) return;
    addToCart(product);
  };

  const handleConfirmModifiers = (customized) => {
    if (!activeShift) {
      showToast(
        isKhmer ? 'សូមបើកហាង/វេនជាមុនសិន មុនពេលចាប់ផ្តើមលក់' : 'Store is closed. Please open store first before making a sale.',
        'warning'
      );
      openShiftModal('OPEN');
      return;
    }
    addToCart(customized.product, customized);
  };

  const handleOpenNoteModal = (item) => {
    setEditingNoteId(item.cartItemId);
    setNoteInput(item.notes || '');
  };

  const handleSaveNote = (cartItemId) => {
    updateItemNotes(cartItemId, noteInput.trim());
    setEditingNoteId(null);
  };

  const handleLinkCustomerSubmit = (e) => {
    if (e) e.preventDefault();
    if (!customerPhoneQuery.trim()) return;
    linkCustomer(customerPhoneQuery.trim());
    setCustomerPhoneQuery('');
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#ececec] text-slate-800 select-none font-sans">
      {/* Top Bar: Categories Navigation (Coffee, Cake, etc.) + Terminal Info */}
      <div className="bg-white border-b border-slate-300 px-4 py-2 flex items-center justify-between shrink-0 shadow-xs">
        {/* Left / Center: Large Touch Category Tabs (matching the photo: "Coffee", "Cake", etc.) */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-1 flex-1 min-w-0 pr-3">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const displayName = isKhmer && cat.nameKm ? cat.nameKm : cat.name;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.id)}
                className={`px-4 sm:px-6 py-2 rounded-lg font-black transition-all cursor-pointer whitespace-nowrap text-sm sm:text-base border-2 ${
                  isSelected
                    ? 'bg-[#78350f] text-white border-[#59260b] shadow-md scale-102'
                    : 'bg-white text-stone-700 hover:text-[#78350f] hover:bg-amber-50 border-slate-300'
                }`}
                style={{
                  fontFamily: 'Outfit, var(--font-heading), serif',
                }}
              >
                {displayName}
              </button>
            );
          })}

          {/* Quick search input */}
          <div className="relative min-w-[140px] max-w-[200px] ml-2">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isKhmer ? 'ស្វែងរក...' : 'Search...'}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-8 pr-6 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-amber-600 font-sans"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Right Corner: Terminal Timestamp & Status (matching photo top right) */}
        <div className="flex items-center gap-3 shrink-0 text-right font-mono text-xs">
          <div>
            <span className="text-red-700 font-black block text-xs">
              {currentTime.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
            <span className="text-blue-800 font-bold text-[11px] block">
              {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
          {activeShift && (
            <span className="hidden md:inline-block px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-[10px]">
              {activeShift.staffName}
            </span>
          )}
        </div>
      </div>

      {/* Main Work Area: Left Touch Product Grid + Right Thermal Receipt Bill */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side: Product Grid with Number Badges & Brown Price Ribbons */}
        <div className="flex-1 flex flex-col bg-[#e5e7eb] overflow-hidden min-w-0">
          <div className="flex-1 overflow-y-auto p-2 sm:p-3">
            {filteredProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-500 bg-white rounded-lg border border-slate-300">
                <Coffee className="w-12 h-12 text-slate-400 mb-2" />
                <p className="text-sm font-bold text-slate-700">
                  {isKhmer ? 'មិនមានទំនិញក្នុងប្រភេទនេះទេ' : 'No items found in this category'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-2.5">
                {filteredProducts.map((product, idx) => {
                  const inCartItem = cart.find((c) => c.product.id === product.id);
                  const inCartCount = inCartItem ? inCartItem.quantity : 0;
                  const displayName = isKhmer && product.nameKm ? product.nameKm : product.name;

                  return (
                    <div
                      key={product.id}
                      onClick={() => handleProductClick(product)}
                      className="group relative bg-white border-2 border-slate-300 hover:border-[#78350f] rounded-lg shadow-xs hover:shadow-md transition flex flex-col justify-between overflow-hidden cursor-pointer active:scale-95 select-none aspect-square sm:aspect-auto sm:h-36"
                    >
                      {/* Top-Left: Red/Black Item Index Number Badge (matching reference photo!) */}
                      <div className="absolute top-1 left-1 z-10 w-5 h-5 rounded bg-white/95 border border-slate-300 text-red-600 font-black text-[11px] flex items-center justify-center shadow-xs">
                        {idx + 1}
                      </div>

                      {/* Top-Right: In-Cart Count Bubble */}
                      {inCartCount > 0 && (
                        <div className="absolute top-1 right-1 z-10 w-6 h-6 rounded-full bg-emerald-600 text-white font-black text-xs flex items-center justify-center shadow-md ring-2 ring-white">
                          {inCartCount}
                        </div>
                      )}

                      {/* Product Image */}
                      <div className="flex-1 w-full bg-slate-50 flex items-center justify-center overflow-hidden p-1.5">
                        <img
                          src={product.imageUrl}
                          alt={displayName}
                          className="w-full h-20 sm:h-24 object-contain group-hover:scale-105 transition-transform duration-150"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80';
                          }}
                        />
                      </div>

                      {/* Product Title */}
                      <div className="px-1 py-0.5 text-center text-[11px] font-bold text-slate-900 truncate bg-slate-50 border-t border-slate-200">
                        {displayName}
                      </div>

                      {/* Bottom Banner: Rich Brown Price Ribbon (matching photo exactly!) */}
                      <div className="w-full bg-[#78350f] group-hover:bg-[#92400e] text-white text-center py-0.5 sm:py-1 font-mono font-bold text-xs tracking-wider shadow-inner">
                        ${product.price.toFixed(2)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Clean Thermal Paper Receipt Bill (matching photo receipt slip!) */}
        <div className="w-80 sm:w-88 md:w-96 bg-white border-l-2 border-slate-300 flex flex-col font-mono text-xs shadow-lg shrink-0">
          {/* Receipt Paper Header */}
          <div className="p-3 border-b border-dashed border-slate-300 text-center space-y-1 bg-slate-50/50">
            <h3 className="font-black text-sm text-slate-900 uppercase tracking-wider">
              {storeInfo?.name || 'Aroma Coffee & Bakery'}
            </h3>
            <p className="text-[10px] text-slate-500">
              {storeInfo?.address || 'Siem Reap / Phnom Penh, Cambodia'}
            </p>
            <div className="flex items-center justify-between text-[10px] text-slate-600 pt-1 border-t border-slate-200">
              <span>{buzzerNumber ? buzzerNumber : (orderType === 'DINE_IN' ? 'Dine In' : 'Takeaway')}</span>
              <span>Cashier: {user?.name || 'Admin'}</span>
            </div>
            {/* Dotted Separator */}
            <div className="text-slate-400 tracking-widest text-[10px] select-none">
              - - - - - - - - - - - - - - - - - - - - - - - - -
            </div>
            {/* Receipt Table Header Columns */}
            <div className="grid grid-cols-12 text-[10px] font-bold text-slate-700 text-left pt-0.5">
              <span className="col-span-2">QTY</span>
              <span className="col-span-7">ITEM</span>
              <span className="col-span-3 text-right">PRICE</span>
            </div>
          </div>

          {/* Receipt Items Scroll Area */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1 text-slate-800">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
                <Receipt className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-xs font-mono font-bold">--- READY FOR ORDER ---</p>
                <p className="text-[10px] text-slate-400 mt-1">Tap items on the left to add to bill</p>
              </div>
            ) : (
              cart.map((item) => {
                const displayName = isKhmer && item.product.nameKm ? item.product.nameKm : item.product.name;
                const subtotal = item.unitPrice * item.quantity;
                return (
                  <div
                    key={item.cartItemId}
                    className="p-1.5 rounded hover:bg-amber-50/60 border border-transparent hover:border-amber-200 transition group"
                  >
                    <div className="grid grid-cols-12 items-start text-xs leading-tight">
                      <span className="col-span-2 font-bold text-slate-900">{item.quantity}x</span>
                      <div className="col-span-7 pr-1">
                        <span className="font-bold text-slate-900 block truncate">{displayName}</span>
                        {item.modifierLabels && item.modifierLabels.length > 0 && (
                          <span className="text-[10px] text-slate-500 block">
                            {item.modifierLabels.join(', ')}
                          </span>
                        )}
                        {item.notes && (
                          <span className="text-[10px] text-amber-700 italic block">
                            *{item.notes}
                          </span>
                        )}
                      </div>
                      <span className="col-span-3 text-right font-bold text-slate-900">
                        ${subtotal.toFixed(2)}
                      </span>
                    </div>

                    {/* Touch line item stepper controls */}
                    <div className="flex items-center justify-end gap-1 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                        className="w-5 h-5 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 font-black text-xs flex items-center justify-center"
                      >
                        -
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                        className="w-5 h-5 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 font-black text-xs flex items-center justify-center"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => voidCartItem(item.cartItemId)}
                        className="w-5 h-5 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold text-xs flex items-center justify-center"
                        title="Delete"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Receipt Financial Summary (matching bottom receipt table!) */}
          <div className="p-3 border-t border-dashed border-slate-300 bg-slate-50/70 text-xs space-y-1">
            <div className="flex justify-between text-slate-600 text-[11px]">
              <span>Sub Total:</span>
              <span className="font-bold text-slate-900">${cartTotals.subtotal.toFixed(2)}</span>
            </div>
            {cartTotals.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 text-[11px]">
                <span>Discount ({discountPercent}%):</span>
                <span className="font-bold">-${cartTotals.discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600 text-[11px]">
              <span>VAT / Tax (10%):</span>
              <span className="font-bold text-slate-900">${cartTotals.tax.toFixed(2)}</span>
            </div>
            <div className="text-slate-400 tracking-widest text-[10px] select-none">
              - - - - - - - - - - - - - - - - - - - - - - - - -
            </div>
            <div className="flex items-center justify-between text-sm font-black text-slate-900 pt-0.5">
              <span>TOTAL DUE:</span>
              <span className="text-base text-[#15803d] font-mono">${cartTotals.total.toFixed(2)}</span>
            </div>
            <div className="text-right text-[11px] font-bold text-amber-800">
              ≈ {formatKHR(cartTotals.total)}
            </div>
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          BOTTOM FUNCTION / ACTION BAR (MATCHING THE SCREEN IN THE PHOTO!)
          [ TOTAL (Green) ] [ White Display Box ] [ Table ] [ Receipt ] [ Reset ] [ Exit ] [ Keypad Cells ]
      ────────────────────────────────────────────────────────────── */}
      <div className="bg-[#fef3c7] border-t-2 border-amber-300/80 p-2 sm:p-2.5 flex items-center justify-between gap-2 shadow-lg select-none shrink-0">
        {/* Left Side: Big Green TOTAL Button + Digital Amount Readout Display Box */}
        <div className="flex items-center gap-2">
          {/* Big Green Total Action Button */}
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={() => setIsCheckoutOpen(true)}
            className="px-6 sm:px-8 py-3 sm:py-3.5 bg-[#15803d] hover:bg-[#166534] active:scale-95 text-white font-black text-base sm:text-lg rounded-lg shadow-md cursor-pointer transition border-2 border-green-800 uppercase disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <span>Total</span>
          </button>

          {/* Big White Digital Readout Display Box */}
          <div className="bg-white border-2 border-slate-400 rounded-lg px-4 sm:px-5 py-1.5 sm:py-2 min-w-[130px] sm:min-w-[150px] text-center shadow-inner flex flex-col justify-center">
            <span className="font-mono font-black text-xl sm:text-2xl text-slate-900 tracking-tight leading-none">
              ${cartTotals.total.toFixed(2)}
            </span>
            <span className="text-[10px] font-bold text-amber-800 leading-tight mt-0.5">
              {formatKHR(cartTotals.total)}
            </span>
          </div>
        </div>

        {/* Center: Colored Function Buttons (Table, Receipt, Reset, Exit) */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-center">
          {/* Table / តុ Button (Orange) */}
          <button
            type="button"
            onClick={() => setIsTablePickerOpen(true)}
            className="px-4 sm:px-5 py-2.5 sm:py-3 bg-[#ea580c] hover:bg-[#c2410c] active:scale-95 text-white font-bold text-xs sm:text-sm rounded-lg shadow-md cursor-pointer transition border border-orange-800 flex items-center gap-1.5"
            title="Select Table or Buzzer Number"
          >
            <Utensils className="w-4 h-4" />
            <span>{buzzerNumber ? buzzerNumber : (isKhmer ? 'តុ / Table' : 'Table')}</span>
          </button>

          {/* Receipt / វិក្កយបត្រ Button (Brown/Amber) */}
          <button
            type="button"
            onClick={() => {
              if (cart.length > 0) {
                setIsCheckoutOpen(true);
              } else if (orders.length > 0 && setReceiptModalOrder) {
                setReceiptModalOrder(orders[0]);
              } else {
                showToast(isKhmer ? 'មិនមានវិក្កយបត្រទេ' : 'No recent receipt found', 'info');
              }
            }}
            className="px-4 sm:px-5 py-2.5 sm:py-3 bg-[#b45309] hover:bg-[#92400e] active:scale-95 text-white font-bold text-xs sm:text-sm rounded-lg shadow-md cursor-pointer transition border border-amber-800 flex items-center gap-1.5"
            title="View Receipt or Quick Checkout"
          >
            <Receipt className="w-4 h-4" />
            <span>Receipt</span>
          </button>

          {/* Reset / កំណត់ឡើងវិញ Button (Dark Brown) */}
          <button
            type="button"
            onClick={clearCart}
            disabled={cart.length === 0}
            className="px-4 sm:px-5 py-2.5 sm:py-3 bg-[#78350f] hover:bg-[#59260b] active:scale-95 text-white font-bold text-xs sm:text-sm rounded-lg shadow-md cursor-pointer transition border border-stone-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
            title="Reset Ticket / Clear Cart"
          >
            <Trash2 className="w-4 h-4" />
            <span>Reset</span>
          </button>

          {/* Exit / ចាកចេញ Button (Red) */}
          <button
            type="button"
            onClick={lockScreen}
            className="px-4 sm:px-5 py-2.5 sm:py-3 bg-[#dc2626] hover:bg-[#b91c1c] active:scale-95 text-white font-bold text-xs sm:text-sm rounded-lg shadow-md cursor-pointer transition border border-red-800 flex items-center gap-1.5"
            title="Lock POS Screen or Exit"
          >
            <Lock className="w-4 h-4" />
            <span>Exit</span>
          </button>
        </div>

        {/* Right: Financial Keypad / Summary Cells (matching the photo's right corner table!) */}
        <div className="hidden lg:grid grid-cols-2 gap-1 bg-white p-1 rounded-lg border border-slate-300 text-[11px] font-mono shadow-xs shrink-0">
          <div className="px-2 py-0.5 bg-slate-100 rounded text-slate-600 font-bold">Service:</div>
          <div className="px-2 py-0.5 bg-white border border-slate-200 rounded text-right font-black">$0.00</div>
          <div className="px-2 py-0.5 bg-slate-100 rounded text-slate-600 font-bold">VAT:</div>
          <div className="px-2 py-0.5 bg-white border border-slate-200 rounded text-right font-black">${cartTotals.tax.toFixed(2)}</div>
          <div className="px-2 py-0.5 bg-slate-100 rounded text-slate-600 font-bold">Sub Total:</div>
          <div className="px-2 py-0.5 bg-white border border-slate-200 rounded text-right font-black">${cartTotals.subtotal.toFixed(2)}</div>
        </div>
      </div>

      {/* Quick Table Picker Modal */}
      {isTablePickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border-2 border-slate-300 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Utensils className="w-5 h-5 text-[#ea580c]" />
                <h3 className="font-black text-base text-slate-900">
                  {isKhmer ? 'ជ្រើសរើសលេខតុ (Table Selection)' : 'Select Table / Location'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsTablePickerOpen(false)}
                className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold"
              >
                ×
              </button>
            </div>

            {/* Quick Presets */}
            <div className="grid grid-cols-4 gap-2">
              {['Table 01', 'Table 02', 'Table 03', 'Table 04', 'Table 05', 'Table 06', 'Table 07', 'Table 08', 'VIP 01', 'VIP 02', 'Bar 01', 'Takeaway'].map((tbl) => (
                <button
                  key={tbl}
                  type="button"
                  onClick={() => {
                    setBuzzerNumber(tbl);
                    if (tbl === 'Takeaway') {
                      setOrderType('TAKEAWAY');
                    } else {
                      setOrderType('DINE_IN');
                    }
                    setIsTablePickerOpen(false);
                  }}
                  className={`py-2 px-1 rounded-xl font-bold text-xs border text-center transition cursor-pointer ${
                    buzzerNumber === tbl
                      ? 'bg-[#ea580c] text-white border-orange-700 shadow-md'
                      : 'bg-slate-50 hover:bg-orange-50 text-slate-800 border-slate-300 hover:border-orange-400'
                  }`}
                >
                  {tbl}
                </button>
              ))}
            </div>

            {/* Custom Input */}
            <div className="pt-2 border-t border-slate-200 flex items-center gap-2">
              <input
                type="text"
                placeholder={isKhmer ? 'ឬវាយលេខតុផ្ទាល់ខ្លួន...' : 'Or enter custom table #...'}
                value={buzzerNumber}
                onChange={(e) => setBuzzerNumber(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-orange-500 font-mono"
              />
              <button
                type="button"
                onClick={() => setIsTablePickerOpen(false)}
                className="px-4 py-2 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                {isKhmer ? 'យល់ព្រម' : 'Done'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Product Modifiers Modal */}
      <ProductModifierModal
        product={modifyingProduct}
        isOpen={!!modifyingProduct}
        onClose={() => setModifyingProduct(null)}
        onConfirm={handleConfirmModifiers}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />

      {/* Category Modal */}
      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
      />

      {/* Receipt Modal */}
      <ReceiptModal />
    </div>
  );
};
