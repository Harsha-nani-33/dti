import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LogIn, Sprout } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const FarmerLoginPage = () => {
  const { t } = useTranslation();
  const { login } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setErrorMsg(t('common.requiredError'));
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const res = await login({ identifier, password, role: 'farmer' });
      notify(res.message || 'Login successful.', 'success');
      navigate('/farmer/dashboard');
    } catch (error) {
      const msg = error.response?.data?.message || t('common.networkError');
      setErrorMsg(msg);
      notify(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="card-agri p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-xl bg-agri-600 text-white flex items-center justify-center">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-agri-900">{t('auth.farmerLoginTitle')}</h1>
            <p className="text-xs text-slate-600">{t('auth.farmerLoginSubtitle')}</p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-800">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('auth.identifier')}
            </label>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="input-agri"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('auth.password')}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-agri"
              required
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            <LogIn className="w-4 h-4" />
            {loading ? t('common.loading') : t('auth.loginBtn')}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-agri-100 text-center space-y-2 text-sm text-slate-600">
          <p>
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="font-semibold text-agri-700 hover:underline">
              {t('auth.registerLink')}
            </Link>
          </p>
          <p>
            {t('auth.areYouAdmin')}{' '}
            <Link to="/admin/login" className="font-semibold text-earth-700 hover:underline">
              {t('nav.adminLogin')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default FarmerLoginPage;
