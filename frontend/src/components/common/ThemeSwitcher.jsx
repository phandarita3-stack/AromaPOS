import React from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Sun, Moon } from 'lucide-react';
import { soundService } from '../../services/soundService';

/**
 * Reusable Theme Switcher Component
 * Allows seamless switching between:
 *  - 'black': Current rich espresso / luxury dark coffee theme
 *  - 'white': Crisp, elegant artisan light cafe theme
 *
 * Supports two presentation variants:
 *  - 'pill': Dual segmented toggle [ 🌙 Black | ☀️ White ]
 *  - 'button': Single compact toggle button with icon & tooltip
 */
export const ThemeSwitcher = ({
  size = 'sm',
  variant = 'pill',
  showLabels = true,
  className = ''
}) => {
  const { theme, setTheme, toggleTheme } = useApp();
  const { isKhmer } = useLanguage();

  const isWhite = theme === 'white';
  const isSmall = size === 'sm';

  const handleSelect = (newTheme) => {
    if (newTheme !== theme) {
      if (setTheme) {
        setTheme(newTheme);
      } else if (toggleTheme) {
        toggleTheme();
      }
      try {
        soundService.playBeepSound();
      } catch (e) {}
    }
  };

  const handleToggle = () => {
    if (toggleTheme) {
      toggleTheme();
    } else if (setTheme) {
      setTheme(isWhite ? 'black' : 'white');
    }
    try {
      soundService.playBeepSound();
    } catch (e) {}
  };

  // Compact Single Button Variant
  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={handleToggle}
        className={`flex items-center gap-1.5 rounded-xl border transition-all duration-200 cursor-pointer shadow-xs ${
          isSmall ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm'
        } ${
          isWhite
            ? 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
            : 'bg-[#0e1728] hover:bg-slate-800 border-slate-800 text-slate-300 hover:text-emerald-400'
        } ${className}`}
        title={
          isWhite
            ? (isKhmer ? 'ប្ដូរទៅម៉ូដពណ៌ខ្មៅ (Switch to Emerald Dark Theme)' : 'Switch to Emerald Dark Theme')
            : (isKhmer ? 'ប្ដូរទៅម៉ូដពណ៌ស (Switch to Emerald White Theme)' : 'Switch to Emerald White Theme')
        }
        aria-label="Toggle Black and White Color Theme"
      >
        {isWhite ? (
          <>
            <Sun className={`${isSmall ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-emerald-500`} />
            {showLabels && (
              <span className="font-bold text-[11px] text-slate-800">
                {isKhmer ? 'ពណ៌ស' : 'White'}
              </span>
            )}
          </>
        ) : (
          <>
            <Moon className={`${isSmall ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-emerald-400`} />
            {showLabels && (
              <span className="font-bold text-[11px]">
                {isKhmer ? 'ពណ៌ខ្មៅ' : 'Black'}
              </span>
            )}
          </>
        )}
      </button>
    );
  }

  // Segmented Pill Variant (Default)
  const padding = isSmall ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';
  const iconSize = isSmall ? 'w-3.5 h-3.5' : 'w-4 h-4';

  return (
    <div
      className={`inline-flex items-center p-0.5 rounded-xl border select-none transition-all duration-200 ${
        isWhite
          ? 'bg-slate-100/90 border-slate-200/90 shadow-inner'
          : 'bg-[#0e1728]/90 border-slate-800 shadow-inner'
      } backdrop-blur-xs ${className}`}
      role="group"
      aria-label="Color theme selection"
    >
      {/* Black / Dark Mode Button */}
      <button
        type="button"
        onClick={() => handleSelect('black')}
        className={`${padding} rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
          !isWhite
            ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold shadow-sm shadow-emerald-500/30'
            : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/60'
        }`}
        aria-pressed={!isWhite}
        title={isKhmer ? 'ម៉ូដពណ៌ខ្មៅ (Emerald Glass Dark Theme)' : 'Emerald Dark Theme'}
      >
        <Moon className={`${iconSize} ${!isWhite ? 'text-white' : ''}`} />
        {showLabels && (
          <span className="tracking-wide">
            {isKhmer ? 'ខ្មៅ' : 'Dark'}
          </span>
        )}
      </button>

      {/* White / Light Mode Button */}
      <button
        type="button"
        onClick={() => handleSelect('white')}
        className={`${padding} rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
          isWhite
            ? 'bg-white text-slate-900 font-bold shadow-xs border border-slate-200/80 ring-1 ring-slate-950/5'
            : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
        }`}
        aria-pressed={isWhite}
        title={isKhmer ? 'ម៉ូដពណ៌សស្អាត (Clean Emerald SaaS Theme)' : 'Emerald Light Theme'}
      >
        <Sun className={`${iconSize} ${isWhite ? 'text-emerald-500' : ''}`} />
        {showLabels && (
          <span className="tracking-wide">
            {isKhmer ? 'ស' : 'Light'}
          </span>
        )}
      </button>
    </div>
  );
};

