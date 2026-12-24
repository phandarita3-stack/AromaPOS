import { needsRestock } from '../../utils/dashboardFilters';
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { 
  Boxes, 
  Plus, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  Edit3, 
  Trash2, 
  Coffee, 
  XCircle,
  Layers,
  Sparkles,
  Package,
  Milk,
  Flame,
  Wheat,
  FileSpreadsheet,
  ChevronDown,
  Download,
  DollarSign,
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  X,
  Tag,
  TrendingUp,
  AlertOctagon,
  Check,
  Truck,
  FileText,
  Filter,
  Calendar,
  User,
  Percent,
  RefreshCw,
  ShoppingBag,
  Scale,
  Copy
} from 'lucide-react';
import { CategoryModal } from '../pos/CategoryModal';
import { ProductFormModal } from './ProductFormModal';
import { IngredientFormModal } from './IngredientFormModal';
import { StockOperationModal } from './StockOperationModal';
import { DailyWasteModal } from './DailyWasteModal';
import { StocktakeAuditModal } from './StocktakeAuditModal';
import { exportCambodiaStandardCatalog } from '../../services/cambodiaExcelExport';
import { soundService } from '../../services/soundService';

export const InventoryManagement = () => {
  const { 
    products,
    categories,
    ingredients, 
    restockProduct, 
    restockIngredient, 
    deleteProduct, 
    lowStockProducts, 
    lowStockIngredients,
    storeInfo,
    user,
    showToast,
    stockMovements = [],
    recordStockIn,
    recordStockAdjustment,
    createIngredient,
    updateIngredient,
    deleteIngredient,
    setActiveTab
  } = useApp();

  const { isKhmer, khrExchangeRate, formatUSD, formatKHR } = useLanguage();

  const [stockSection] = useState(() => {
    const stock = new URLSearchParams(window.location.search).get('stock');
    return ['products', 'ingredients'].includes(stock) ? stock : null;
  });
  const [activeSubTab, setActiveSubTab] = useState(stockSection || 'products'); // 'products' | 'ingredients' | 'movements'
  const switchSection = (section) => {
    setActiveSubTab(section);
    setSearchQuery('');
    if (section === 'movements') setFilterLowStockOnly(false);
    setSelectedCategory('all');
    setMovementFilterType('all');
  };
  const [showSummary, setShowSummary] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [filterLowStockOnly, setFilterLowStockOnly] = useState(Boolean(stockSection));
  const [editingProduct, setEditingProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);

  // Standard Universal Stock Operation Modal (Stock In / Adjustment for both Products & Ingredients)
  const [isStockOpModalOpen, setIsStockOpModalOpen] = useState(false);
  const [stockOpMode, setStockOpMode] = useState('STOCK_IN'); // 'STOCK_IN' | 'ADJUSTMENT'
  const [stockOpTarget, setStockOpTarget] = useState(null);

  // Raw Ingredient Create & Edit Modal
  const [isIngredientModalOpen, setIsIngredientModalOpen] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState(null);

  // F&B Standard Inventory Flow Modals
  const [isDailyWasteModalOpen, setIsDailyWasteModalOpen] = useState(false);
  const [isStocktakeAuditModalOpen, setIsStocktakeAuditModalOpen] = useState(false);

  const [movementFilterType, setMovementFilterType] = useState('all');

  const exportMenuRef = useRef(null);

  // Close export dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
        setIsExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.nameKm && p.nameKm.toLowerCase().includes(searchQuery.toLowerCase())) ||
        p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === 'all' || p.category === selectedCategory;
      const matchesLowStock = !filterLowStockOnly || needsRestock(p);

      return matchesSearch && matchesCategory && matchesLowStock;
    });
  }, [products, searchQuery, selectedCategory, filterLowStockOnly]);

  // Filtered Ingredients
  const filteredIngredients = useMemo(() => {
    return ingredients.filter((ing) => {
      const matchesSearch = ing.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesLow = filterLowStockOnly ? ing.stock <= ing.minThreshold : true;
      return matchesSearch && matchesLow;
    });
  }, [ingredients, searchQuery, filterLowStockOnly]);

  // Filtered Stock Movements
  const filteredMovements = useMemo(() => {
    return (stockMovements || []).filter((mov) => {
      const matchesSearch =
        (mov.productName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (mov.productNameKm || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (mov.reference || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (mov.supplier || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (mov.operator || '').toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesType =
        movementFilterType === 'all' ||
        mov.type === movementFilterType ||
        (movementFilterType === 'SPOILAGE' && (mov.type === 'SPOILAGE' || mov.reason === 'DAMAGED' || mov.reason === 'EXPIRED'));

      return matchesSearch && matchesType;
    });
  }, [stockMovements, searchQuery, movementFilterType]);

  // Financial Inventory Valuation Metrics
  const catalogValuation = useMemo(() => {
    const rate = khrExchangeRate || 4100;
    const totalRetailUSD = products.reduce((sum, p) => sum + (Number(p.stock) || 0) * (Number(p.price) || 0), 0);
    const totalCostUSD = products.reduce((sum, p) => {
      const unitCost = p.cost !== undefined && p.cost > 0 ? Number(p.cost) : Number(p.price || 0) * 0.35;
      return sum + (Number(p.stock) || 0) * unitCost;
    }, 0);
    const totalUnits = products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
    const totalKHR = Math.round(totalRetailUSD * rate);
    const marginPercent = totalRetailUSD > 0 ? (((totalRetailUSD - totalCostUSD) / totalRetailUSD) * 100).toFixed(1) : '0';

    return { totalRetailUSD, totalCostUSD, totalKHR, totalUnits, marginPercent };
  }, [products, khrExchangeRate]);

  // Financial Inventory Valuation for Raw Ingredients
  const ingredientsValuation = useMemo(() => {
    const rate = khrExchangeRate || 4100;
    const totalCostUSD = ingredients.reduce((sum, ing) => {
      const unitCost = Number(ing.costPerUnit) || 0;
      return sum + (Number(ing.stock) || 0) * unitCost;
    }, 0);
    const totalUnits = ingredients.reduce((sum, ing) => sum + (Number(ing.stock) || 0), 0);
    return {
      totalCostUSD: Math.round(totalCostUSD * 100) / 100,
      totalCostKHR: Math.round(totalCostUSD * rate),
      totalUnits
    };
  }, [ingredients, khrExchangeRate]);

  const handleEdit = (product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDuplicate = (product) => {
    const cloned = {
      ...product,
      id: null,
      isDuplicate: true,
      name: `${product.name} (Copy)`,
      nameKm: product.nameKm ? `${product.nameKm} (ចម្លង)` : `${product.name} (Copy)`
    };
    setEditingProduct(cloned);
    setIsModalOpen(true);
    if (showToast) {
      showToast(isKhmer ? `បានចម្លងគំរូ "${product.name}" សម្រាប់បង្កើតថ្មី` : `Duplicated "${product.name}" template for new product`, 'info');
    }
  };

  const handleDelete = (product) => {
    if (window.confirm(`Are you sure you want to delete "${product.name}" from catalog?`)) {
      deleteProduct(product.id);
    }
  };

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  // Handle Universal Stock In (Product or Ingredient)
  const handleOpenStockIn = (item = null) => {
    setStockOpMode('STOCK_IN');
    setStockOpTarget(item || null);
    setIsStockOpModalOpen(true);
  };

  // Handle Universal Stock Adjustment / Spoilage (Product or Ingredient)
  const handleOpenAdjustment = (item = null) => {
    setStockOpMode('ADJUSTMENT');
    setStockOpTarget(item || null);
    setIsStockOpModalOpen(true);
  };

  // Handle Raw Ingredient Create / Edit / Delete
  const handleOpenAddIngredient = () => {
    setEditingIngredient(null);
    setIsIngredientModalOpen(true);
  };

  const handleEditIngredient = (ing) => {
    setEditingIngredient(ing);
    setIsIngredientModalOpen(true);
  };

  const handleDuplicateIngredient = (ing) => {
    const cloned = {
      ...ing,
      id: null,
      name: `${ing.name} (Copy)`,
      nameKm: ing.nameKm ? `${ing.nameKm} (ចម្លង)` : `${ing.name} (Copy)`
    };
    setEditingIngredient(cloned);
    setIsIngredientModalOpen(true);
    if (showToast) {
      showToast(isKhmer ? `បានចម្លងគំរូ "${ing.name}"` : `Duplicated "${ing.name}" specs`, 'info');
    }
  };

  // Quick One-Tap Restock for Ingredients
  const handleQuickRestockIngredient = (ing) => {
    let amount = 50;
    if (ing.unit === 'g') amount = 500;
    else if (ing.unit === 'ml') amount = 1000;
    else if (ing.unit === 'cups' || ing.unit === 'pcs') amount = 50;

    restockIngredient(ing.id, amount);
    try {
      soundService.playSuccessSound();
    } catch {
      // ignore
    }
    if (showToast) {
      showToast(
        isKhmer
          ? `បានបន្ថែមស្តុក +${amount.toLocaleString()} ${ing.unit} ដល់ "${ing.name}"`
          : `Quick added +${amount.toLocaleString()} ${ing.unit} to "${ing.name}"`,
        'success'
      );
    }
  };

  // Quick One-Tap Restock for Products
  const handleQuickRestockProduct = (product, qty = 10) => {
    restockProduct(product.id, qty);
    try {
      soundService.playSuccessSound();
    } catch {
      // ignore
    }
    if (showToast) {
      showToast(
        isKhmer
          ? `បានបន្ថែមស្តុក +${qty} ដល់ "${product.name}"`
          : `Quick added +${qty} to "${product.name}"`,
        'success'
      );
    }
  };

  const handleDeleteIngredient = (ing) => {
    if (window.confirm(isKhmer 
      ? `តើអ្នកប្រាកដជាចង់លុប "${ing.name}" ពីបញ្ជីវត្ថុធាតុដើមមែនទេ?` 
      : `Are you sure you want to delete "${ing.name}" from raw materials?`)) {
      deleteIngredient(ing.id);
    }
  };

  // Export to Clean Cambodia Standard Excel (.xlsx)
  const handleExportExcel = (mode = 'all') => {
    setIsExportMenuOpen(false);
    try {
      soundService.playPaymentSuccessSound();
      const exportProductsList = (filterLowStockOnly || searchQuery || selectedCategory !== 'all') ? filteredProducts : products;
      const exportIngredientsList = (filterLowStockOnly || searchQuery) ? filteredIngredients : ingredients;
      const exportMovementsList = (searchQuery || movementFilterType !== 'ALL') ? filteredMovements : (stockMovements || []);

      const result = exportCambodiaStandardCatalog({
        products: exportProductsList,
        ingredients: exportIngredientsList,
        stockMovements: exportMovementsList,
        storeInfo,
        user,
        exchangeRate: khrExchangeRate || 4100,
        mode
      });

      if (showToast) {
        showToast(
          isKhmer
            ? `បាននាំចេញឯកសារ Excel ស្តង់ដារកម្ពុជា (${result.filename}) ដោយជោគជ័យ!`
            : `Exported clean Cambodia standard Excel (${result.filename}) successfully!`,
          'success'
        );
      }
    } catch (err) {
      console.error('Export Excel failed:', err);
      if (showToast) {
        showToast(isKhmer ? 'បរាជ័យក្នុងការនាំចេញឯកសារ Excel' : 'Failed to export Excel file', 'error');
      }
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 md:p-7 space-y-5 bg-slate-50 text-slate-800 font-sans">
      {/* Tier 1: Page Title, Live Indicator & High-Level Action Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-xs shrink-0">
            <Boxes className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight font-khmer">
                {isKhmer ? 'គ្រប់គ្រងស្តុក & មុខទំនិញ' : 'Inventory'}
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Live POS</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5 font-khmer">
              {isKhmer 
                ? 'ប្រព័ន្ធគ្រប់គ្រងស្តុកកាហ្វេ ថ្លៃដើមរូបមន្ត BOM និងសវនកម្មស្តុកជាក់ស្តែង' 
                : 'Manage products, ingredients and stock movements.'}
            </p>
          </div>
        </div>

        {/* Action Group: Cambodia Standard Excel Export & Stock Operations */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Clean Excel (.xlsx) Dropdown */}
          <div className="relative" ref={exportMenuRef}>
            <button
              type="button"
              onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs shadow-xs transition active:scale-95 cursor-pointer group whitespace-nowrap"
              title={isKhmer ? 'នាំចេញឯកសារ Excel' : 'Export Excel Master (.xlsx)'}
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition shrink-0" />
              <span className="font-khmer">{isKhmer ? 'នាំចេញ Excel' : 'Export Excel'}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${isExportMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {isExportMenuOpen && (
              <div className="absolute left-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-white border border-slate-200 shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150 text-slate-800">
                <div className="px-3 py-2 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="font-khmer">{isKhmer ? 'ជម្រើសនាំចេញ Excel' : 'Export Excel Options'}</span>
                  </span>
                  <span className="text-[10px] text-emerald-600 font-mono font-bold">$1 = {khrExchangeRate || 4100}៛</span>
                </div>

                <div className="space-y-1 pt-1.5">
                  <button
                    type="button"
                    onClick={() => handleExportExcel('catalog')}
                    className="w-full p-2.5 rounded-xl hover:bg-emerald-50 text-left transition flex items-start gap-2.5 group cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                      <Coffee className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 group-hover:text-emerald-300 font-khmer">
                        {isKhmer ? '១. បញ្ជីមុខទំនិញស្តង់ដារកម្ពុជា (.xlsx)' : '1. Menu Items Catalog (.xlsx)'}
                      </p>
                      <p className="text-[11px] text-slate-500 leading-tight mt-0.5 font-khmer">
                        {isKhmer
                          ? 'កូដទំនិញ ឈ្មោះខ្មែរ-អង់គ្លេស តម្លៃ ($/៛) ថ្លៃដើម BOM & ស្ថានភាពស្តុក'
                          : 'Bilingual names, USD ($) & KHR (៛), BOM recipe cost & stock status'}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExportExcel('inventory')}
                    className="w-full p-2.5 rounded-xl hover:bg-slate-100 text-left transition flex items-start gap-2.5 group cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 group-hover:text-amber-700 font-khmer">
                        {isKhmer ? '២. បញ្ជីស្តុកវត្ថុធាតុដើម & រូបមន្ត (.xlsx)' : '2. Raw Materials & Recipes (.xlsx)'}
                      </p>
                      <p className="text-[11px] text-slate-500 leading-tight mt-0.5 font-khmer">
                        {isKhmer
                          ? 'ស្តុកគ្រឿងផ្សំ តម្លៃក្នុង១ខ្នាត និងការព្យាករណ៍ទិញបន្ថែម'
                          : 'Ingredient stock levels, unit costs, and reorder forecasts'}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExportExcel('movements')}
                    className="w-full p-2.5 rounded-xl hover:bg-blue-50 text-left transition flex items-start gap-2.5 group cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                      <History className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 group-hover:text-blue-300 font-khmer">
                        {isKhmer ? '៣. ប្រវត្តិនាំចូល និងកែសម្រួលស្តុក (.xlsx)' : '3. Stock Stock history Ledger (.xlsx)'}
                      </p>
                      <p className="text-[11px] text-slate-500 leading-tight mt-0.5 font-khmer">
                        {isKhmer
                          ? 'កំណត់ត្រានាំចូល ខូចខាត ចាក់ចោល និងកែតម្រូវស្តុកជាក់ស្តែង'
                          : 'Stock-in, spoilage, adjustments with timestamps, units & operator'}
                      </p>
                    </div>
                  </button>

                  <div className="my-1 border-t border-slate-200/80"></div>

                  <button
                    type="button"
                    onClick={() => handleExportExcel('all')}
                    className="w-full p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-left transition flex items-start gap-2.5 group cursor-pointer border border-emerald-500/30"
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5 font-bold">
                      <FileSpreadsheet className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-emerald-800 flex items-center gap-1.5 font-khmer">
                        <span>{isKhmer ? '៤. កញ្ចប់ពេញលេញ ៣ សន្លឹក (.xlsx)' : '4. Complete 3-Sheet Master Workbook (.xlsx)'}</span>
                      </p>
                      <p className="text-[11px] text-slate-500 leading-tight mt-0.5 font-khmer">
                        {isKhmer
                          ? 'រួមបញ្ចូលទាំង បញ្ជីទំនិញ + វត្ថុធាតុដើម + ចលនាស្តុក'
                          : 'Full master workbook: Menu + Raw Materials + Movements Audit'}
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Quick Universal Stock In Receiving */}
          <button
            type="button"
            onClick={() => handleOpenStockIn(null)}
            className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 text-emerald-800 font-bold text-xs flex items-center gap-1.5 transition active:scale-95 cursor-pointer shadow-xs whitespace-nowrap"
            title={isKhmer ? 'កត់ត្រានាំចូលស្តុក' : 'Receive Stock In'}
          >
            <ArrowDownToLine className="w-4 h-4 text-emerald-600" />
            <span className="font-khmer">{isKhmer ? 'នាំចូលស្តុក' : 'Stock In'}</span>
          </button>

          {/* F&B Standard Daily Waste / Dial-In Button */}
          <button
            type="button"
            onClick={() => setIsDailyWasteModalOpen(true)}
            className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100/80 border border-rose-200 text-rose-700 font-bold text-xs flex items-center gap-1.5 transition active:scale-95 cursor-pointer shadow-xs whitespace-nowrap"
            title={isKhmer ? 'កត់ត្រាការខូចខាត & កិនសាកល្បងម៉ាស៊ីនកាហ្វេ' : 'Log Daily Barista Dial-In & Spoilage Waste'}
          >
            <Trash2 className="w-4 h-4 text-rose-600" />
            <span className="font-khmer">{isKhmer ? 'កិនសាក & ខូច' : 'Dial-In & Waste'}</span>
          </button>

          {/* F&B Standard Physical Stocktake Audit Button */}
          <button
            type="button"
            onClick={() => setIsStocktakeAuditModalOpen(true)}
            className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100/80 border border-amber-200 text-amber-800 font-bold text-xs flex items-center gap-1.5 transition active:scale-95 cursor-pointer shadow-xs whitespace-nowrap"
            title={isKhmer ? 'ផ្ទៀងផ្ទាត់ និងរាប់ស្តុកជាក់ស្តែង (Stocktake)' : 'Periodic Physical Stock Count & Variance Audit'}
          >
            <Scale className="w-4 h-4 text-amber-600" />
            <span className="font-khmer">{isKhmer ? 'រាប់ស្តុក' : 'Stocktake'}</span>
          </button>

          {/* Add Menu Product or Ingredient */}
          {activeSubTab === 'products' && (
            <button
              type="button"
              onClick={() => setCategoryOpen(true)}
              className="px-3 py-2 rounded-xl border border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50 font-bold text-xs flex items-center gap-1.5 cursor-pointer font-khmer"
            >
              <Plus className="w-4 h-4" />
              {isKhmer ? 'បន្ថែមប្រភេទ' : 'New Category'}
            </button>
          )}
          <button
            type="button"
            onClick={activeSubTab === 'products' ? handleOpenAdd : handleOpenAddIngredient}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-xs transition active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span className="font-khmer">{activeSubTab === 'products' ? (isKhmer ? 'បន្ថែមទំនិញ' : 'New Product') : (isKhmer ? 'បន្ថែមគ្រឿងផ្សំ' : 'New Ingredient')}</span>
          </button>
        </div>
      </div>

      {/* Tier 2: Sub-Tabs View Switcher Strip */}
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-white border border-slate-200 shadow-xs overflow-x-auto max-w-full no-scrollbar">
          {/* Sub-Tab 1: Menu Products */}
          <button
            onClick={() => switchSection('products')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
              activeSubTab === 'products'
                ? 'segmented-tab-active shadow-md'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/60'
            }`}
          >
            <Coffee className="w-4 h-4" />
            <span className="font-khmer">{isKhmer ? 'បញ្ជីមុខទំនិញ' : 'Menu'}</span>
            <span className={`text-[11px] px-2 py-0.5 rounded-full font-mono font-bold ${
              activeSubTab === 'products' ? 'bg-white/20 text-slate-950' : 'bg-slate-100 text-slate-500'
            }`}>
              {filterLowStockOnly ? lowStockProducts.length : products.length}
            </span>
          </button>

          {/* Sub-Tab 2: Raw Ingredients & BOM */}
          <button
            onClick={() => switchSection('ingredients')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap relative ${
              activeSubTab === 'ingredients'
                ? 'segmented-tab-active shadow-md'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/60'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span className="font-khmer">{isKhmer ? 'វត្ថុធាតុដើម & រូបមន្ត' : 'Ingredients & recipes'}</span>
            <span className={`text-[11px] px-2 py-0.5 rounded-full font-mono font-bold ${
              activeSubTab === 'ingredients' ? 'bg-white/20 text-slate-950' : 'bg-slate-100 text-slate-500'
            }`}>
              {filterLowStockOnly ? lowStockIngredients.length : ingredients.length}
            </span>
            {lowStockIngredients.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping absolute -top-0.5 -right-0.5"></span>
            )}
          </button>

          {/* Sub-Tab 3: Stock Movement & Audit Ledger */}
          <button
            onClick={() => switchSection('movements')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
              activeSubTab === 'movements'
                ? 'segmented-tab-active shadow-md'
                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/60'
            }`}
          >
            <History className="w-4 h-4" />
            <span className="font-khmer">{isKhmer ? 'ប្រវត្តិនាំចេញ-ចូលស្តុក' : 'Stock history'}</span>
            <span className={`text-[11px] px-2 py-0.5 rounded-full font-mono font-bold ${
              activeSubTab === 'movements' ? 'bg-white/20 text-slate-950' : 'bg-slate-100 text-slate-500'
            }`}>
              {stockMovements.length}
            </span>
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 font-mono">
          <span className="text-amber-600 font-bold">$1 = {khrExchangeRate || 4100}៛</span>
        </div>
      </div>

      {/* Metrics Row: Standard Financial & Operational Stock Metrics */}
      <button className="lg:hidden rounded-xl border border-slate-200 py-2 px-3 text-sm font-semibold bg-white"
        aria-expanded={showSummary} aria-controls="section-summary" onClick={() => setShowSummary(!showSummary)}>
        {showSummary ? (isKhmer ? 'លាក់សង្ខេប' : 'Hide summary') : (isKhmer ? 'បង្ហាញសង្ខេប' : 'Show summary')}
      </button>
      <div id="section-summary" className={`${showSummary ? 'grid' : 'hidden'} lg:grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3.5`}>
        {/* Card 1: Total Products / Ingredients */}
        <div className="modern-kpi-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center">
                <Boxes className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {activeSubTab === 'products' 
                  ? (isKhmer ? 'មុខទំនិញ' : 'Menu Items') 
                  : activeSubTab === 'ingredients'
                  ? (isKhmer ? 'វត្ថុធាតុដើម' : 'Raw Materials')
                  : (isKhmer ? 'ប្រតិបត្តិការ' : 'Total Logs')}
              </span>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20" title="Retail Valuation">
              ${activeSubTab === 'ingredients'
                ? ingredientsValuation.totalCostUSD.toFixed(0)
                : catalogValuation.totalRetailUSD.toFixed(0)}
            </span>
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono mt-2 tracking-tight">
            {activeSubTab === 'products' 
              ? products.length 
              : activeSubTab === 'ingredients' 
              ? ingredients.length 
              : stockMovements.length}
          </p>
          <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
            {activeSubTab === 'ingredients' 
              ? `${ingredients.length} ${isKhmer ? 'មុខគ្រឿងផ្សំក្នុងស្តុក' : 'ingredients in catalog'}`
              : `${catalogValuation.totalUnits} ${isKhmer ? 'ឯកតាក្នុងស្តុក' : 'total units in stock'}`}
          </p>
        </div>

        {/* Card 2: Cost of Goods (COGS) / Inventory Asset Valuation */}
        <div className="modern-kpi-card">
          <div className="flex flex-wrap gap-2 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-600 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {activeSubTab === 'ingredients'
                  ? (isKhmer ? 'តម្លៃដើមស្តុក' : 'Raw Asset')
                  : (isKhmer ? 'ថ្លៃដើម (COGS)' : 'Inventory Cost')}
              </span>
            </div>
            <span className="text-xs font-mono font-bold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
              {activeSubTab === 'ingredients'
                ? `${ingredients.length} items`
                : `${catalogValuation.marginPercent}% ${isKhmer ? 'ចំណេញ' : 'Margin'}`}
            </span>
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono mt-2 tracking-tight">
            ${activeSubTab === 'ingredients'
              ? ingredientsValuation.totalCostUSD.toFixed(0)
              : catalogValuation.totalCostUSD.toFixed(0)}
          </p>
          <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
            ៛{(activeSubTab === 'ingredients'
              ? ingredientsValuation.totalCostKHR
              : Math.round(catalogValuation.totalCostUSD * (khrExchangeRate || 4100))).toLocaleString()}
          </p>
        </div>

        {/* Card 3: Adequate Stock */}
        <div className="modern-kpi-card">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {isKhmer ? 'ស្តុកគ្រប់គ្រាន់' : 'Adequate Stock'}
            </span>
          </div>
          <p className="text-2xl font-black text-emerald-600 font-mono mt-2 tracking-tight">
            {activeSubTab === 'products'
              ? products.filter((p) => !needsRestock(p)).length
              : ingredients.filter((i) => i.stock > i.minThreshold).length}
          </p>
          <div className="flex items-center gap-1.5 mt-1 text-xs text-emerald-600 font-medium">
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>{isKhmer ? 'ត្រៀមបម្រើការលក់' : 'Ready for sale'}</span>
          </div>
        </div>

        {/* Card 4: Low Stock Warnings */}
        <div
          aria-pressed={filterLowStockOnly}
              onClick={() => setFilterLowStockOnly(!filterLowStockOnly)}
          className={`modern-kpi-card cursor-pointer ${
            (activeSubTab === 'products' ? lowStockProducts.length : lowStockIngredients.length) > 0
              ? 'ring-1 ring-rose-500/50 bg-rose-50'
              : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-600 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                {isKhmer ? 'ការព្រមានស្តុកតិច' : 'Low Stock Alert'}
              </span>
            </div>
            {(activeSubTab === 'products' ? lowStockProducts.length : lowStockIngredients.length) > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
            )}
          </div>
          <p className="text-2xl font-black text-rose-600 font-mono mt-2 tracking-tight">
            {activeSubTab === 'products' ? lowStockProducts.length : lowStockIngredients.length}
          </p>
          <div className="flex items-center gap-1.5 mt-1 text-xs text-rose-600/90 font-medium">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{isKhmer ? 'ចុចដើម្បីត្រងមើល' : 'Click to filter'}</span>
          </div>
        </div>

        {/* Card 5: Disabled / Depleted Items */}
        <div className="modern-kpi-card">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-600 flex items-center justify-center">
              <AlertOctagon className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {activeSubTab === 'movements' 
                ? (isKhmer ? 'កត់ត្រានាំចូល' : 'Stock In Logs') 
                : (isKhmer ? 'ទំនិញត្រូវបានផ្អាក' : 'Auto-Disabled')}
            </span>
          </div>
          <p className="text-2xl font-black text-slate-900 font-mono mt-2 tracking-tight">
            {activeSubTab === 'movements'
              ? stockMovements.filter((m) => m.type === 'STOCK_IN').length
              : products.filter((p) => p.isAutoDisabled).length}
          </p>
          <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
            {activeSubTab === 'movements' 
              ? `${stockMovements.filter((m) => m.type === 'SPOILAGE').length} ${isKhmer ? 'កំណត់ត្រាខូចខាត' : 'spoilage logs'}`
              : (isKhmer ? 'ខ្វះគ្រឿងផ្សំរូបមន្ត' : 'BOM recipe depleted')}
          </p>
        </div>
      </div>

      {/* Modern Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="relative flex-1 max-w-lg">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeSubTab === 'products'
                ? (isKhmer ? 'ស្វែងរកទំនិញតាមឈ្មោះ ខ្មែរ/អង់គ្លេស SKU...' : 'Filter products by name, Khmer name, category, SKU...')
                : activeSubTab === 'ingredients'
                ? (isKhmer ? 'ស្វែងរកវត្ថុធាតុដើម (beans, milk, cups)...' : 'Search raw ingredients (beans, milk, cups)...')
                : (isKhmer ? 'ស្វែងរកលេខយោង ឈ្មោះទំនិញ អ្នកកត់ត្រា...' : 'Search movement ref, product name, operator...')
            }
            className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl py-2.5 pl-10 pr-12 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none transition shadow-xs font-sans"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 text-xs px-1.5 py-0.5 rounded hover:bg-slate-100 transition"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeSubTab === 'products' && (
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-white border border-slate-200 text-slate-700 text-xs font-medium rounded-xl py-2 px-3 focus:outline-none focus:border-emerald-500 shadow-xs transition cursor-pointer"
            >
              <option value="all">{isKhmer ? 'គ្រប់ប្រភេទទាំងអស់' : 'All Categories'}</option>
              {categories.filter((c) => c.id !== 'all').map((c) => (
                <option key={c.id} value={c.id}>
                  {isKhmer && c.nameKm ? c.nameKm : c.name}
                </option>
              ))}
            </select>
          )}

          {activeSubTab === 'movements' && (
            <div className="flex items-center gap-1 bg-slate-50/90 p-1 rounded-xl border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setMovementFilterType('all')}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  movementFilterType === 'all' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {isKhmer ? 'ទាំងអស់' : 'All'}
              </button>
              <button
                type="button"
                onClick={() => setMovementFilterType('STOCK_IN')}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  movementFilterType === 'STOCK_IN' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500 hover:text-emerald-300'
                }`}
              >
                📥 {isKhmer ? 'នាំចូល' : 'Stock In'}
              </button>
              <button
                type="button"
                onClick={() => setMovementFilterType('SALE_OUT')}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  movementFilterType === 'SALE_OUT' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-500 hover:text-sky-300'
                }`}
              >
                🛒 {isKhmer ? 'លក់ចេញ' : 'Sales'}
              </button>
              <button
                type="button"
                onClick={() => setMovementFilterType('SPOILAGE')}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  movementFilterType === 'SPOILAGE' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-500 hover:text-rose-700'
                }`}
              >
                🍂 {isKhmer ? 'ខូចខាត' : 'Spoilage'}
              </button>
              <button
                type="button"
                onClick={() => setMovementFilterType('ADJUSTMENT')}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                  movementFilterType === 'ADJUSTMENT' ? 'bg-amber-500 text-slate-950 shadow-sm' : 'text-slate-500 hover:text-amber-700'
                }`}
              >
                📋 {isKhmer ? 'កែសម្រួល' : 'Adjust'}
              </button>
            </div>
          )}

          {activeSubTab !== 'movements' && (
            <button
              type="button"
              aria-pressed={filterLowStockOnly}
              onClick={() => setFilterLowStockOnly(!filterLowStockOnly)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                filterLowStockOnly
                  ? 'bg-rose-600 text-white shadow-xs font-bold'
                  : 'bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              <span className="font-khmer">{isKhmer ? 'ត្រងស្តុកទាប' : 'Low Stock Only'}</span>
              {(activeSubTab === 'products' ? lowStockProducts.length : lowStockIngredients.length) > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/30 text-rose-700 border border-rose-500/40">
                  {activeSubTab === 'products' ? lowStockProducts.length : lowStockIngredients.length}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Tab 1: Menu Products Catalog Table with Standard Stock Actions */}
      {activeSubTab === 'products' && (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <p className="lg:hidden p-3 text-xs text-slate-600">{isKhmer ? 'អូសទៅឆ្វេងដើម្បីមើលព័ត៌មាន និងសកម្មភាព។' : 'Swipe left for details and actions.'}</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 uppercase tracking-wider text-[11px] text-slate-600 font-bold">
                <tr>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'មុខទំនិញ' : 'Product'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'ប្រភេទ' : 'Category'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'ថ្លៃដើម / តម្លៃលក់ / ចំណេញ' : 'Cost / Price / Margin'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'ស្តុក & ខ្នាត' : 'Physical Stock & UOM'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'កម្រិតប្រកាស' : 'Min Alert'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'ស្ថានភាព POS' : 'Terminal Status'}</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap font-khmer">{isKhmer ? 'សកម្មភាព' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {filteredProducts.map((product) => {
                  const minThreshold = product.minStock || 5;
                  const isLow = product.stock > 0 && product.stock <= minThreshold;
                  const isDepleted = product.stock <= 0;
                  const isAutoDisabled = product.isAutoDisabled;
                  const unitCost = product.cost !== undefined ? Number(product.cost) : Number(product.price) * 0.35;
                  const marginPct = product.price > 0 ? (((product.price - unitCost) / product.price) * 100).toFixed(0) : '0';

                  return (
                    <tr key={product.id} className="hover:bg-slate-50/80 transition group">
                      {/* Product Name & SKU */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden grid place-items-center bg-slate-100 text-slate-500 ring-1 ring-slate-200 shrink-0">
                            <Boxes className="w-5 h-5" aria-hidden="true" />
                            {product.imageUrl && (
                              <img key={product.imageUrl} src={product.imageUrl} alt=""
                                onError={event => { event.currentTarget.hidden = true; }}
                                className="absolute inset-0 w-full h-full object-cover bg-white" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 font-bold transition truncate max-w-xs">
                              {product.name}
                            </p>
                            {product.nameKm && product.nameKm !== product.name && (
                              <p className="text-xs text-amber-700/90 font-medium truncate max-w-xs mt-0.5">
                                {product.nameKm}
                              </p>
                            )}
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] text-slate-500 font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">
                                {product.sku}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-4">
                        {(() => {
                          const catObj = categories.find((c) => c.id === product.category || c.name === product.category);
                          const kmCat = (product.categoryKm && product.categoryKm !== product.category) 
                            ? product.categoryKm 
                            : (catObj?.nameKm || product.category);
                          const enCat = catObj?.name || product.category;
                          return (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-medium whitespace-nowrap shadow-xs font-khmer">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500/80 shrink-0"></span>
                              <span>{isKhmer ? kmCat : enCat}</span>
                            </span>
                          );
                        })()}
                      </td>

                      {/* Cost / Price / Margin */}
                      <td className="py-3 px-4">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-slate-900 text-sm font-bold">
                              ${product.price.toFixed(2)}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              +{marginPct}%
                            </span>
                          </div>
                          <span className="text-xs text-slate-700 block">
                            ៛{(Math.round(product.price * (khrExchangeRate || 4100))).toLocaleString()}
                          </span>
                          <span className="text-[11px] text-slate-400 block">
                            {isKhmer ? 'ថ្លៃដើម' : 'COGS'}: ${unitCost.toFixed(2)}
                          </span>
                        </div>
                      </td>

                      {/* Stock Count & UOM */}
                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => restockProduct(product.id, -1)}
                              disabled={product.stock <= 0}
                              className="w-6 h-6 rounded-lg bg-slate-100 border border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-200 flex items-center justify-center transition disabled:opacity-30 cursor-pointer font-bold"
                              title="Decrease 1"
                            >
                              -
                            </button>
                            <span
                              className={`min-w-[40px] text-center font-mono font-bold text-sm ${
                                isDepleted ? 'text-rose-500 font-extrabold line-through' : isLow ? 'text-rose-600 font-extrabold' : 'text-slate-900'
                              }`}
                            >
                              {product.stock}
                            </span>
                            <button
                              onClick={() => restockProduct(product.id, 1)}
                              className="w-6 h-6 rounded-lg bg-slate-100 border border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-200 flex items-center justify-center transition cursor-pointer font-bold"
                              title="Increase 1"
                            >
                              +
                            </button>
                            <button
                              onClick={() => handleQuickRestockProduct(product, 10)}
                              className="text-[10px] px-2 py-0.5 rounded-md bg-amber-500/15 hover:bg-amber-500/30 text-amber-700 font-bold border border-amber-500/30 transition ml-0.5 cursor-pointer"
                              title="Quick +10 units"
                            >
                              +10
                            </button>
                          </div>
                          <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-medium">
                            {product.uom || 'Cup'}
                          </span>
                        </div>
                      </td>

                      {/* Minimum Alert Threshold */}
                      <td className="py-3 px-4 font-mono">
                        <span className={`text-xs ${product.stock <= minThreshold ? 'text-rose-600 font-bold' : 'text-slate-500'}`}>
                          &le; {minThreshold} {product.uom || 'Cup'}
                        </span>
                      </td>

                      {/* POS Status */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        {isAutoDisabled ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold">
                            <XCircle className="w-3 h-3 text-rose-600" />
                            <span>Auto-Disabled</span>
                          </span>
                        ) : isDepleted ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold">
                            <XCircle className="w-3 h-3 text-rose-600" />
                            <span>Out of Stock</span>
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-600 text-white font-extrabold text-[11px] animate-pulse">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Low ({product.stock} left)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Live on POS</span>
                          </span>
                        )}
                      </td>

                      {/* Actions: Stock In, Adjustment, Duplicate, Edit, Delete */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Stock In Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenStockIn(product)}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-bold flex items-center gap-1 transition cursor-pointer shadow-xs"
                            title={isKhmer ? 'កត់ត្រានាំចូលស្តុក' : 'Receive Stock In'}
                          >
                            <ArrowDownToLine className="w-3.5 h-3.5" />
                            <span>{isKhmer ? 'នាំចូល' : '+ In'}</span>
                          </button>

                          {/* Adjustment / Spoilage Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenAdjustment(product)}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-bold flex items-center gap-1 transition cursor-pointer shadow-xs"
                            title={isKhmer ? 'កែសម្រួល / ខូចខាត' : 'Record Spoilage / Adjustment'}
                          >
                            <AlertOctagon className="w-3.5 h-3.5" />
                            <span>{isKhmer ? 'ខូច/កែ' : 'Adjust'}</span>
                          </button>

                          {/* Action Icon Cluster */}
                          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                            {/* Duplicate Product Specs */}
                            <button
                              onClick={() => handleDuplicate(product)}
                              className="p-1.5 rounded-lg hover:bg-white text-slate-600 hover:text-slate-900 shadow-xs transition cursor-pointer"
                              title={isKhmer ? "ចម្លងគំរូទំនិញនេះ (Duplicate)" : "Duplicate Product Specs"}
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>

                            {/* Edit Product Master */}
                            <button
                              onClick={() => handleEdit(product)}
                              className="p-1.5 rounded-lg hover:bg-white text-slate-600 hover:text-emerald-700 shadow-xs transition cursor-pointer"
                              title="Edit Product Specs"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => handleDelete(product)}
                              className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-500 hover:text-rose-600 transition cursor-pointer"
                              title="Delete Product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Raw Ingredients & Recipe BOM Table */}
      {activeSubTab === 'ingredients' && (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <p className="lg:hidden p-3 text-xs text-slate-600">{isKhmer ? 'អូសទៅឆ្វេងដើម្បីមើលព័ត៌មាន និងសកម្មភាព។' : 'Swipe left for details and actions.'}</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 uppercase tracking-wider text-[11px] text-slate-600 font-bold">
                <tr>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'វត្ថុធាតុដើម & រូបមន្ត' : 'Raw Material & Recipes'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'ខ្នាត & ប្រភេទ' : 'UOM & Category'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'ស្តុកបច្ចុប្បន្ន' : 'Current Physical Stock'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'កម្រិតសុវត្ថិភាព' : 'Safety Min Alert'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'ថ្លៃដើម & តម្លៃស្តុក' : 'Unit Cost & Asset Val'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'ស្ថានភាព' : 'Status Alert'}</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap font-khmer">{isKhmer ? 'សកម្មភាព' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {filteredIngredients.map((ing) => {
                  const isLow = ing.stock <= ing.minThreshold && ing.stock > 0;
                  const isDepleted = ing.stock <= 0;
                  const unitCost = Number(ing.costPerUnit) || 0;
                  const totalValUSD = Math.round(unitCost * (Number(ing.stock) || 0) * 100) / 100;
                  const totalValKHR = Math.round(totalValUSD * (khrExchangeRate || 4100));

                  // Find which menu products use this ingredient in their recipe BOM
                  const linkedProducts = products.filter(
                    (p) => Array.isArray(p.recipe) && p.recipe.some((r) => r.ingredientId === ing.id)
                  );

                  return (
                    <tr key={ing.id} className="hover:bg-slate-50/80 transition group">
                      {/* Name, Khmer Name, SKU & Linked Recipes */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-950/70 to-slate-900 border border-amber-200 flex items-center justify-center text-amber-500 font-bold shrink-0 text-lg shadow-sm">
                            {ing.unit === 'g' ? '🫘' : ing.unit === 'ml' ? '🥛' : ing.unit === 'cups' ? '🥤' : '🥐'}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 font-bold transition">
                              {ing.name}
                            </p>
                            {ing.nameKm && ing.nameKm !== ing.name && (
                              <p className="text-xs text-amber-700/90 font-medium mt-0.5">
                                {ing.nameKm}
                              </p>
                            )}
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span className="text-[10px] text-slate-500 font-mono bg-white px-1.5 py-0.5 rounded border border-slate-200">
                                {ing.id}
                              </span>
                              {linkedProducts.length > 0 ? (
                                <span className="text-[11px] text-amber-600/90 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 flex items-center gap-1 font-medium">
                                  <Coffee className="w-3 h-3 text-amber-600 shrink-0" />
                                  <span>
                                    {isKhmer ? `ប្រើក្នុង ${linkedProducts.length} មុខ:` : `Used in ${linkedProducts.length} drinks:`} {linkedProducts.map((p) => p.name).slice(0, 2).join(', ')}{linkedProducts.length > 2 ? '...' : ''}
                                  </span>
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-400 italic">
                                  {isKhmer ? 'មិនទាន់ភ្ជាប់ក្នុងរូបមន្ត' : 'Not linked to recipes yet'}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category & Unit */}
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-medium whitespace-nowrap">
                          {ing.category || 'General'} ({ing.unit})
                        </span>
                      </td>

                      {/* Current Stock */}
                      <td className="py-3.5 px-4 font-mono font-extrabold text-sm whitespace-nowrap">
                        <span className={isDepleted ? 'text-rose-500 line-through' : isLow ? 'text-rose-600' : 'text-slate-900'}>
                          {(Number(ing.stock) || 0).toLocaleString()} <span className="text-xs text-slate-500 font-normal">{ing.unit}</span>
                        </span>
                      </td>

                      {/* Safety Min Alert */}
                      <td className="py-3.5 px-4 font-mono text-xs whitespace-nowrap">
                        <span className={ing.stock <= ing.minThreshold ? 'text-rose-600 font-bold' : 'text-slate-500'}>
                          &le; {(Number(ing.minThreshold) || 0).toLocaleString()} {ing.unit}
                        </span>
                      </td>

                      {/* Cost & Asset Valuation */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-mono text-xs font-bold text-emerald-600 block">
                          ${totalValUSD.toFixed(2)}
                        </span>
                        <span className="text-xs text-slate-500 block mt-0.5">
                          ៛{totalValKHR.toLocaleString()}
                        </span>
                        <span className="text-[11px] text-slate-400 block">
                          @${unitCost.toFixed(3)}/{ing.unit}
                        </span>
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {isDepleted ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold shadow-sm">
                            <XCircle className="w-3 h-3 text-rose-600" />
                            <span>{isKhmer ? '❌ អស់ពីស្តុក' : 'Depleted'}</span>
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-600 text-white font-extrabold text-[11px] animate-pulse shadow-sm">
                            <AlertTriangle className="w-3 h-3" />
                            <span>{isKhmer ? '⚠️ ស្តុកទាប' : 'Low Stock'}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{isKhmer ? '✓ គ្រប់គ្រាន់' : 'Plentiful'}</span>
                          </span>
                        )}
                      </td>

                      {/* Standard Workflow Actions: Quick Restock Chip + Actions Cluster */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          {/* Quick One-Tap Restock Chip */}
                          <button
                            type="button"
                            onClick={() => handleQuickRestockIngredient(ing)}
                            className="quick-restock-chip"
                            title={isKhmer ? `ចុចដើម្បីបន្ថែមស្តុក +${ing.unit === 'g' ? '500g' : ing.unit === 'ml' ? '1,000ml' : '50 units'}` : `Quick restock +${ing.unit === 'g' ? '500g' : ing.unit === 'ml' ? '1,000ml' : '50 units'}`}
                          >
                            <Plus className="w-3 h-3 stroke-[3]" />
                            <span>
                              +{ing.unit === 'g' ? '500g' : ing.unit === 'ml' ? '1,000ml' : '50 units'}
                            </span>
                          </button>

                          {/* Workflow Action Buttons Cluster */}
                          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                            {/* Receive Stock In Modal */}
                            <button
                              type="button"
                              onClick={() => handleOpenStockIn(ing)}
                              className="p-1.5 rounded-lg hover:bg-emerald-50 text-slate-500 hover:text-emerald-600 transition cursor-pointer"
                              title={isKhmer ? 'កត់ត្រានាំចូលស្តុកលម្អិត (+ In)' : 'Receive Detailed Stock In'}
                            >
                              <ArrowDownToLine className="w-3.5 h-3.5" />
                            </button>

                            {/* Adjustment / Spoilage Modal */}
                            <button
                              type="button"
                              onClick={() => handleOpenAdjustment(ing)}
                              className="p-1.5 rounded-lg hover:bg-amber-50 text-slate-500 hover:text-amber-600 transition cursor-pointer"
                              title={isKhmer ? 'កែសម្រួលស្តុក ឬខូចខាត (Adjust)' : 'Record Spoilage / Adjustment'}
                            >
                              <Scale className="w-3.5 h-3.5" />
                            </button>

                            {/* Duplicate Ingredient */}
                            <button
                              type="button"
                              onClick={() => handleDuplicateIngredient(ing)}
                              className="p-1.5 rounded-lg hover:bg-white text-slate-600 hover:text-slate-900 shadow-xs transition cursor-pointer"
                              title={isKhmer ? 'ចម្លងគំរូគ្រឿងផ្សំនេះ (Duplicate)' : 'Duplicate Ingredient Specs'}
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>

                            {/* Edit Master Details */}
                            <button
                              type="button"
                              onClick={() => handleEditIngredient(ing)}
                              className="p-1.5 rounded-lg hover:bg-white text-slate-600 hover:text-emerald-700 shadow-xs transition cursor-pointer"
                              title={isKhmer ? 'កែសម្រួលព័ត៌មាន (Edit)' : 'Edit Ingredient Specs'}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete */}
                            <button
                              type="button"
                              onClick={() => handleDeleteIngredient(ing)}
                              className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-500 hover:text-rose-600 transition cursor-pointer"
                              title={isKhmer ? 'លុបចេញពីបញ្ជី (Delete)' : 'Delete Ingredient'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Stock Stock history Ledger */}
      {activeSubTab === 'movements' && (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 uppercase tracking-wider text-[11px] text-slate-600 font-bold">
                <tr>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'កាលបរិច្ឆេទ & ម៉ោង' : 'Date & Time'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'ប្រភេទប្រតិបត្តិការ' : 'Movement Type'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'មុខទំនិញ' : 'Product'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'បរិមាណ' : 'Qty Delta'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'ស្តុកនៅសល់' : 'Balance'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'តម្លៃ / ថ្លៃដើម' : 'Cost / Value'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'លេខយោង & មូលហេតុ' : 'Reference & Reason'}</th>
                  <th className="py-3.5 px-4 whitespace-nowrap font-khmer">{isKhmer ? 'អ្នកកត់ត្រា' : 'Operator'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {filteredMovements.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="py-12 text-center text-slate-400">
                      <History className="w-8 h-8 mx-auto mb-2 opacity-40" />
                      <p className="text-sm font-semibold">{isKhmer ? 'មិនមានប្រវត្តិប្រតិបត្តិការស្តុកនៅឡើយទេ' : 'No stock movements recorded yet'}</p>
                      <p className="text-xs text-slate-400 mt-1">{isKhmer ? 'រាល់ការលក់ ការនាំចូលស្តុក ឬការខូចខាតនឹងបង្ហាញនៅទីនេះ' : 'All POS sales, receiving stock-in, and waste adjustments will log here automatically'}</p>
                    </td>
                  </tr>
                ) : (
                  filteredMovements.map((mov) => {
                    const isPositive = mov.quantity > 0;
                    return (
                      <tr key={mov.id} className="hover:bg-slate-100/40 transition modern-table-row">
                        {/* Timestamp */}
                        <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                          {new Date(mov.date).toLocaleDateString()} {new Date(mov.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>

                        {/* Movement Type */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          {mov.type === 'STOCK_IN' && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                              <ArrowDownToLine className="w-3 h-3" />
                              <span>{isKhmer ? 'នាំចូលស្តុក' : 'Stock In'}</span>
                            </span>
                          )}
                          {mov.type === 'SALE_OUT' && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 font-bold border border-sky-200 text-[11px] font-bold">
                              <ShoppingBag className="w-3 h-3" />
                              <span>{isKhmer ? 'លក់ចេញ' : 'Sale Out'}</span>
                            </span>
                          )}
                          {mov.type === 'SPOILAGE' && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 border border-rose-200 text-[11px] font-bold">
                              <AlertOctagon className="w-3 h-3" />
                              <span>{isKhmer ? 'ខូចខាត / ហួសកាល' : 'Spoilage / Waste'}</span>
                            </span>
                          )}
                          {mov.type === 'ADJUSTMENT' && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 border border-amber-200/60 text-[11px] font-bold">
                              <History className="w-3 h-3" />
                              <span>{isKhmer ? 'កែសម្រួលស្តុក' : 'Adjustment'}</span>
                            </span>
                          )}
                        </td>

                        {/* Product */}
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900 text-sm">{mov.productName}</p>
                          {mov.productNameKm && mov.productNameKm !== mov.productName && (
                            <p className="text-xs text-amber-700/90 font-medium mt-0.5">{mov.productNameKm}</p>
                          )}
                        </td>

                        {/* Quantity Delta */}
                        <td className="py-3 px-4 font-mono font-bold text-sm">
                          <span className={isPositive ? 'text-emerald-600' : 'text-rose-600'}>
                            {isPositive ? `+${mov.quantity}` : mov.quantity}
                          </span>
                        </td>

                        {/* Balance */}
                        <td className="py-3 px-4 font-mono text-slate-700">
                          {mov.newStock}
                        </td>

                        {/* Cost & Total Value */}
                        <td className="py-3 px-4 font-mono">
                          {mov.unitCost ? (
                            <div>
                              <span className="text-emerald-600 font-bold block">${Number(mov.totalCost || (mov.unitCost * Math.abs(mov.quantity))).toFixed(2)}</span>
                              <span className="text-[11px] text-slate-400 block">@${Number(mov.unitCost).toFixed(2)}/u</span>
                            </div>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>

                        {/* Reference / Supplier / Reason */}
                        <td className="py-3 px-4">
                          <div className="space-y-0.5">
                            {mov.reference && (
                              <span className="text-[10px] font-mono font-bold text-amber-600 bg-white px-1.5 py-0.5 rounded border border-slate-200 inline-block">
                                {mov.reference}
                              </span>
                            )}
                            {mov.supplier && (
                              <p className="text-xs text-slate-700 flex items-center gap-1">
                                <Truck className="w-3 h-3 text-slate-400" />
                                <span>{mov.supplier}</span>
                              </p>
                            )}
                            {mov.reason && (
                              <p className="text-xs text-slate-500 italic">
                                {mov.reason}
                              </p>
                            )}
                            {mov.notes && (
                              <p className="text-xs text-slate-400">
                                {mov.notes}
                              </p>
                            )}
                          </div>
                        </td>

                        {/* Operator */}
                        <td className="py-3 px-4 font-medium text-slate-700 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <User className="w-3 h-3 text-slate-400" />
                            <span>{mov.operator || 'System'}</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Universal Stock Operations Modal (Handles Stock In + Spoilage/Adjustment for both Products & Ingredients) */}
      <StockOperationModal
        isOpen={isStockOpModalOpen}
        onClose={() => {
          setIsStockOpModalOpen(false);
          setStockOpTarget(null);
        }}
        initialMode={stockOpMode}
        targetItem={stockOpTarget}
      />

      {/* Raw Ingredient Create / Edit Modal */}
      <IngredientFormModal
        isOpen={isIngredientModalOpen}
        onClose={() => {
          setIsIngredientModalOpen(false);
          setEditingIngredient(null);
        }}
        ingredientToEdit={editingIngredient}
      />

      {/* Product Form Modal */}
      <CategoryModal isOpen={categoryOpen} onClose={() => setCategoryOpen(false)} />
      <ProductFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        productToEdit={editingProduct}
      />

      {/* F&B Standard Daily Waste & Dial-In Logger Modal */}
      <DailyWasteModal
        isOpen={isDailyWasteModalOpen}
        onClose={() => setIsDailyWasteModalOpen(false)}
      />

      {/* F&B Standard Physical Stocktake & Variance Audit Modal */}
      <StocktakeAuditModal
        isOpen={isStocktakeAuditModalOpen}
        onClose={() => setIsStocktakeAuditModalOpen(false)}
      />
    </div>
  );
};
