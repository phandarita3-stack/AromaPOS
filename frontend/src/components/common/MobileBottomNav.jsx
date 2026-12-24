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
      className={`fixed inset-x-0 bottom-0 z-40 flex md:hidden h-14 border-t ${light ? 'bg-white border-slate-200 text-slate-600' : 'bg-slate-900 border-slate-700 text-slate-300'}`}>
      {tabs.map(([id, Icon, label]) => (
        <button key={id} type="button" aria-current={activeTab === id ? 'page' : undefined}
          aria-controls={id === 'menu' ? 'staff-menu' : undefined}
          aria-expanded={id === 'menu' ? isMobileMenuOpen : undefined}
          onClick={() => id === 'menu' ? setIsMobileMenuOpen(true) : setActiveTab(id)}
          className={`flex-1 flex flex-col justify-center items-center gap-0.5 text-[11px] font-medium ${activeTab === id ? (light ? 'text-emerald-800 bg-emerald-50' : 'text-emerald-300 bg-emerald-500/10') : ''}`}>
          <span className="relative">
            <Icon size={19} />
            {id === 'pos' && cartTotals.itemCount > 0 && (
              <span className="absolute -top-1.5 -right-3 bg-emerald-700 text-white rounded-full px-1 text-[10px]">{cartTotals.itemCount}</span>
            )}
          </span>
          {label}
        </button>
      ))}
    </nav>
  );
};

export default MobileBottomNav;