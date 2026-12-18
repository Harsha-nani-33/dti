import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Sprout,
  Globe,
  Menu,
  X,
  LogIn,
  UserPlus,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { isAuthenticated, user, logout } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginMenuOpen, setLoginMenuOpen] = useState(false);

  const handleLanguageChange = (e) => {
    i18n.changeLanguage(e.target.value);
  };

  const handleLogout = () => {
    logout();
    notify(t('common.logoutSuccess'), 'info');
    setMobileOpen(false);
    navigate('/');
  };

  const navItems = [
    { to: '/', label: t('nav.home') },
    { to: '/about', label: t('nav.about') },
    { to: '/problem', label: t('nav.problem') },
    { to: '/decomposer-method', label: t('nav.decomposer') },
    { to: '/how-it-works', label: t('nav.howItWorks') },
    { to: '/benefits', label: t('nav.benefits') },
    { to: '/cost-comparison', label: t('nav.costComparison') },
    { to: '/calculator', label: t('nav.calculator') },
    { to: '/contact', label: t('nav.contact') }
  ];

  const linkClass = ({ isActive }) =>
    `px-2.5 py-1.5 rounded-lg text-xs xl:text-sm font-medium whitespace-nowrap transition ${
      isActive
        ? 'bg-agri-600 text-white shadow-xs'
        : 'text-slate-700 hover:bg-agri-50 hover:text-agri-800'
    }`;

  const dashboardPath = user?.role === 'admin' ? '/admin/dashboard' : '/farmer/dashboard';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-agri-100 shadow-xs">
      {/* Top Government-style Information Strip */}
      <div className="gov-header-stripe text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium tracking-wide">{t('brand.portalTag')}</span>
          <div className="flex items-center gap-3">
            <Link to="/feedback" className="hover:underline text-agri-100">
              {t('nav.feedback')}
            </Link>
            <span className="text-agri-300">|</span>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <Globe className="w-3.5 h-3.5 text-agri-200" />
              <span className="sr-only">{t('nav.language')}</span>
              <select
                aria-label={t('nav.language')}
                value={i18n.language}
                onChange={handleLanguageChange}
                className="bg-agri-800 text-white text-xs rounded px-2 py-0.5 border border-agri-500 focus:outline-none cursor-pointer"
              >
                <option value="en">English</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-agri-600 text-white flex items-center justify-center shadow-sm">
            <Sprout className="w-6 h-6" />
          </div>
          <div className="leading-tight">
            <div className="font-bold text-agri-900 text-sm sm:text-base max-w-[210px] sm:max-w-none truncate">
              {t('brand.title')}
            </div>
            <div className="text-[11px] font-medium text-agri-600">{t('brand.subtitle')}</div>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1 flex-wrap justify-center">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass} end={item.to === '/'}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Action Buttons */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {isAuthenticated ? (
            <>
              <Link to={dashboardPath} className="btn-primary text-xs py-2 px-3">
                <LayoutDashboard className="w-4 h-4" />
                {t('nav.dashboard')}
              </Link>
              <button type="button" onClick={handleLogout} className="btn-secondary text-xs py-2 px-3">
                <LogOut className="w-4 h-4" />
                {t('nav.logout')}
              </button>
            </>
          ) : (
            <>
              <Link to="/register" className="btn-primary text-xs py-2 px-3">
                <UserPlus className="w-4 h-4" />
                {t('nav.register')}
              </Link>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setLoginMenuOpen((prev) => !prev)}
                  className="btn-secondary text-xs py-2 px-3"
                >
                  <LogIn className="w-4 h-4" />
                  {t('nav.login')}
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                {loginMenuOpen && (
                  <div
                    onMouseLeave={() => setLoginMenuOpen(false)}
                    className="absolute right-0 mt-1.5 w-48 bg-white rounded-xl border border-agri-100 shadow-lg py-1.5 z-50"
                  >
                    <Link
                      to="/login"
                      onClick={() => setLoginMenuOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-sm text-slate-700 hover:bg-agri-50 hover:text-agri-800"
                    >
                      <LogIn className="w-4 h-4 text-agri-600" />
                      {t('nav.farmerLogin')}
                    </Link>
                    <Link
                      to="/admin/login"
                      onClick={() => setLoginMenuOpen(false)}
                      className="flex items-center gap-2 px-3.5 py-2 text-sm text-slate-700 hover:bg-agri-50 hover:text-agri-800"
                    >
                      <ShieldCheck className="w-4 h-4 text-earth-600" />
                      {t('nav.adminLogin')}
                    </Link>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden p-2 rounded-lg border border-agri-200 text-agri-800 hover:bg-agri-50"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-agri-100 bg-white px-4 py-3 space-y-2 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-agri-600 text-white' : 'bg-agri-50/60 text-slate-700'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/feedback"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-agri-600 text-white' : 'bg-agri-50/60 text-slate-700'
                }`
              }
            >
              {t('nav.feedback')}
            </NavLink>
          </div>

          <div className="pt-2 border-t border-agri-100 flex flex-wrap gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary text-sm flex-1"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  {t('nav.dashboard')}
                </Link>
                <button type="button" onClick={handleLogout} className="btn-secondary text-sm flex-1">
                  <LogOut className="w-4 h-4" />
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary text-sm flex-1"
                >
                  <UserPlus className="w-4 h-4" />
                  {t('nav.register')}
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary text-sm flex-1"
                >
                  <LogIn className="w-4 h-4" />
                  {t('nav.farmerLogin')}
                </Link>
                <Link
                  to="/admin/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary text-sm w-full"
                >
                  <ShieldCheck className="w-4 h-4" />
                  {t('nav.adminLogin')}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
