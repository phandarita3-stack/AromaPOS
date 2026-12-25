import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Settings, Tv, Monitor,
  LayoutDashboard, 
  Boxes, 
  Receipt, 
  ShoppingCart, 

  LogOut, 
  Lock, 
  BarChart3, 
  ChefHat, 
  Users, 
  Volume2, 
  VolumeX, 
  PanelLeftClose, 
  PanelLeftOpen,
  Globe,
  SlidersHorizontal,
  X
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { ROLE_PERMISSIONS } from '../services/coffeeData';
import { soundService } from '../services/soundService';
import { UserAvatar } from './common/UserAvatar';
import { StoreLogo } from './common/StoreLogo';

export const Sidebar = () => {
  const { 
    activeTab, 
    setActiveTab, 
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    cartTotals, 
    lowStockProducts = [], 
    lowStockIngredients = [], 
    orders = [], 
    user, 
    permissions: appPermissions,
    logout, 
    lockScreen,
    setIsProfileModalOpen,
    showToast,
    storeInfo,
    setIsStoreSettingsOpen,
    openCustomerDisplayWindow, setIsCustomerPreviewOpen, changeAppMode,
    theme
  } = useApp();

  const isWhite = theme === 'white';

  const { isKhmer } = useLanguage();
  const [isSoundOn, setIsSoundOn] = useState(soundService.isSoundEnabled());

  // Collapsible Sidebar State (Persisted)
  const [collapsed, setIsCollapsed] = useState(() => {
    try {
      return localStorage.getItem('aromapos_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const isCollapsed = collapsed && !isMobileMenuOpen;
  const drawer = useRef(null);
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const opener = document.activeElement;
    const desktop = window.matchMedia('(min-width: 1024px)');
    const close = () => setIsMobileMenuOpen(false);
    const onKey = event => {
      if (event.key === 'Escape') close();
      if (event.key !== 'Tab') return;
      const buttons = [...drawer.current.querySelectorAll('button:not(:disabled)')].filter(b => b.offsetWidth);
      const first = buttons[0];
      const last = buttons.at(-1);
      if (document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    drawer.current.querySelector('[data-close]')?.focus();
    document.addEventListener('keydown', onKey);
    desktop.addEventListener('change', close);
    return () => {
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', close);
      opener?.focus();
    };
  }, [isMobileMenuOpen, setIsMobileMenuOpen]);

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('aromapos_sidebar_collapsed', String(next));
      } catch {}
      return next;
    });
  };

  const toggleSound = () => {
    const next = soundService.toggleSound();
    setIsSoundOn(next);
    if (showToast) {
      showToast(
        next 
          ? (isKhmer ? '🔊 បើកសំឡេង POS' : '🔊 POS Audio Enabled') 
          : (isKhmer ? '🔇 បិទសំឡេង POS' : '🔇 POS Audio Muted'), 
        'info'
      );
    }
  };

  const totalAlerts = (lowStockProducts?.length || 0) + (lowStockIngredients?.length || 0);
  const userRole = (user?.role || 'CASHIER').toUpperCase();
  const permissions = appPermissions || ROLE_PERMISSIONS[userRole] || ROLE_PERMISSIONS.CASHIER;

  // Curated Navigation Sections
  const navSections = [
    {
      id: 'overview',
      title: 'Overview',
      titleKm: 'ទិដ្ឋភាពទូទៅ',
      items: [
        {
          id: 'dashboard',
          label: 'Dashboard',
          labelKm: 'ផ្ទាំងគ្រប់គ្រងអាជីវកម្ម',
          icon: LayoutDashboard,
          badge: null
        },
        {
          id: 'reports',
          label: 'Reports',
          labelKm: 'របាយការណ៍គ្រប់គ្រង',
          icon: BarChart3,
          badge: null
        },
      ]
    },
    {
      id: 'sales',
      title: 'Sales & Orders',
      titleKm: 'ការលក់ & ការកុម្ម៉ង់',
      items: [
        {
          id: 'pos',
          label: 'POS Register',
          labelKm: 'ស្ថានីយគិតប្រាក់ (POS)',
          icon: ShoppingCart,
          badge: cartTotals?.itemCount > 0 ? cartTotals.itemCount : null,
          badgeColor: 'bg-amber-500 text-stone-950 font-bold'
        },
        {
          id: 'orders',
          label: 'Orders',
          labelKm: 'ប្រវត្តិការកុម្ម៉ង់',
          icon: Receipt,
          badge: null
        }
      ]
    },
    {
      id: 'operations',
      title: 'Operations',
      titleKm: 'ផ្ទះបាយ & ស្តុក',
      items: [
        {
          id: 'kds',
          label: 'Kitchen',
          labelKm: 'អេក្រង់ផ្ទះបាយ (KDS)',
          icon: ChefHat,
          badge: orders.filter((o) => o.status === 'PENDING' || o.status === 'IN_PREPARATION').length || null,
          badgeColor: 'bg-emerald-600 text-white animate-pulse'
        },
        {
          id: 'inventory',
          label: 'Inventory',
          labelKm: 'ស្តុក & រូបមន្តផ្សំ',
          icon: Boxes,
          badge: totalAlerts > 0 ? totalAlerts : null,
          badgeColor: 'bg-rose-100 text-rose-800'
        }
      ]
    },
    {
      id: 'management',
      title: 'Management',
      titleKm: 'ការគ្រប់គ្រង',
      items: [
        {
          id: 'slideshow',
          label: 'Slideshow & Footer',
          labelKm: 'គ្រប់គ្រង Slideshow & Footer',
          icon: SlidersHorizontal,
          badge: null
        },
        {
          id: 'staff',
          label: 'Staff & Roles',
          labelKm: 'បុគ្គលិក & សិទ្ធិប្រើប្រាស់',
          icon: Users,
          badge: null
        }
      ]
    }
  ];

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 lg:hidden animate-fade-in"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <aside id="staff-menu" ref={drawer}
        role={isMobileMenuOpen ? 'dialog' : undefined}
        aria-modal={isMobileMenuOpen || undefined}
        aria-label={isKhmer ? 'ម៉ឺនុយ' : 'Staff menu'}
        className={`
          fixed inset-y-0 left-0 z-50 ${isWhite ? 'bg-white border-slate-200/80 text-slate-700 shadow-xs' : 'bg-[#09101d]/95 backdrop-blur-2xl border-slate-800/80 text-slate-300 shadow-2xl'} border-r flex flex-col justify-between shrink-0 h-dvh select-none transition-all duration-300 ease-in-out motion-reduce:transition-none font-sans
          lg:static lg:h-dvh lg:z-30 lg:translate-x-0
          ${isMobileMenuOpen ? 'translate-x-0 w-72 shadow-2xl' : 'max-lg:hidden'}
          ${isCollapsed ? 'lg:w-20' : 'lg:w-60'}
        `}
      >
        {/* Top Header & Brand Bar */}
        <div className="flex flex-col min-h-0">
          {isCollapsed ? (
            <div className={`p-3 border-b ${isWhite ? 'border-slate-100' : 'border-slate-800/80'} flex flex-col items-center gap-3 shrink-0`}>
              <div 
                onClick={() => { setIsMobileMenuOpen(false); setIsStoreSettingsOpen(true); }}
                className="cursor-pointer hover:scale-105 transition"
                title={`${storeInfo?.name || 'Aroma Coffee'} - Customize Logo`}
              >
                <StoreLogo size="md" />
              </div>
              <button
                type="button"
                onClick={toggleCollapse}
                className={`w-8 h-8 rounded-xl border flex items-center justify-center transition cursor-pointer ${
                  isWhite 
                    ? 'bg-slate-100 hover:bg-slate-200/80 border-slate-200 text-slate-600 hover:text-emerald-700' 
                    : 'bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-300 hover:text-emerald-400'
                }`}
                title="Expand Sidebar"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className={`p-4 border-b ${isWhite ? 'border-slate-100' : 'border-slate-800/80'} flex items-center justify-between shrink-0`}>
              <div 
                onClick={() => { setIsMobileMenuOpen(false); setIsStoreSettingsOpen(true); }}
                className="flex items-center gap-3 overflow-hidden cursor-pointer group"
                title="Customize Store Profile & Logo"
              >
                <StoreLogo size="md" />
                <div className="overflow-hidden">
                  <span className={`font-black text-base tracking-tight transition truncate block leading-tight ${
                    isWhite ? 'text-slate-900 group-hover:text-emerald-700' : 'text-white group-hover:text-emerald-400'
                  }`}>
                    {storeInfo?.name || 'Aroma POS'}
                  </span>
                  <p className="text-[10px] text-emerald-400 font-bold tracking-wider uppercase truncate mt-0.5">
                    {isKhmer ? (storeInfo?.taglineKhmer || 'ហាងកាហ្វេ Artisan Roastery') : (storeInfo?.tagline || 'Artisan Roastery')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={toggleCollapse}
                  className={`hidden lg:flex w-7 h-7 rounded-xl border items-center justify-center transition cursor-pointer shrink-0 ${
                    isWhite 
                      ? 'bg-slate-100 hover:bg-slate-200/80 border-slate-200 text-slate-600 hover:text-emerald-700' 
                      : 'bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-300 hover:text-emerald-400'
                  }`}
                  title="Collapse Sidebar"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`lg:hidden p-1.5 rounded-xl border flex items-center justify-center transition cursor-pointer shrink-0 ${
                    isWhite 
                      ? 'bg-slate-100 hover:bg-slate-200/80 border-slate-200 text-slate-600 hover:text-rose-600' 
                      : 'bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-300 hover:text-rose-400'
                  }`}
                  data-close aria-label={isKhmer ? 'បិទ' : 'Close navigation'}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* Clean Scrollable Navigation Menu */}
          <div className="overflow-y-auto overflow-x-hidden p-3 space-y-4 mt-2 flex-1 scrollbar-thin">
            {navSections.map((section) => {
              const visibleItems = section.items.filter((item) => 
                permissions.allowedTabs.includes(item.id)
              );
              if (visibleItems.length === 0) return null;

              return (
                <div key={section.id} className="space-y-1">
                  {!isCollapsed ? (
                    <div className="px-2 pb-1">
                      <span className={`text-[10px] font-bold uppercase tracking-wider font-mono ${
                        isWhite ? 'text-slate-500' : 'text-slate-500'
                      }`}>
                        {isKhmer ? section.titleKm : section.title}
                      </span>
                    </div>
                  ) : (
                    <div className={`my-2 border-t w-6 mx-auto ${isWhite ? 'border-slate-200' : 'border-slate-800'}`} />
                  )}

                  <div className={`space-y-1 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
                    {visibleItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      const itemLabel = isKhmer && item.labelKm ? item.labelKm : item.label;

                      return (
                        <div key={item.id} className="relative w-full group">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab(item.id);
                              setIsMobileMenuOpen(false);
                            }}
                            className={`w-full relative flex items-center outline-none ${
                              isCollapsed ? 'justify-center p-3' : 'justify-between px-3 py-2.5'
                            } rounded-lg font-semibold text-sm transition-colors duration-150 motion-reduce:transition-none cursor-pointer focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 ${
                              isActive
                                ? (isWhite 
                                    ? 'bg-amber-100 text-amber-950'
                                    : 'bg-[#2a1d14] text-amber-100')
                                : (isWhite 
                                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100' 
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60')
                            }`}
                            aria-current={isActive ? 'page' : undefined} aria-label={itemLabel} title={isCollapsed ? itemLabel : undefined}
                          >
                            {isActive && (
                              <span aria-hidden="true" className={`absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full ${isWhite ? 'bg-amber-600' : 'bg-amber-400'}`} />
                            )}
                            <div className="flex items-center gap-3 min-w-0">
                              <Icon
                                className={`w-4 h-4 shrink-0 transition-transform ${
                                  isActive 
                                    ? (isWhite ? 'text-amber-900 stroke-[2.5]' : 'text-amber-300 stroke-[2.5]')
                                    : (isWhite ? 'text-slate-500 group-hover:text-emerald-700' : 'text-slate-400 group-hover:text-emerald-400')
                                }`}
                              />
                              {!isCollapsed && (
                                <span className="truncate">{itemLabel}</span>
                              )}
                            </div>

                            {!isCollapsed ? (
                              item.badge !== null && (
                                <span
                                  className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold shrink-0 ${
                                    isActive 
                                      ? 'bg-emerald-700 text-white' 
                                      : (item.badgeColor || (isWhite ? 'bg-slate-100 text-slate-700 border border-slate-200' : 'bg-slate-800 text-slate-300 border border-slate-700'))
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              )
                            ) : (
                              item.badge !== null && (
                                <span className={`absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-400 ring-2 ${isWhite ? 'ring-white' : 'ring-slate-900'}`} />
                              )
                            )}
                          </button>

                          {/* Collapsed Tooltip */}
                          {isCollapsed && (
                            <div className="opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-150 absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 bg-slate-900 border border-slate-800 text-white text-xs font-bold rounded-xl shadow-2xl whitespace-nowrap z-50 flex items-center gap-2">
                              <span>{itemLabel}</span>
                              {item.badge !== null && (
                                <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono bg-emerald-500 text-white font-black">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            <div className="space-y-1">
              {[
                ...(changeAppMode ? [[Globe, isKhmer ? 'ហាងអនឡាញ' : 'Online Storefront', () => changeAppMode('ecommerce')]] : []),
                [Settings, isKhmer ? 'ការកំណត់ហាង' : 'Store settings', () => setIsStoreSettingsOpen(true)],
                ...(permissions.allowedTabs.includes('pos') ? [
                  [Tv, isKhmer ? 'អេក្រង់អតិថិជន' : 'Customer display', openCustomerDisplayWindow, true],
                  [Monitor, isKhmer ? 'មើលអេក្រង់' : 'Preview display', () => setIsCustomerPreviewOpen(true), true]
                ] : [])
              ].map(([Icon, label, action, mobile]) => (
                <button key={label} title={label} aria-label={label}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-slate-400/15 cursor-pointer ${mobile ? 'lg:hidden' : ''} ${isCollapsed ? 'justify-center' : ''}`}
                  onClick={() => { setIsMobileMenuOpen(false); action(); }}>
                  <Icon size={16} />{!isCollapsed && label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Clean Unified Operator & Station Card */}
        <div className={`p-3 border-t shrink-0 ${
          isWhite ? 'border-slate-100 bg-slate-50/80' : 'border-slate-800/80 bg-[#070d18]/80'
        } ${isCollapsed ? 'flex flex-col items-center gap-2' : 'space-y-2.5'}`}>
          {!isCollapsed ? (
            <div className={`p-2.5 rounded-2xl border shadow-xs flex items-center justify-between gap-3 ${
              isWhite ? 'bg-white border-slate-200/80' : 'bg-[#0d1627]/90 border-slate-800/90 text-white'
            }`}>
              <div 
                onClick={() => { setIsMobileMenuOpen(false); setIsProfileModalOpen(true); }}
                className="flex items-center gap-2.5 min-w-0 cursor-pointer group"
                title="Edit Account Profile"
              >
                <div className="relative shrink-0">
                  <UserAvatar user={user} size="sm" shape="rounded-xl" showBadge />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 border border-white animate-pulse" />
                </div>
                <div className="min-w-0 text-left">
                  <p className={`text-xs font-bold transition truncate leading-tight ${
                    isWhite ? 'text-slate-900 group-hover:text-emerald-700' : 'text-white group-hover:text-emerald-400'
                  }`}>
                    {user?.name || 'Administrator'}
                  </p>
                  <span className="text-[9px] font-black uppercase text-emerald-400 font-mono tracking-wider">
                    {user?.role || userRole}
                  </span>
                </div>
              </div>

              {/* Station Tools: Sound, Lock, Logout */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={toggleSound}
                  className={`p-1.5 rounded-xl border text-xs transition cursor-pointer ${
                    isSoundOn 
                      ? (isWhite ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100/70' : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300')
                      : (isWhite ? 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white')
                  }`}
                  title={isSoundOn ? 'Audio Sound Active' : 'Audio Sound Muted'}
                >
                  {isSoundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => { setIsMobileMenuOpen(false); lockScreen(); }}
                  className={`p-1.5 rounded-xl border transition cursor-pointer ${
                    isWhite 
                      ? 'bg-slate-100 hover:bg-slate-200/80 border-slate-200 text-slate-600 hover:text-emerald-700' 
                      : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300 hover:text-emerald-400'
                  }`}
                  title="Lock Station PIN"
                >
                  <Lock className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => { setIsMobileMenuOpen(false); logout(); }}
                  className={`p-1.5 rounded-xl border transition cursor-pointer ${
                    isWhite 
                      ? 'bg-slate-100 hover:bg-slate-200/80 border-slate-200 text-slate-600 hover:text-rose-600' 
                      : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300 hover:text-rose-400'
                  }`}
                  title={isKhmer ? 'ចាកចេញ' : 'Sign Out'}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div 
                onClick={() => { setIsMobileMenuOpen(false); setIsProfileModalOpen(true); }}
                className="cursor-pointer"
                title={`${user?.name || 'Staff'} (${user?.role || userRole})`}
              >
                <UserAvatar user={user} size="sm" shape="rounded-xl" showBadge />
              </div>
              <button
                type="button"
                onClick={toggleSound}
                className={`p-2 rounded-xl border transition cursor-pointer ${
                  isWhite 
                    ? 'bg-slate-100 border-slate-200 text-slate-600 hover:text-emerald-700' 
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-emerald-400'
                }`}
                title={isSoundOn ? 'Sound: ON' : 'Sound: MUTED'}
              >
                {isSoundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => { setIsMobileMenuOpen(false); lockScreen(); }}
                className="p-2 rounded-xl bg-stone-900 border border-stone-800 text-stone-400 hover:text-amber-400 transition cursor-pointer"
                title="Lock Terminal"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => { setIsMobileMenuOpen(false); logout(); }}
                className="p-2 rounded-xl bg-stone-900 border border-stone-800 text-stone-400 hover:text-rose-400 transition cursor-pointer"
                title={isKhmer ? 'ចាកចេញ' : 'Sign Out'}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
