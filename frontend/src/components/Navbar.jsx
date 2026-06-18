import React from 'react';
import { useTheme } from './ThemeContext';
import { Sun, Moon, Menu } from 'lucide-react';

const Navbar = ({ title, toggleMobileSidebar }) => {
  const { isDarkMode, toggleTheme } = useTheme();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between h-14 px-4 bg-white border-b border-slate-200 dark:bg-slate-900 dark:border-slate-800 transition-none">
      {/* Mobile Menu Toggle & Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleMobileSidebar}
          className="p-1.5 rounded text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 md:hidden"
        >
          <Menu className="w-4 h-4" />
        </button>
        <h1 className="text-sm font-bold text-slate-900 dark:text-white capitalize">
          {title}
        </h1>
      </div>

      {/* Action Badges & Profile */}
      <div className="flex items-center gap-3">
        {/* Dark/Light mode toggle */}
        <button
          onClick={toggleTheme}
          className="p-1.5 rounded text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-none"
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Divider */}
        <div className="h-4 w-px bg-slate-200 dark:bg-slate-800"></div>

        {/* User initials */}
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-6 h-6 rounded-sm bg-slate-800 text-white font-bold text-xs dark:bg-slate-200 dark:text-slate-900">
            {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <span className="hidden sm:inline-block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {user.name || 'Seller'}
          </span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
