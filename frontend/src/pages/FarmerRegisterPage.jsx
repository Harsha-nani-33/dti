import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { UserPlus, RotateCcw, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const INITIAL_STATE = {
  fullName: '',
  mobile: '',
  email: '',
  password: '',
  state: '',
  district: '',
  village: '',
  landAreaAcres: '',
  cropType: 'Paddy',
  farmingExperience: ''
};

const FarmerRegisterPage = () => {
  const { t } = useTranslation();
  const { registerFarmer } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrorMsg('');
  };

  const handleReset = () => {
    setForm(INITIAL_STATE);
    setErrorMsg('');
  };

  const validate = () => {
    if (
      !form.fullName.trim() ||
      !form.mobile.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.state.trim() ||
      !form.district.trim() ||
      !form.village.trim() ||
      !form.landAreaAcres ||
      !form.cropType.trim() ||
      form.farmingExperience === ''
    ) {
      return t('common.requiredError');
    }
    if (!/^[0-9]{10}$/.test(form.mobile.trim())) {
      return t('common.invalidMobile');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return t('common.invalidEmail');
    }
    if (form.password.length < 6) {
      return t('common.passwordMin');
    }
    if (Number(form.landAreaAcres) <= 0 || Number(form.farmingExperience) < 0) {
      return t('common.requiredError');
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setErrorMsg(err);
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerFarmer({
        ...form,
        landAreaAcres: Number(form.landAreaAcres),
        farmingExperience: Number(form.farmingExperience)
      });
      notify(res.message || 'Farmer registered successfully.', 'success');
      navigate('/farmer/dashboard');
    } catch (error) {
      const msg = error.response?.data?.message || t('common.networkError');
      setErrorMsg(msg);
      notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="card-agri p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-agri-900">{t('auth.regTitle')}</h1>
          <p className="text-sm text-slate-600 mt-1">{t('auth.regSubtitle')}</p>
        </div>

        {errorMsg && (
          <div className="mb-5 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('auth.fullName')} *
            </label>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              className="input-agri"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('auth.mobile')} *
            </label>
            <input
              type="tel"
              name="mobile"
              maxLength={10}
              value={form.mobile}
              onChange={handleChange}
              className="input-agri"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('auth.email')} *
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="input-agri"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('auth.password')} *
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              className="input-agri"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('auth.state')} *
            </label>
            <input
              type="text"
              name="state"
              value={form.state}
              onChange={handleChange}
              className="input-agri"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('auth.district')} *
            </label>
            <input
              type="text"
              name="district"
              value={form.district}
              onChange={handleChange}
              className="input-agri"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('auth.village')} *
            </label>
            <input
              type="text"
              name="village"
              value={form.village}
              onChange={handleChange}
              className="input-agri"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('auth.landArea')} *
            </label>
            <input
              type="number"
              name="landAreaAcres"
              min="0.1"
              step="0.1"
              value={form.landAreaAcres}
              onChange={handleChange}
              className="input-agri"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('auth.cropType')} *
            </label>
            <input
              type="text"
              name="cropType"
              value={form.cropType}
              onChange={handleChange}
              className="input-agri"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('auth.experience')} *
            </label>
            <input
              type="number"
              name="farmingExperience"
              min="0"
              step="1"
              value={form.farmingExperience}
              onChange={handleChange}
              className="input-agri"
              required
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap gap-3 pt-3">
            <button type="submit" disabled={submitting} className="btn-primary flex-1 min-w-[150px]">
              <UserPlus className="w-4 h-4" />
              {submitting ? t('common.loading') : t('auth.registerBtn')}
            </button>
            <button type="button" onClick={handleReset} className="btn-secondary">
              <RotateCcw className="w-4 h-4" />
              {t('auth.resetBtn')}
            </button>
            <Link to="/login" className="btn-secondary">
              <LogIn className="w-4 h-4" />
              {t('nav.login')}
            </Link>
          </div>
        </form>

        <p className="text-sm text-slate-600 mt-5 text-center">
          {t('auth.alreadyAccount')}{' '}
          <Link to="/login" className="font-semibold text-agri-700 hover:underline">
            {t('auth.loginLink')}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default FarmerRegisterPage;
