import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  CalendarDays,
  ChevronDown,
  Home,
  LogOut,
  Menu,
  Moon,
  Package,
  PenTool,
  Sparkles,
  Store,
  Sun,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import MotionBackground from './MotionBackground';

const SIDEBAR_ITEMS = [
  { to: '/app', label: 'Dashboard Home', icon: Home, end: true },
  { to: '/app/profile', label: 'Business Profile', icon: Store },
  { to: '/app/products', label: 'Products & Menu', icon: Package },
  { to: '/app/content', label: 'AI Content Writer', icon: PenTool },
  { to: '/app/campaigns', label: 'Campaign Planner', icon: CalendarDays },
  { to: '/app/segments', label: 'Customer Groups', icon: Users },
  { to: '/app/offers', label: 'Offers & Discounts', icon: Tag },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/app/doctor', label: 'AI Marketing Doctor', icon: Activity, badge: 'Star' },
];

export default function DashboardLayout() {
  const { user, business, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLogout = async () => {
    await logout();
    addToast('Signed out safely. See you soon!', 'info');
    navigate('/login');
  };

  const SidebarContent = ({ onNavigate }) => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <Link to="/" className="flex items-center gap-2.5 px-2 py-2 mb-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-teal-500 via-emerald-500 to-violet-500 text-white shadow-lg shadow-teal-500/20">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="font-heading text-base font-bold text-slate-900 dark:text-white leading-none">
              MarketMate <span className="text-teal-500">AI</span>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Friendly Growth Helper
            </p>
          </div>
        </Link>

        <nav aria-label="Sidebar navigation" className="space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-teal-500/20 to-emerald-500/10 text-teal-600 dark:text-teal-300 border border-teal-500/30 shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-600 dark:text-violet-300">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 rounded-2xl border border-teal-500/20 bg-gradient-to-br from-teal-500/10 to-violet-500/10 p-3.5">
        <p className="text-xs font-semibold text-slate-800 dark:text-white">
          {business.business_name}
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
          {business.business_type} • {business.location}
        </p>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen flex bg-slate-50 dark:bg-[#070b16] text-slate-900 dark:text-slate-100">
      <MotionBackground variant="subtle" />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-[#090f1f]/90 backdrop-blur-xl sticky top-0 h-screen overflow-y-auto">
        <SidebarContent />
      </aside>

      {/* Mobile / Tablet Slide-out Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 280 }}
              className="relative z-10 w-72 max-w-[85vw] bg-white dark:bg-[#090f1f] h-full shadow-2xl overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
              <SidebarContent onNavigate={() => setDrawerOpen(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/80 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-[#070b16]/80 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-700 dark:text-teal-300">
              <Store className="h-3.5 w-3.5" />
              <span>{business.business_name}</span>
              {user?.isDemo && (
                <span className="ml-1 rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px]">
                  Demo
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white/70 text-slate-700 transition hover:border-teal-500/40 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white/70 px-3 py-1.5 text-sm font-medium transition hover:border-teal-500/40 dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-tr from-teal-500 to-violet-500 text-xs font-bold text-white">
                  {(user?.displayName || 'M')[0].toUpperCase()}
                </div>
                <span className="hidden md:inline max-w-[140px] truncate">
                  {user?.displayName || 'Owner'}
                </span>
                <ChevronDown className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  onMouseLeave={() => setMenuOpen(false)}
                  className="absolute right-0 mt-2 w-52 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-white/10 dark:bg-navy-900"
                >
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-white/10">
                    <p className="text-xs font-semibold truncate">{user?.displayName}</p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">{user?.email}</p>
                  </div>
                  <Link
                    role="menuitem"
                    to="/app/profile"
                    onClick={() => setMenuOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/5"
                  >
                    <Store className="h-4 w-4 text-teal-500" aria-hidden="true" />
                    Business Profile
                  </Link>
                  <button
                    role="menuitem"
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
