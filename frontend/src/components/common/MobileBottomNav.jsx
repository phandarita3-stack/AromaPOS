'use client';

import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { ShoppingCart, Receipt, ChefHat, Menu, LayoutDashboard } from 'lucide-react';

export const MobileBottomNav = () => {
  const {
    activeTab, setActiveTab, cartTotals, permissions, theme, isMobileMenuOpen, setIsMobileMenuOpen
  } = useApp();
  const { isKhmer } = useLanguage();
  const light = theme === 'white';
  const tabs = [
    ['dashboard', LayoutDashboard, isKhmer ? 'ផ្ទាំងគ្រប់គ្រង' : 'Dashboard'],
    ['pos', ShoppingCart, isKhmer ? 'គិតប្រាក់' : 'POS'],
    ['orders', Receipt, isKhmer ? 'ការកុម្ម៉ង់' : 'Orders'],
    ['kds', ChefHat, isKhmer ? 'ផ្ទះបាយ' : 'Kitchen']
  ].filter(([id]) => permissions.allowedTabs.includes(id));
  tabs.push(['menu', Menu, isKhmer ? 'ម៉ឺនុយ' : 'Menu']);

  return (
    <nav aria-label={isKhmer ? 'ម៉ឺនុយ' : 'Quick navigation'}
      className={`fixed inset-x-0 bottom-0 z-40 grid md:hidden border-t pb-[env(safe-area-inset-bottom)] ${light ? 'bg-[#fffdf8] border-stone-200 text-stone-600' : 'bg-[#09101d] border-slate-800 text-slate-300'}`}
      style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
      {tabs.map(([id, Icon, label]) => (
        <button key={id} type="button" aria-current={activeTab === id ? 'page' : undefined}
          aria-label={label}
          aria-controls={id === 'menu' ? 'staff-menu' : undefined}
          aria-expanded={id === 'menu' ? isMobileMenuOpen : undefined}
          onClick={() => id === 'menu' ? setIsMobileMenuOpen(true) : setActiveTab(id)}
          className={`relative min-w-0 h-16 flex flex-col justify-center items-center gap-1 px-1 text-[10px] sm:text-[11px] leading-tight font-semibold outline-none transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500 ${activeTab === id ? (light ? 'text-amber-800 bg-amber-50/80' : 'text-amber-300 bg-amber-400/10') : (light ? 'hover:bg-stone-100' : 'hover:bg-slate-800/60')}`}>
          {activeTab === id && (
            <span aria-hidden="true" className={`absolute top-0 h-0.5 w-7 rounded-b-full ${light ? 'bg-amber-600' : 'bg-amber-400'}`} />
          )}
          <span className="relative flex h-5 items-center">
            <Icon size={20} strokeWidth={activeTab === id ? 2.5 : 2} />
            {id === 'pos' && cartTotals.itemCount > 0 && (
              <span className={`absolute -top-2 -right-3 min-w-4 h-4 px-1 rounded-full text-[9px] leading-4 text-center font-bold ${light ? 'bg-amber-600 text-white' : 'bg-amber-400 text-stone-950'}`}>{cartTotals.itemCount}</span>
            )}
          </span>
          <span className="w-full truncate px-0.5">{label}</span>
        </button>
      ))}
    </nav>
  );
};

export default MobileBottomNav;