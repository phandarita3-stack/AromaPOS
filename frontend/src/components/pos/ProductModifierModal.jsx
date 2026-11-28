import React, { useState, useMemo, useEffect } from 'react';
import { 
  X, 
  Plus, 
  Sparkles, 
  Check, 
  Coffee, 
  Flame, 
  Snowflake, 
  Sliders, 
  ShieldAlert,
  Milk,
  Utensils,
  Layers,
  Thermometer,
  CupSoda
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { MODIFIER_GROUPS } from '../../services/coffeeData';

export const ProductModifierModal = ({ product, isOpen, onClose, onConfirm }) => {
  const { isKhmer, formatKHR } = useLanguage();

  const [selectedModifiers, setSelectedModifiers] = useState({
    temperature: 'temp-hot',
    size: 'sz-reg',
    sweetness: 'sw-100',
    ice: 'ice-100',
    milk: 'm-whole',
    shots: 's-standard',
    beans: 'b-house',
    syrup: 'syr-none',
    toppings: 'top-none',
    prep: 'prep-std'
  });
  const [customNotes, setCustomNotes] = useState('');

  // Reset modifiers smartly based on product type whenever opened
  useEffect(() => {
    if (product) {
      const isPastry = product.category === 'Pastries';
      const isIced = product.category === 'Iced Coffee' || product.category === 'Frappe' || (product.name && product.name.toLowerCase().includes('iced'));
      const isFrappe = product.category === 'Frappe' || (product.name && product.name.toLowerCase().includes('frappe'));

      setSelectedModifiers({
        temperature: isFrappe ? 'temp-frappe' : (isIced ? 'temp-iced' : 'temp-hot'),
        size: 'sz-reg',
        sweetness: 'sw-100',
        ice: isIced ? 'ice-100' : 'ice-0',
        milk: 'm-whole',
        shots: 's-standard',
        beans: 'b-house',
        syrup: 'syr-none',
        toppings: 'top-none',
        prep: isPastry ? 'prep-warm' : 'prep-std'
      });
      setCustomNotes('');
    }
  }, [product]);

  // Dynamically calculate additional modifier price
  const modifierPriceDelta = useMemo(() => {
    let delta = 0;
    MODIFIER_GROUPS.forEach((group) => {
      const selectedId = selectedModifiers[group.id];
      const opt = group.options.find((o) => o.id === selectedId);
      if (opt && typeof opt.price === 'number') {
        delta += opt.price;
      }
    });
    return Math.round(delta * 100) / 100;
  }, [selectedModifiers]);

  const selectedSizeOption = useMemo(() => {
    const sizeGroup = MODIFIER_GROUPS.find((g) => g.id === 'size');
    return sizeGroup?.options.find((o) => o.id === selectedModifiers.size);
  }, [selectedModifiers.size]);

  if (!isOpen || !product) return null;

  const isPastry = product.category === 'Pastries';
  const isBeanBag = product.category === 'Beans';

  const handleSelect = (groupId, optionId) => {
    setSelectedModifiers((prev) => {
      const next = { ...prev, [groupId]: optionId };
      // Auto-adjust ice if user changes temperature
      if (groupId === 'temperature') {
        if (optionId === 'temp-hot') {
          next.ice = 'ice-0';
        } else if (optionId === 'temp-iced') {
          if (prev.ice === 'ice-0') next.ice = 'ice-100';
        } else if (optionId === 'temp-frappe') {
          next.ice = 'ice-100';
        }
      }
      return next;
    });
  };

  const finalUnitPrice = Math.max(0, Math.round((product.price + modifierPriceDelta) * 100) / 100);

  const getSelectedLabels = () => {
    const labels = [];
    MODIFIER_GROUPS.forEach((group) => {
      const opt = group.options.find((o) => o.id === selectedModifiers[group.id]);
      if (opt) {
        const optName = isKhmer && opt.nameKm ? opt.nameKm : opt.name;
        if (group.id === 'size' && !isPastry && !isBeanBag) {
          labels.push(isKhmer ? `ទំហំ: ${optName}` : `Size: ${opt.name}`);
        } else if (group.id === 'temperature' && opt.id !== 'temp-hot' && !isPastry) {
          labels.push(optName);
        } else if (group.id === 'sweetness' && opt.id !== 'sw-100' && !isPastry) {
          labels.push(isKhmer ? `ស្ករ: ${optName}` : `Sugar: ${opt.name}`);
        } else if (group.id === 'ice' && opt.id !== 'ice-100' && opt.id !== 'ice-0' && !isPastry) {
          labels.push(isKhmer ? `ទឹកកក: ${optName}` : `Ice: ${opt.name}`);
        } else if (opt.price > 0) {
          labels.push(optName);
        } else if (group.id === 'prep' && opt.id !== 'prep-std') {
          labels.push(optName);
        }
      }
    });
    return labels;
  };

  const handleAddToCart = () => {
    const formattedModifiers = {};
    MODIFIER_GROUPS.forEach((g) => {
      const opt = g.options.find((o) => o.id === selectedModifiers[g.id]);
      if (opt) {
        formattedModifiers[g.id] = isKhmer && opt.nameKm ? opt.nameKm : opt.name;
      }
    });

    onConfirm({
      product,
      modifiers: formattedModifiers,
      modifierLabels: getSelectedLabels(),
      finalUnitPrice,
      notes: customNotes.trim()
    });
    onClose();
  };

  const displayName = isKhmer && product.nameKm ? product.nameKm : product.name;
  const displayCategory = isKhmer && product.categoryKm ? product.categoryKm : product.category;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in select-none">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <img
              src={product.imageUrl}
              alt={displayName}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover ring-2 ring-emerald-500/30 shadow-md shrink-0"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80';
              }}
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {displayCategory}
                </span>
                <span className="text-xs text-slate-500 font-mono">#{product.sku || 'SKU-001'}</span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">{displayName}</h3>
              <p className="text-xs text-slate-600">
                {isKhmer ? 'តម្លៃដើម:' : 'Base Retail:'} <strong className="text-emerald-700 font-mono">${product.price.toFixed(2)}</strong>
                <span className="text-[11px] text-slate-500 font-mono ml-1">({formatKHR(product.price)})</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body: Customization Options Matrix */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          
          {/* SECTION 1: Cup Size Selection (if beverage) */}
          {!isPastry && !isBeanBag && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <Coffee className="w-3.5 h-3.5 text-amber-500" />
                  <span>{isKhmer ? '១. ជ្រើសរើសទំហំកែវ' : '1. Cup Size Selection'}</span>
                </label>
                <span className="text-[11px] text-amber-400 font-medium">
                  {isKhmer ? 'កំពុងជ្រើស:' : 'Selected:'} {isKhmer && selectedSizeOption?.nameKm ? selectedSizeOption.nameKm : selectedSizeOption?.name}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {MODIFIER_GROUPS.find((g) => g.id === 'size')?.options.map((opt) => {
                  const isSelected = selectedModifiers.size === opt.id;
                  const optName = isKhmer && opt.nameKm ? opt.nameKm : opt.name;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelect('size', opt.id)}
                      className={`p-2.5 rounded-2xl border text-center transition flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                        isSelected
                          ? 'bg-amber-50 border-amber-500 text-amber-200 ring-2 ring-amber-500/40 shadow-md font-bold'
                          : 'bg-slate-50/80 border-slate-200 text-slate-500 hover:border-slate-200 hover:text-slate-800'
                      }`}
                    >
                      <span className="text-xs">{optName}</span>
                      <span className="text-[10px] font-mono text-amber-400 font-semibold">
                        {opt.price > 0 ? `+$${opt.price.toFixed(2)}` : (isKhmer ? 'ធម្មតា' : 'Standard')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 2: Temperature & Temperature Presets (if beverage) */}
          {!isPastry && !isBeanBag && (
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <Thermometer className="w-3.5 h-3.5 text-amber-500" />
                <span>{isKhmer ? '២. សីតុណ្ហភាពភេសជ្ជៈ' : '2. Temperature Preparation'}</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {MODIFIER_GROUPS.find((g) => g.id === 'temperature')?.options.map((opt) => {
                  const isSelected = selectedModifiers.temperature === opt.id;
                  const optName = isKhmer && opt.nameKm ? opt.nameKm : opt.name;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelect('temperature', opt.id)}
                      className={`py-2 px-3 rounded-xl border text-center transition text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 ${
                        isSelected
                          ? opt.id === 'temp-hot'
                            ? 'bg-orange-600 border-orange-400 text-slate-900 shadow-md'
                            : 'bg-sky-500 border-sky-400 text-slate-900 shadow-md'
                          : 'bg-slate-50/80 border-slate-200 text-slate-700 hover:border-slate-200'
                      }`}
                    >
                      {opt.id === 'temp-hot' ? <Flame className="w-3.5 h-3.5" /> : <Snowflake className="w-3.5 h-3.5" />}
                      <span>{optName}</span>
                      {opt.price > 0 && <span className="font-mono text-[10px]">+$0.50</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 3: Sweetness Score & Ice Level Score */}
          {!isPastry && !isBeanBag && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Sweetness Score */}
              <div className="space-y-2 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200">
                <label className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center justify-between">
                  <span>{isKhmer ? 'កម្រិតជាតិស្ករ' : 'Sweetness Score'}</span>
                  <span className="text-[10px] text-slate-500 font-mono">Sugar Level</span>
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {MODIFIER_GROUPS.find((g) => g.id === 'sweetness')?.options.map((opt) => {
                    const isSelected = selectedModifiers.sweetness === opt.id;
                    const optName = isKhmer && opt.nameKm ? opt.nameKm : opt.name;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelect('sweetness', opt.id)}
                        className={`p-1.5 rounded-xl border text-center transition text-[11px] font-semibold cursor-pointer truncate ${
                          isSelected
                            ? 'bg-amber-600 border-amber-400 text-slate-900 font-black shadow-sm'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-200'
                        }`}
                      >
                        {optName}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ice Level Score */}
              <div className="space-y-2 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200">
                <label className="text-xs font-bold uppercase tracking-wider text-sky-400 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Snowflake className="w-3.5 h-3.5" />
                    <span>{isKhmer ? 'កម្រិតទឹកកក' : 'Ice Level Score'}</span>
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">Ice Level</span>
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {MODIFIER_GROUPS.find((g) => g.id === 'ice')?.options.map((opt) => {
                    const isSelected = selectedModifiers.ice === opt.id;
                    const optName = isKhmer && opt.nameKm ? opt.nameKm : opt.name;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelect('ice', opt.id)}
                        className={`p-1.5 rounded-xl border text-center transition text-[11px] font-semibold cursor-pointer truncate ${
                          isSelected
                            ? 'bg-sky-500 border-sky-400 text-slate-900 font-black shadow-sm'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-200'
                        }`}
                      >
                        {optName}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 4: Milk Selection */}
          {!isPastry && !isBeanBag && (
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Milk className="w-3.5 h-3.5 text-amber-500" />
                  <span>{isKhmer ? '៣. ប្រភេទទឹកដោះគោ' : '3. Milk Base Selection'}</span>
                </span>
                <span className="text-[10px] text-slate-400">Dairy & Plant-Based</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {MODIFIER_GROUPS.find((g) => g.id === 'milk')?.options.map((opt) => {
                  const isSelected = selectedModifiers.milk === opt.id;
                  const optName = isKhmer && opt.nameKm ? opt.nameKm : opt.name;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelect('milk', opt.id)}
                      className={`p-2 rounded-xl border text-left transition text-xs flex flex-col justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-amber-50 border-amber-500 text-amber-200 ring-1 ring-amber-500/40 font-bold'
                          : 'bg-slate-50/80 border-slate-200 text-slate-700 hover:border-slate-200'
                      }`}
                    >
                      <span className="truncate block">{optName}</span>
                      <span className="text-[10px] font-mono text-slate-500 mt-1">
                        {opt.price > 0 ? `+$${opt.price.toFixed(2)}` : '+$0'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 5: Espresso Intensity & Bean Blend */}
          {!isPastry && !isBeanBag && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Espresso Shots */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
                  <span>{isKhmer ? 'កម្រិតកាហ្វេ Espresso' : 'Espresso Intensity'}</span>
                  <span className="text-[10px] text-amber-400">Shots</span>
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {MODIFIER_GROUPS.find((g) => g.id === 'shots')?.options.map((opt) => {
                    const isSelected = selectedModifiers.shots === opt.id;
                    const optName = isKhmer && opt.nameKm ? opt.nameKm : opt.name;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelect('shots', opt.id)}
                        className={`p-2 rounded-xl border text-center transition flex flex-col items-center justify-center cursor-pointer ${
                          isSelected
                            ? 'bg-amber-50 border-amber-500 text-amber-200 ring-1 ring-amber-500/40 font-bold'
                            : 'bg-slate-50/80 border-slate-200 text-slate-500 hover:border-slate-200'
                        }`}
                      >
                        <span className="truncate text-[11px]">{optName}</span>
                        <span className="text-[10px] font-mono text-amber-400 font-semibold mt-0.5">
                          {opt.price > 0 ? `+$${opt.price.toFixed(2)}` : '+$0'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bean Blend */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
                  <span>{isKhmer ? 'ប្រភេទគ្រាប់កាហ្វេ' : 'Bean Origin'}</span>
                  <span className="text-[10px] text-amber-400">Single Origin</span>
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {MODIFIER_GROUPS.find((g) => g.id === 'beans')?.options.map((opt) => {
                    const isSelected = selectedModifiers.beans === opt.id;
                    const optName = isKhmer && opt.nameKm ? opt.nameKm : opt.name;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelect('beans', opt.id)}
                        className={`p-2 rounded-xl border text-center transition flex flex-col items-center justify-center cursor-pointer ${
                          isSelected
                            ? 'bg-amber-50 border-amber-500 text-amber-200 ring-1 ring-amber-500/40 font-bold'
                            : 'bg-slate-50/80 border-slate-200 text-slate-500 hover:border-slate-200'
                        }`}
                      >
                        <span className="truncate text-[11px]">{optName}</span>
                        <span className="text-[10px] font-mono text-amber-400 font-semibold mt-0.5">
                          {opt.price > 0 ? `+$${opt.price.toFixed(2)}` : '+$0'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 6: Artisan Syrups & Premium Toppings */}
          {!isPastry && !isBeanBag && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Syrups */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
                  <span>{isKhmer ? 'រសជាតិទឹកស៊ីរ៉ូបន្ថែម' : 'Artisan Syrups'}</span>
                  <span className="text-[10px] text-slate-400">Flavoring</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {MODIFIER_GROUPS.find((g) => g.id === 'syrup')?.options.map((opt) => {
                    const isSelected = selectedModifiers.syrup === opt.id;
                    const optName = isKhmer && opt.nameKm ? opt.nameKm : opt.name;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelect('syrup', opt.id)}
                        className={`p-2 rounded-xl border text-center transition text-xs cursor-pointer truncate ${
                          isSelected
                            ? 'bg-amber-50 border-amber-500 text-amber-200 ring-1 ring-amber-500/40 font-bold'
                            : 'bg-slate-50/80 border-slate-200 text-slate-500 hover:border-slate-200'
                        }`}
                      >
                        <span className="truncate text-[11px] block">{optName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Toppings & Foams */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between">
                  <span>{isKhmer ? 'គ្រឿងបន្ថែម & ពពុះ' : 'Toppings & Cold Foam'}</span>
                  <span className="text-[10px] text-slate-400">Add-ons</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {MODIFIER_GROUPS.find((g) => g.id === 'toppings')?.options.map((opt) => {
                    const isSelected = selectedModifiers.toppings === opt.id;
                    const optName = isKhmer && opt.nameKm ? opt.nameKm : opt.name;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelect('toppings', opt.id)}
                        className={`p-2 rounded-xl border text-center transition text-xs cursor-pointer truncate ${
                          isSelected
                            ? 'bg-amber-50 border-amber-500 text-amber-200 ring-1 ring-amber-500/40 font-bold'
                            : 'bg-slate-50/80 border-slate-200 text-slate-500 hover:border-slate-200'
                        }`}
                      >
                        <span className="truncate text-[11px] block">{optName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 7: Bakery / Food Preparation Options */}
          {isPastry && (
            <div className="space-y-2 p-4 rounded-2xl bg-amber-50 border border-amber-200/60">
              <label className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Utensils className="w-3.5 h-3.5 text-amber-400" />
                <span>{isKhmer ? 'ការរៀបចំនំ & ដុតកម្ដៅ' : 'Bakery Prep & Warm Up'}</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {MODIFIER_GROUPS.find((g) => g.id === 'prep')?.options.map((opt) => {
                  const isSelected = selectedModifiers.prep === opt.id;
                  const optName = isKhmer && opt.nameKm ? opt.nameKm : opt.name;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelect('prep', opt.id)}
                      className={`p-2.5 rounded-xl border text-center transition text-xs font-bold cursor-pointer ${
                        isSelected
                          ? 'bg-amber-600 border-amber-400 text-slate-900 shadow-md'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-200'
                      }`}
                    >
                      <span>{optName}</span>
                      {opt.price > 0 && <span className="block text-[10px] font-mono mt-0.5">+$0.50</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Special Preparation Notes */}
          <div className="space-y-1.5 pt-2 border-t border-slate-200">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
              {isKhmer ? 'ចំណាំពិសេសសម្រាប់អ្នកឆុង' : 'Barista Station Special Notes'}
            </label>
            <input
              type="text"
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder={isKhmer ? 'ឧ. ក្តៅខ្លាំង, ផ្អែមតិច, ដាក់ទឹកដោះគោដាច់ដោយឡែក...' : 'e.g. Extra hot, double cupped, split milk...'}
              className="w-full bg-slate-50/80 border border-slate-200 focus:border-amber-500 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none transition"
            />
          </div>
        </div>

        {/* Modal Footer CTA with Real-Time Total Price */}
        <div className="p-4 sm:p-5 border-t border-slate-200 bg-white flex items-center justify-between gap-4 shrink-0">
          <div>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold block">
              {isKhmer ? 'តម្លៃទំនិញរួមបញ្ចូលការកែប្រែ' : 'Configured Item Price'}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-emerald-700 font-mono">
                ${finalUnitPrice.toFixed(2)}
              </span>
              <span className="text-xs text-emerald-600 font-mono">
                ({formatKHR(finalUnitPrice)})
              </span>
              {modifierPriceDelta > 0 && (
                <span className="text-xs text-slate-500 font-mono">
                  (${product.price.toFixed(2)} base + ${modifierPriceDelta.toFixed(2)} mods)
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            className="py-3 px-6 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm rounded-xl shadow-md flex items-center gap-2 transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>
              {isKhmer 
                ? `បញ្ចូលក្នុងវិក្កយបត្រ ($${finalUnitPrice.toFixed(2)})` 
                : `Add Customized Item ($${finalUnitPrice.toFixed(2)})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductModifierModal;
