import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard, User, ClipboardList, Calculator, MessageSquare, Save } from 'lucide-react';
import api from '../services/api';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const FarmerProfilePage = () => {
  const { t } = useTranslation();
  const { refreshMe } = useAuth();
  const { notify } = useNotification();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    state: '',
    district: '',
    village: '',
    landAreaAcres: '',
    cropType: '',
    farmingExperience: '',
    decomposerAdopted: false
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await api.get('/farmers/profile');
        if (res.data?.success && res.data.farmer) {
          const f = res.data.farmer;
          setForm({
            fullName: f.fullName || '',
            mobile: f.mobile || '',
            email: f.email || '',
            state: f.state || '',
            district: f.district || '',
            village: f.village || '',
            landAreaAcres: f.landAreaAcres ?? '',
            cropType: f.cropType || '',
            farmingExperience: f.farmingExperience ?? '',
            decomposerAdopted: Boolean(f.decomposerAdopted)
          });
        }
      } catch (err) {
        notify(err.response?.data?.message || t('common.networkError'), 'error');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [notify, t]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^[0-9]{10}$/.test(form.mobile.trim())) {
      notify(t('common.invalidMobile'), 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await api.put('/farmers/profile', {
        ...form,
        landAreaAcres: Number(form.landAreaAcres),
        farmingExperience: Number(form.farmingExperience)
      });
      notify(res.data?.message || 'Profile updated.', 'success');
      await refreshMe();
    } catch (err) {
      notify(err.response?.data?.message || t('common.networkError'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const menuItems = [
    { to: '/farmer/dashboard', label: t('farmer.sidebar.overview'), icon: LayoutDashboard },
    { to: '/farmer/profile', label: t('farmer.sidebar.profile'), icon: User },
    { to: '/farmer/records', label: t('farmer.sidebar.records'), icon: ClipboardList },
    { to: '/calculator', label: t('farmer.sidebar.calculator'), icon: Calculator },
    { to: '/feedback', label: t('farmer.sidebar.feedback'), icon: MessageSquare }
  ];

  return (
    <DashboardLayout
      title={t('farmer.profileTitle')}
      subtitle={t('farmer.profileSubtitle')}
      menuItems={menuItems}
    >
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card-agri p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                {t('auth.fullName')} *
              </label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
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
                maxLength={10}
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                className="input-agri"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                {t('auth.email')}
              </label>
              <input
                type="email"
                value={form.email}
                disabled
                className="input-agri bg-slate-100 text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                {t('auth.state')} *
              </label>
              <input
                type="text"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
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
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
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
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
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
                min="0.1"
                step="0.1"
                value={form.landAreaAcres}
                onChange={(e) => setForm({ ...form, landAreaAcres: e.target.value })}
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
                value={form.cropType}
                onChange={(e) => setForm({ ...form, cropType: e.target.value })}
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
                min="0"
                step="1"
                value={form.farmingExperience}
                onChange={(e) => setForm({ ...form, farmingExperience: e.target.value })}
                className="input-agri"
                required
              />
            </div>

            <div className="flex items-center gap-2.5 pt-6">
              <input
                id="adoptedCheck"
                type="checkbox"
                checked={form.decomposerAdopted}
                onChange={(e) => setForm({ ...form, decomposerAdopted: e.target.checked })}
                className="w-4 h-4 accent-agri-600"
              />
              <label htmlFor="adoptedCheck" className="text-sm font-semibold text-slate-700">
                {t('farmer.adoptedLabel')}
              </label>
            </div>

            <div className="sm:col-span-2 pt-3">
              <button type="submit" disabled={saving} className="btn-primary">
                <Save className="w-4 h-4" />
                {saving ? t('common.loading') : t('farmer.updateProfileBtn')}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
};

export default FarmerProfilePage;
