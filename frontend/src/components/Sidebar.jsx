import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  RefreshCw, 
  AlertTriangle, 
  User, 
  LogOut, 
  ShieldCheck, 
  ChevronLeft, 
  ChevronRight 
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const activePath = location.pathname;

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Orders', path: '/orders', icon: ShoppingCart },
    { name: 'Returns', path: '/returns', icon: RefreshCw },
    { name: 'Fraud Alerts', path: '/alerts', icon: AlertTriangle },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <aside 
      className={`fixed top-0 left-0 z-30 h-screen bg-white border-r border-slate-200 dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between
        ${isOpen ? 'w-60' : 'w-14'}
      `}
    >
      {/* Brand Header */}
      {/* Brand Header & Navigation wrapper */}
      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
        {/* Brand Header */}
        <div className="flex items-center justify-between h-14 px-3.5 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
          <Link to="/dashboard" className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
            <ShieldCheck className="w-5 h-5 text-slate-800 dark:text-slate-200" />
            {isOpen && <span className="text-sm font-bold tracking-tight">ShieldIQ</span>}
          </Link>
          {isOpen && (
            <button 
              onClick={toggleSidebar} 
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hidden md:block"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          {!isOpen && (
            <button 
              onClick={toggleSidebar} 
              className="p-1 mx-auto text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hidden md:block"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Menu Navigation */}
        <nav className="mt-4 px-2 space-y-0.5 flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePath === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2.5 px-2.5 py-2 rounded text-xs font-medium transition-none
                  ${isActive 
                    ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white font-semibold' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/40 dark:hover:text-slate-100'
                  }
                `}
              >
                <Icon className={`w-4 h-4 flex-shrink-0
                  ${isActive ? 'text-slate-900 dark:text-white' : 'text-slate-400'}
                `} />
                {isOpen && <span>{item.name}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Account / Footer profile */}
      <div className="p-2 border-t border-slate-200 dark:border-slate-800 flex-shrink-0">
        <div className="flex items-center justify-between gap-1">
          {isOpen && (
            <div className="flex items-center gap-2 overflow-hidden pl-1">
              <div className="flex items-center justify-center w-7 h-7 bg-slate-200 text-slate-700 rounded-sm font-semibold text-xs dark:bg-slate-800 dark:text-slate-300">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="flex flex-col text-left truncate">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{user.name || 'User'}</span>
                <span className="text-[10px] text-slate-400 truncate">{user.email || 'seller@shieldiq.com'}</span>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            title="Log Out"
            className={`p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50/50 dark:hover:bg-rose-950/20 dark:hover:text-rose-400
              ${!isOpen ? 'mx-auto' : ''}
            `}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
