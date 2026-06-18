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
      className={`fixed top-0 left-0 z-30 h-screen transition-all duration-300 bg-white border-r border-slate-200 dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between
        ${isOpen ? 'w-64' : 'w-20'}
      `}
    >
      {/* Brand Header */}
      <div>
        <div className="flex items-center justify-between h-16 px-4 border-b border-slate-200 dark:border-slate-800">
          <Link to="/dashboard" className="flex items-center gap-2 font-bold text-indigo-600 dark:text-indigo-400">
            <div className="p-2 bg-indigo-100 rounded-lg dark:bg-indigo-900/50">
              <ShieldCheck className="w-6 h-6" />
            </div>
            {isOpen && <span className="text-xl tracking-tight text-slate-800 dark:text-white">ShieldIQ</span>}
          </Link>
          {isOpen && (
            <button 
              onClick={toggleSidebar} 
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 hidden md:block text-slate-400"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          {!isOpen && (
            <button 
              onClick={toggleSidebar} 
              className="p-1 mx-auto rounded hover:bg-slate-100 dark:hover:bg-slate-800 hidden md:block text-slate-400"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Menu Navigation */}
        <nav className="mt-6 px-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePath === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200 group
                  ${isActive 
                    ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
                  }
                `}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110
                  ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 group-hover:text-slate-500 dark:group-hover:text-slate-300'}
                `} />
                {isOpen && <span>{item.name}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Account / Footer profile */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          {isOpen && (
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="flex items-center justify-center w-9 h-9 bg-indigo-100 text-indigo-600 rounded-full font-bold dark:bg-indigo-950/40 dark:text-indigo-400">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="flex flex-col text-left truncate">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{user.name || 'User'}</span>
                <span className="text-xs text-slate-400 truncate">{user.email || 'seller@shieldiq.com'}</span>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            title="Log Out"
            className={`p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/20 dark:hover:text-rose-400 transition-colors duration-200
              ${!isOpen ? 'mx-auto' : ''}
            `}
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
