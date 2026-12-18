import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const DashboardLayout = ({ title, subtitle, menuItems, children }) => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    notify(t('common.logoutSuccess'), 'info');
    navigate('/');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 w-full">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-agri-900">{title}</h1>
          {subtitle && <p className="text-sm text-slate-600 mt-1">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen((prev) => !prev)}
          className="lg:hidden btn-secondary text-sm py-2"
        >
          {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          Menu
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar */}
        <aside
          className={`lg:col-span-3 card-agri p-4 ${
            sidebarOpen ? 'block' : 'hidden lg:block'
          } lg:sticky lg:top-28`}
        >
          <div className="pb-4 mb-4 border-b border-agri-100">
            <p className="text-xs font-semibold uppercase tracking-wider text-agri-600">
              {user?.role === 'admin' ? t('nav.adminLogin') : t('farmer.welcome')}
            </p>
            <p className="font-bold text-slate-900 truncate mt-0.5">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              if (item.onClick) {
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      item.onClick();
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                      item.active
                        ? 'bg-agri-600 text-white shadow-xs'
                        : 'text-slate-700 hover:bg-agri-50 hover:text-agri-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              }
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                      isActive
                        ? 'bg-agri-600 text-white shadow-xs'
                        : 'text-slate-700 hover:bg-agri-50 hover:text-agri-800'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium text-red-700 hover:bg-red-50 transition mt-3 border-t border-agri-100 pt-3"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>{t('farmer.sidebar.logout')}</span>
            </button>
          </nav>
        </aside>

        {/* Main Panel */}
        <main className="lg:col-span-9 space-y-6">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
