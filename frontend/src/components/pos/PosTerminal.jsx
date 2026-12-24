import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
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
  Percent,
  User,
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
    discountPercent,
    setDiscountPercent,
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

  const { isKhmer, formatKHR, formatUSD } = useLanguage();

  const [showTicket, setShowTicket] = useState(false);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [customerPhoneQuery, setCustomerPhoneQuery] = useState('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [modifyingProduct, setModifyingProduct] = useState(null);
  const [editingNoteItem, setEditingNoteItem] = useState(null);
  const [noteInput, setNoteInput] = useState('');
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isTablePickerOpen, setIsTablePickerOpen] = useState(false);
  const [isDiscountPickerOpen, setIsDiscountPickerOpen] = useState(false);
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);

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
      ro = new ResizeObserver(() => checkScrollability());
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
    const amount = direction === 'left' ? -220 : 220;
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

  // Filtered products list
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

    // For customizable drinks and bakery items, open modifier modal
    if (product.category !== 'Beans') {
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
    setEditingNoteItem(item);
    setNoteInput(item.notes || '');
  };

  const handleSaveNote = () => {
    if (editingNoteItem) {
      updateItemNotes(editingNoteItem.cartItemId, noteInput.trim());
      setEditingNoteItem(null);
    }
  };

  const handleLinkCustomerSubmit = (e) => {
    if (e) e.preventDefault();
    if (!customerPhoneQuery.trim()) return;
    linkCustomer(customerPhoneQuery.trim());
    setCustomerPhoneQuery('');
    setIsCustomerModalOpen(false);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 text-slate-800 select-none font-sans">
      
      {/* ─────────────────────────────────────────────────────────────
          1. TOP CATEGORY & SEARCH BAR (Clean, Modern, Standard Layout)
      ────────────────────────────────────────────────────────────── */}
      <div className="bg-white border-b border-slate-200 px-3 py-2 flex flex-wrap md:flex-nowrap items-center justify-between shrink-0 shadow-xs gap-2">
        
        {/* Scroll Left Button (if overflow) */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scrollCategories('left')}
            className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 transition shadow-xs cursor-pointer"
            title="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        {/* Category Pills Slider */}
        <div 
          ref={categoryScrollRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 flex-1 min-w-0 scroll-smooth select-none cursor-grab active:cursor-grabbing"
        >
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const displayName = isKhmer && cat.nameKm ? cat.nameKm : cat.name;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.id)}
                className={`px-4 py-2 rounded-xl font-bold transition-all whitespace-nowrap text-xs sm:text-sm border cursor-pointer select-none ${
                  isSelected
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/20 ring-1 ring-emerald-500'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 border-slate-200 hover:border-slate-300'
                }`}
              >
                {displayName}
              </button>
            );
          })}
        </div>

        {/* Scroll Right Button (if overflow) */}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => scrollCategories('right')}
            className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 transition shadow-xs cursor-pointer"
            title="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* Right Actions: Quick Product Search + Manage Category */}
        <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none md:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isKhmer ? 'ស្វែងរកមុខទំនិញ, SKU...' : 'Search items, SKU...'}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-7 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white focus:ring-1 focus:ring-emerald-500 transition shadow-xs font-sans"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ×
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsCategoryModalOpen(true)}
            className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition shadow-xs cursor-pointer"
            title={isKhmer ? 'គ្រប់គ្រងប្រភេទ' : 'Manage Categories'}
          >
            <FolderPlus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. MAIN WORKSPACE: PRODUCT GRID (Left) + ACTIVE TICKET (Right)
      ────────────────────────────────────────────────────────────── */}
      <button type="button" aria-expanded={showTicket} aria-controls="register-ticket"
        onClick={() => setShowTicket(!showTicket)}
        className="md:hidden flex items-center justify-between gap-2 bg-emerald-700 text-white px-4 py-3 font-semibold text-sm">
        {showTicket ? <ChevronLeft size={18} /> : <ShoppingBag size={18} />}
        <span className="flex-1 text-left">{showTicket ? (isKhmer ? 'មើលមុខទំនិញ' : 'Back to products') : (isKhmer ? 'មើលការកម្ម៉ង់' : 'View ticket')} ({itemCount})</span>
        <span>${cartTotals.total.toFixed(2)}</span>
      </button>
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Side: Clean Standard Product Grid */}
        <div className={`flex-1 flex-col bg-slate-50/70 overflow-hidden min-w-0 ${showTicket ? 'hidden md:flex' : 'flex'}`}>
          <div className="flex-1 overflow-y-auto p-3 sm:p-4">
            {filteredProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400 bg-white rounded-2xl border border-slate-200 shadow-xs">
                <Coffee className="w-12 h-12 text-slate-300 mb-2" />
                <p className="text-sm font-bold text-slate-700">
                  {isKhmer ? 'រកមិនឃើញទំនិញក្នុងប្រភេទនេះទេ' : 'No menu items found'}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {isKhmer ? 'សូមជ្រើសរើសប្រភេទផ្សេង ឬស្វែងរកឈ្មោះទំនិញ' : 'Try selecting another category or clearing search query'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-3.5">
                {filteredProducts.map((product) => {
                  const inCartItem = cart.find((c) => c.product.id === product.id);
                  const inCartCount = inCartItem ? inCartItem.quantity : 0;
                  const displayName = isKhmer && product.nameKm ? product.nameKm : product.name;
                  const categoryName = isKhmer && product.categoryKm ? product.categoryKm : product.category;

                  return (
                    <div
                      key={product.id}
                      onClick={() => handleProductClick(product)}
                      className={`group relative bg-white border rounded-2xl shadow-xs hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden cursor-pointer active:scale-98 select-none ${
                        inCartCount > 0 
                          ? 'border-emerald-500 ring-2 ring-emerald-500/20' 
                          : 'border-slate-200 hover:border-emerald-400'
                      }`}
                    >
                      {/* Product Image Area */}
                      <div className="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden">
                        <img
                          src={product.imageUrl}
                          alt={displayName}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80';
                          }}
                        />

                        {/* Category Label Pill */}
                        <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-white text-[10px] font-semibold tracking-wide">
                          {categoryName}
                        </div>

                        {/* In-Cart Count Bubble */}
                        {inCartCount > 0 && (
                          <div className="absolute top-2 right-2 min-w-6 h-6 px-1.5 rounded-full bg-emerald-600 text-white font-black text-xs flex items-center justify-center shadow-md ring-2 ring-white">
                            {inCartCount}
                          </div>
                        )}
                      </div>

                      {/* Product Content */}
                      <div className="p-3 flex flex-col flex-1 justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-1">
                            {displayName}
                          </h4>
                          {product.description && (
                            <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                              {product.description}
                            </p>
                          )}
                        </div>

                        {/* Price & Quick Add Button */}
                        <div className="flex items-center justify-between pt-2 mt-2 border-t border-slate-100">
                          <div>
                            <span className="text-sm sm:text-base font-extrabold text-slate-900 font-mono block leading-none">
                              ${product.price.toFixed(2)}
                            </span>
                            <span className="text-[10px] font-medium text-slate-400 font-mono block mt-0.5">
                              {formatKHR(product.price)}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => handleQuickAdd(e, product)}
                            className="w-7 h-7 rounded-xl bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-700 flex items-center justify-center transition shadow-xs cursor-pointer group-hover:bg-emerald-600 group-hover:text-white"
                            title="Quick Add 1"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            3. RIGHT SIDE: MODERN ORDER TICKET / CART PANEL
        ────────────────────────────────────────────────────────────── */}
        <div id="register-ticket" className={`w-full md:w-84 xl:w-96 bg-white border-l border-slate-200 flex-col shadow-xs shrink-0 max-md:overflow-y-auto ${showTicket ? 'flex' : 'hidden md:flex'}`}>
          
          {/* Order Ticket Header */}
          <div className="p-3.5 border-b border-slate-200 bg-slate-50/70 space-y-2.5 shrink-0">
            {/* Top row: Active Ticket label & Clear Cart */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-emerald-600" />
                <h3 className="font-extrabold text-sm text-slate-900">
                  {isKhmer ? 'បញ្ជីកម្ម៉ង់បច្ចុប្បន្ន' : 'Active Ticket'}
                </h3>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
                  {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </span>
              </div>

              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1 transition cursor-pointer"
                  title="Clear all items in cart"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isKhmer ? 'លុបទាំងអស់' : 'Clear'}</span>
                </button>
              )}
            </div>

            {/* Order Type Switcher (Dine In vs Takeaway) */}
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl text-xs font-bold border border-slate-200">
              <button
                type="button"
                onClick={() => setOrderType('DINE_IN')}
                className={`py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  orderType === 'DINE_IN'
                    ? 'bg-white text-emerald-700 shadow-xs border border-slate-200 font-black'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Utensils className="w-3.5 h-3.5" />
                <span>{isKhmer ? 'ញ៉ាំក្នុងហាង' : 'Dine In'}</span>
              </button>

              <button
                type="button"
                onClick={() => setOrderType('TAKEAWAY')}
                className={`py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  orderType === 'TAKEAWAY'
                    ? 'bg-white text-emerald-700 shadow-xs border border-slate-200 font-black'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{isKhmer ? 'ខ្ចប់ទៅផ្ទះ' : 'Takeaway'}</span>
              </button>
            </div>

            {/* Customer & Location Assignment Pills */}
            <div className="flex items-center gap-2 text-xs">
              {/* Linked Customer Button */}
              {linkedCustomer ? (
                <div className="flex-1 flex items-center justify-between px-2.5 py-1.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-bold truncate">
                  <div className="flex items-center gap-1.5 truncate">
                    <User className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{linkedCustomer.name}</span>
                    <span className="text-[10px] px-1.5 py-0.2 bg-emerald-200/60 rounded text-emerald-900 font-mono">
                      {linkedCustomer.points} pts
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={unlinkCustomer}
                    className="ml-1 text-emerald-600 hover:text-emerald-900 font-black"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsCustomerModalOpen(true)}
                  className="flex-1 flex items-center gap-1.5 px-2.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl text-slate-600 font-medium truncate cursor-pointer transition shadow-xs"
                >
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{isKhmer ? '+ អតិថិជន (VIP)' : '+ Add Customer'}</span>
                </button>
              )}

              {/* Table / Location Badge */}
              <button
                type="button"
                onClick={() => setIsTablePickerOpen(true)}
                className="px-2.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl text-slate-700 font-bold flex items-center gap-1.5 cursor-pointer transition shadow-xs shrink-0"
              >
                <Utensils className="w-3.5 h-3.5 text-emerald-600" />
                <span>{buzzerNumber || (orderType === 'DINE_IN' ? 'Table 01' : 'Takeaway')}</span>
              </button>
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 min-h-32 overflow-y-auto p-3 space-y-2 text-slate-800">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400 select-none">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center mb-3 text-slate-400 shadow-xs">
                  <Coffee className="w-7 h-7" />
                </div>
                <p className="text-sm font-bold text-slate-700">
                  {isKhmer ? 'មិនទាន់មានទំនិញក្នុងបញ្ជី' : 'Ticket is Empty'}
                </p>
                <p className="text-xs text-slate-400 mt-1 max-w-[200px]">
                  {isKhmer ? 'ចុចលើមុខទំនិញនៅខាងឆ្វេង ដើម្បីចាប់ផ្តើមកម្ម៉ង់' : 'Select artisan beverages or pastries to begin.'}
                </p>
              </div>
            ) : (
              cart.map((item) => {
                const displayName = isKhmer && item.product.nameKm ? item.product.nameKm : item.product.name;
                const lineTotal = item.unitPrice * item.quantity;

                return (
                  <div
                    key={item.cartItemId}
                    className="p-2.5 rounded-xl border border-slate-200/90 bg-white hover:border-slate-300 shadow-xs transition space-y-2 group"
                  >
                    {/* Top Row: Item Details & Line Total */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-1.5">
                          <h5 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                            {displayName}
                          </h5>
                        </div>

                        {/* Modifiers List */}
                        {item.modifierLabels && item.modifierLabels.length > 0 && (
                          <p className="text-[11px] text-slate-500 font-medium leading-tight mt-0.5">
                            {item.modifierLabels.join(' • ')}
                          </p>
                        )}

                        {/* Custom Item Note */}
                        {item.notes && (
                          <p className="text-[11px] text-emerald-700 italic flex items-center gap-1 mt-0.5">
                            <span>Note:</span> <span>{item.notes}</span>
                          </p>
                        )}
                      </div>

                      {/* Right: Line Total */}
                      <div className="text-right shrink-0">
                        <span className="font-mono font-extrabold text-sm text-slate-900 block">
                          ${lineTotal.toFixed(2)}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 block">
                          ${item.unitPrice.toFixed(2)}/ea
                        </span>
                      </div>
                    </div>

                    {/* Bottom Row: Stepper Controls + Note & Delete Actions */}
                    <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                      {/* Interactive Stepper */}
                      <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                          className="w-6 h-6 rounded bg-white hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition"
                          title="Decrease"
                        >
                          <Minus className="w-3 h-3" />
                        </button>

                        <span className="min-w-7 text-center font-mono font-bold text-xs text-slate-900 px-1.5">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                          className="w-6 h-6 rounded bg-white hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center shadow-xs cursor-pointer active:scale-95 transition"
                          title="Increase"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Line Item Actions: Add Note + Remove Item */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenNoteModal(item)}
                          className={`p-1.5 rounded-lg border text-xs transition cursor-pointer flex items-center gap-1 ${
                            item.notes 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-200 hover:text-slate-800'
                          }`}
                          title="Add/Edit Note for Kitchen"
                        >
                          <FileEdit className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => voidCartItem(item.cartItemId)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Ticket Financial Summary & Checkout Action */}
          <div className="p-3.5 border-t border-slate-200 bg-slate-50/80 space-y-2.5 shrink-0">
            {/* Financial Ledger Rows */}
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>{isKhmer ? 'តម្លៃសរុប (Subtotal):' : 'Subtotal:'}</span>
                <span className="font-mono font-bold text-slate-800">
                  ${cartTotals.subtotal.toFixed(2)}
                </span>
              </div>

              {cartTotals.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>{isKhmer ? `បញ្ចុះតម្លៃ (${discountPercent}%):` : `Discount (${discountPercent}%):`}</span>
                  <span className="font-mono font-bold">
                    -${cartTotals.discountAmount.toFixed(2)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-slate-600">
                <span>{isKhmer ? 'ពន្ធអាករ (VAT 10%):' : 'Tax / VAT (10%):'}</span>
                <span className="font-mono font-bold text-slate-800">
                  ${cartTotals.tax.toFixed(2)}
                </span>
              </div>

              <div className="border-t border-slate-200 my-1 pt-1 flex items-baseline justify-between">
                <div>
                  <span className="text-sm font-black text-slate-900 block leading-tight">
                    {isKhmer ? 'សរុបត្រូវទូទាត់:' : 'Grand Total:'}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500 font-mono">
                    ≈ {formatKHR(cartTotals.total)}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-xl font-black text-emerald-600 font-mono leading-none">
                    ${cartTotals.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Primary Charge / Checkout Action Button */}
            {cart.length > 0 ? (
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(true)}
                className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-extrabold text-base rounded-xl shadow-md shadow-emerald-600/20 transition flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-emerald-100" />
                  <span>{isKhmer ? 'គិតប្រាក់ / Pay' : 'Pay / Charge'}</span>
                </div>
                <span className="font-mono font-black text-lg">
                  ${cartTotals.total.toFixed(2)}
                </span>
              </button>
            ) : (
              <button
                type="button"
                disabled
                className="w-full py-3 px-4 bg-slate-100 text-slate-400 font-bold text-sm rounded-xl border border-slate-200 flex items-center justify-center gap-2 cursor-not-allowed"
              >
                <CreditCard className="w-4 h-4 text-slate-400" />
                <span>{isKhmer ? 'គិតប្រាក់ $0.00' : 'Charge $0.00'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          4. BOTTOM QUICK-ACTIONS TOOLBAR (Clean, Unified SaaS Layout)
      ────────────────────────────────────────────────────────────── */}
      <div className="bg-white border-t border-slate-200 px-4 py-2.5 flex items-center justify-between gap-3 shadow-xs select-none shrink-0 overflow-x-auto">
        
        {/* Left: Quick Register Operations */}
        <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
          {/* Table / Location Selector */}
          <button
            type="button"
            onClick={() => setIsTablePickerOpen(true)}
            className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 hover:border-slate-300 transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            title="Select Table or Buzzer Number"
          >
            <Utensils className="w-3.5 h-3.5 text-emerald-600" />
            <span>{buzzerNumber || (orderType === 'DINE_IN' ? 'Table 01' : 'Takeaway')}</span>
          </button>

          {/* Quick Discount Selector */}
          <button
            type="button"
            onClick={() => setIsDiscountPickerOpen(true)}
            className={`px-3.5 py-2 font-bold text-xs rounded-xl border transition shadow-xs flex items-center gap-1.5 cursor-pointer ${
              discountPercent > 0
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
            title="Apply Discount"
          >
            <Percent className="w-3.5 h-3.5 text-amber-600" />
            <span>{discountPercent > 0 ? `${discountPercent}% Off` : (isKhmer ? 'បញ្ចុះតម្លៃ' : 'Discount')}</span>
          </button>

          {/* Customer Display Screen Trigger */}
          <button
            type="button"
            onClick={openCustomerDisplayWindow}
            className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 hover:border-slate-300 transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            title="Open 2nd Screen for Customer"
          >
            <Tv className="w-3.5 h-3.5 text-sky-600" />
            <span>{isKhmer ? 'អេក្រង់ភ្ញៀវ' : 'Customer Display'}</span>
          </button>

          {/* Reprint Last Receipt */}
          <button
            type="button"
            onClick={() => {
              if (cart.length > 0) {
                setIsCheckoutOpen(true);
              } else if (orders.length > 0 && setReceiptModalOrder) {
                setReceiptModalOrder(orders[0]);
              } else {
                showToast(isKhmer ? 'មិនមានវិក្កយបត្រថ្មីៗទេ' : 'No recent receipt found', 'info');
              }
            }}
            className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 hover:border-slate-300 transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            title="View or Reprint Recent Receipt"
          >
            <Receipt className="w-3.5 h-3.5 text-slate-500" />
            <span>{isKhmer ? 'វិក្កយបត្រ' : 'Receipt'}</span>
          </button>

          {/* Reset Ticket */}
          <button
            type="button"
            onClick={clearCart}
            disabled={cart.length === 0}
            className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            title="Clear Current Order"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
            <span>{isKhmer ? 'សម្អាត' : 'Reset'}</span>
          </button>

          {/* Lock Screen */}
          <button
            type="button"
            onClick={lockScreen}
            className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 hover:border-slate-300 transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            title="Lock POS Terminal"
          >
            <Lock className="w-3.5 h-3.5 text-slate-500" />
            <span>{isKhmer ? 'ចាក់សោ' : 'Lock'}</span>
          </button>
        </div>

        {/* Right Info: Terminal & Cashier Badge */}
        <div className="flex items-center gap-3 text-xs">
          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 whitespace-nowrap rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Terminal #01</span>
            {user?.name && <span className="font-bold text-slate-900">• {user.name}</span>}
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          5. MODALS & SUB-POPOVERS
      ────────────────────────────────────────────────────────────── */}
      
      {/* Table Picker Modal */}
      {isTablePickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Utensils className="w-5 h-5 text-emerald-600" />
                <h3 className="font-black text-base text-slate-900">
                  {isKhmer ? 'ជ្រើសរើសលេខតុ (Table Selection)' : 'Select Table / Location'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsTablePickerOpen(false)}
                className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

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
                  className={`py-2.5 px-1 rounded-xl font-bold text-xs border text-center transition cursor-pointer ${
                    buzzerNumber === tbl
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                      : 'bg-slate-50 hover:bg-emerald-50/60 text-slate-800 border-slate-200 hover:border-emerald-400'
                  }`}
                >
                  {tbl}
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-200 flex items-center gap-2">
              <input
                type="text"
                placeholder={isKhmer ? 'ឬវាយលេខតុផ្ទាល់ខ្លួន...' : 'Or enter custom table #...'}
                value={buzzerNumber}
                onChange={(e) => setBuzzerNumber(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-500 font-mono"
              />
              <button
                type="button"
                onClick={() => setIsTablePickerOpen(false)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                {isKhmer ? 'យល់ព្រម' : 'Done'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Discount Picker Modal */}
      {isDiscountPickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Percent className="w-5 h-5 text-amber-600" />
                <h3 className="font-black text-base text-slate-900">
                  {isKhmer ? 'បញ្ចុះតម្លៃវិក្កយបត្រ' : 'Apply Order Discount'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsDiscountPickerOpen(false)}
                className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[0, 5, 10, 15, 20, 50].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => {
                    setDiscountPercent(pct);
                    setIsDiscountPickerOpen(false);
                    showToast(pct === 0 ? 'Discount removed' : `Applied ${pct}% discount`, 'info');
                  }}
                  className={`py-3 rounded-xl font-bold text-sm border text-center transition cursor-pointer ${
                    discountPercent === pct
                      ? 'bg-amber-600 text-white border-amber-600 shadow-md'
                      : 'bg-slate-50 hover:bg-amber-50 text-slate-800 border-slate-200 hover:border-amber-400'
                  }`}
                >
                  {pct === 0 ? (isKhmer ? 'គ្មាន (0%)' : 'None (0%)') : `${pct}%`}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Customer Phone Search / Link Modal */}
      {isCustomerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-emerald-600" />
                <h3 className="font-black text-base text-slate-900">
                  {isKhmer ? 'ភ្ជាប់អតិថិជនសមាជិក (VIP)' : 'Link Loyalty Member'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCustomerModalOpen(false)}
                className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleLinkCustomerSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  {isKhmer ? 'លេខទូរស័ព្ទ ឬឈ្មោះអតិថិជន:' : 'Enter Phone Number or Name:'}
                </label>
                <input
                  type="text"
                  autoFocus
                  placeholder="012 345 678 / Sophea"
                  value={customerPhoneQuery}
                  onChange={(e) => setCustomerPhoneQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 font-sans"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCustomerModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
                >
                  {isKhmer ? 'បោះបង់' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
                >
                  {isKhmer ? 'ភ្ជាប់' : 'Link Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Item Note Modal */}
      {editingNoteItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <FileEdit className="w-5 h-5 text-emerald-600" />
                <h3 className="font-black text-base text-slate-900">
                  {isKhmer ? 'កំណត់ចំណាំផ្ទះបាយ (Kitchen Note)' : 'Add Kitchen Note'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingNoteItem(null)}
                className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="space-y-3">
              <textarea
                autoFocus
                rows={3}
                placeholder={isKhmer ? 'ឧទាហរណ៍៖ ក្ដៅខ្លាំង, ដាក់ស្ករដាច់ដោយឡែក...' : 'e.g. Extra hot, syrup on the side, oat milk...'}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:border-emerald-500 font-sans"
              />

              {/* Quick Preset Buttons */}
              <div className="flex flex-wrap gap-1.5">
                {['Extra Hot', 'Less Ice', 'Separate Cup', 'For Table'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setNoteInput((prev) => prev ? `${prev}, ${tag}` : tag)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                  >
                    +{tag}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingNoteItem(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
                >
                  {isKhmer ? 'បោះបង់' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveNote}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
                >
                  {isKhmer ? 'រក្សាទុក' : 'Save Note'}
                </button>
              </div>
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
