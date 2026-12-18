import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  User,
  ClipboardList,
  Calculator,
  MessageSquare,
  MapPin,
  Sprout,
  Package,
  IndianRupee,
  Plus,
  BookOpen,
  Trash2
} from 'lucide-react';
import api from '../services/api';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import SavingsCalculatorWidget from '../components/SavingsCalculatorWidget';
import ConfirmModal from '../components/ConfirmModal';
import { useNotification } from '../context/NotificationContext';

const FarmerDashboardPage = () => {
  const { t, i18n } = useTranslation();
  const { notify } = useNotification();

  const [loading, setLoading] = useState(true);
  const [farmer, setFarmer] = useState(null);
  const [stats, setStats] = useState(null);
  const [records, setRecords] = useState([]);
  const [usages, setUsages] = useState([]);
  const [awareness, setAwareness] = useState([]);

  const [usageForm, setUsageForm] = useState({
    packetsUsed: 1,
    areaCoveredAcres: 1,
    preparationMethod: 'packet',
    decompositionDays: 20,
    soilMoistureObserved: 'improved',
    remarks: ''
  });
  const [savingUsage, setSavingUsage] = useState(false);
  const [deleteUsageId, setDeleteUsageId] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [profileRes, recordsRes, usageRes, awarenessRes] = await Promise.all([
        api.get('/farmers/profile'),
        api.get('/records'),
        api.get('/decomposer'),
        api.get('/awareness')
      ]);
      if (profileRes.data?.success) {
        setFarmer(profileRes.data.farmer);
        setStats(profileRes.data.stats);
        setUsageForm((prev) => ({
          ...prev,
          areaCoveredAcres: profileRes.data.farmer?.landAreaAcres || 1,
          packetsUsed: Math.ceil(profileRes.data.farmer?.landAreaAcres || 1)
        }));
      }
      if (recordsRes.data?.success) setRecords(recordsRes.data.records || []);
      if (usageRes.data?.success) setUsages(usageRes.data.usages || []);
      if (awarenessRes.data?.success) setAwareness(awarenessRes.data.items || []);
    } catch (err) {
      notify(err.response?.data?.message || t('common.networkError'), 'error');
    } finally {
      setLoading(false);
    }
  }, [notify, t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUsageSubmit = async (e) => {
    e.preventDefault();
    setSavingUsage(true);
    try {
      const res = await api.post('/decomposer', {
        ...usageForm,
        packetsUsed: Number(usageForm.packetsUsed),
        areaCoveredAcres: Number(usageForm.areaCoveredAcres),
        decompositionDays: Number(usageForm.decompositionDays)
      });
      notify(res.data?.message || 'Decomposer usage logged.', 'success');
      setUsageForm((prev) => ({ ...prev, remarks: '' }));
      loadData();
    } catch (err) {
      notify(err.response?.data?.message || t('common.networkError'), 'error');
    } finally {
      setSavingUsage(false);
    }
  };

  const confirmDeleteUsage = async () => {
    if (!deleteUsageId) return;
    try {
      await api.delete(`/decomposer/${deleteUsageId}`);
      notify('Decomposer log deleted.', 'success');
      setDeleteUsageId(null);
      loadData();
    } catch (err) {
      notify(err.response?.data?.message || t('common.networkError'), 'error');
    }
  };

  const menuItems = [
    { to: '/farmer/dashboard', label: t('farmer.sidebar.overview'), icon: LayoutDashboard },
    { to: '/farmer/profile', label: t('farmer.sidebar.profile'), icon: User },
    { to: '/farmer/records', label: t('farmer.sidebar.records'), icon: ClipboardList },
    { to: '/calculator', label: t('farmer.sidebar.calculator'), icon: Calculator },
    { to: '/feedback', label: t('farmer.sidebar.feedback'), icon: MessageSquare }
  ];

  const getLocalized = (item, field) => {
    if (i18n.language === 'te' && item[`${field}Te`]) return item[`${field}Te`];
    if (i18n.language === 'hi' && item[`${field}Hi`]) return item[`${field}Hi`];
    return item[field];
  };

  return (
    <DashboardLayout
      title={t('farmer.dashboardTitle')}
      subtitle={farmer ? `${t('farmer.welcome')}, ${farmer.fullName} (${farmer.village}, ${farmer.district})` : ''}
      menuItems={menuItems}
    >
      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          {/* KPI Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="card-agri p-4 border-l-4 border-l-agri-600">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>{t('farmer.stats.landArea')}</span>
                <MapPin className="w-4 h-4 text-agri-600" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">
                {farmer?.landAreaAcres || 0} {t('common.acres')}
              </p>
            </div>

            <div className="card-agri p-4 border-l-4 border-l-earth-500">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>{t('farmer.stats.records')}</span>
                <ClipboardList className="w-4 h-4 text-earth-600" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{stats?.totalRecords || 0}</p>
            </div>

            <div className="card-agri p-4 border-l-4 border-l-emerald-600">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>{t('farmer.stats.packets')}</span>
                <Package className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">
                {stats?.totalPacketsUsed || 0} {t('common.packets')}
              </p>
            </div>

            <div className="card-agri p-4 border-l-4 border-l-sky-600">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>{t('farmer.stats.savings')}</span>
                <IndianRupee className="w-4 h-4 text-sky-600" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">
                ₹{(stats?.totalEstimatedSavings || 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {/* Profile & Land Details + Recent Records */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card-agri p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-agri-900 flex items-center gap-2">
                  <Sprout className="w-5 h-5 text-agri-600" />
                  {t('farmer.landDetailsTitle')}
                </h2>
                <Link to="/farmer/profile" className="text-xs font-semibold text-agri-700 hover:underline">
                  {t('farmer.edit')}
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm pt-1">
                <div>
                  <span className="text-xs text-slate-500 block">{t('auth.state')}</span>
                  <span className="font-semibold text-slate-800">{farmer?.state}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">{t('auth.district')}</span>
                  <span className="font-semibold text-slate-800">{farmer?.district}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">{t('auth.village')}</span>
                  <span className="font-semibold text-slate-800">{farmer?.village}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">{t('auth.cropType')}</span>
                  <span className="font-semibold text-slate-800">{farmer?.cropType}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">{t('auth.experience')}</span>
                  <span className="font-semibold text-slate-800">
                    {farmer?.farmingExperience} {t('common.years')}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">{t('auth.mobile')}</span>
                  <span className="font-semibold text-slate-800">{farmer?.mobile}</span>
                </div>
              </div>
            </div>

            <div className="card-agri p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-agri-900">{t('farmer.recordsTitle')}</h2>
                <Link to="/farmer/records" className="btn-primary text-xs py-1.5 px-3">
                  <Plus className="w-3.5 h-3.5" />
                  {t('farmer.addRecordTitle')}
                </Link>
              </div>
              {records.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">{t('farmer.noRecords')}</p>
              ) : (
                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {records.slice(0, 4).map((r) => (
                    <div
                      key={r._id}
                      className="flex items-center justify-between p-3 rounded-lg bg-agri-50/60 border border-agri-100 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">
                          {r.cropType} ({r.season}) • {r.landAreaAcres} {t('common.acres')}
                        </p>
                        <p className="text-xs text-slate-500">
                          {t(`farmer.methods.${r.residueMethod}`)} • {new Date(r.applicationDate).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-agri-100 text-agri-800">
                        {t(`farmer.statuses.${r.status}`)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Decomposer Usage Logger */}
          <div className="card-agri p-5 space-y-4">
            <h2 className="text-lg font-bold text-agri-900">{t('farmer.decomposerUsageTitle')}</h2>
            <form onSubmit={handleUsageSubmit} className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t('farmer.packetsUsed')}
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={usageForm.packetsUsed}
                  onChange={(e) => setUsageForm({ ...usageForm, packetsUsed: e.target.value })}
                  className="input-agri py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t('auth.landArea')}
                </label>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={usageForm.areaCoveredAcres}
                  onChange={(e) => setUsageForm({ ...usageForm, areaCoveredAcres: e.target.value })}
                  className="input-agri py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t('farmer.prepMethod')}
                </label>
                <select
                  value={usageForm.preparationMethod}
                  onChange={(e) => setUsageForm({ ...usageForm, preparationMethod: e.target.value })}
                  className="input-agri py-2"
                >
                  <option value="packet">{t('farmer.prepMethods.packet')}</option>
                  <option value="homemade">{t('farmer.prepMethods.homemade')}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  {t('farmer.notes')}
                </label>
                <input
                  type="text"
                  value={usageForm.remarks}
                  onChange={(e) => setUsageForm({ ...usageForm, remarks: e.target.value })}
                  className="input-agri py-2"
                />
              </div>
              <button type="submit" disabled={savingUsage} className="btn-primary py-2 text-sm">
                <Plus className="w-4 h-4" />
                {t('farmer.logUsageBtn')}
              </button>
            </form>

            {usages.length > 0 && (
              <div className="overflow-x-auto pt-2">
                <table className="w-full text-sm text-left">
                  <thead className="bg-agri-50 text-agri-900 text-xs uppercase">
                    <tr>
                      <th className="px-3 py-2">{t('farmer.applicationDate')}</th>
                      <th className="px-3 py-2">{t('farmer.packetsUsed')}</th>
                      <th className="px-3 py-2">{t('auth.landArea')}</th>
                      <th className="px-3 py-2">{t('farmer.prepMethod')}</th>
                      <th className="px-3 py-2">{t('farmer.notes')}</th>
                      <th className="px-3 py-2">{t('farmer.actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {usages.slice(0, 5).map((u) => (
                      <tr key={u._id}>
                        <td className="px-3 py-2">{new Date(u.applicationDate).toLocaleDateString()}</td>
                        <td className="px-3 py-2 font-semibold">{u.packetsUsed}</td>
                        <td className="px-3 py-2">{u.areaCoveredAcres} {t('common.acres')}</td>
                        <td className="px-3 py-2">{t(`farmer.prepMethods.${u.preparationMethod}`)}</td>
                        <td className="px-3 py-2 text-slate-600">{u.remarks || '-'}</td>
                        <td className="px-3 py-2">
                          <button
                            type="button"
                            onClick={() => setDeleteUsageId(u._id)}
                            className="text-red-600 hover:text-red-800 p-1"
                            title={t('farmer.delete')}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Embedded Cost Savings Calculator */}
          <div className="card-agri p-5 space-y-4">
            <h2 className="text-lg font-bold text-agri-900">{t('calculator.title')}</h2>
            <SavingsCalculatorWidget initialAcres={farmer?.landAreaAcres || 1} />
          </div>

          {/* Environmental Awareness */}
          {awareness.length > 0 && (
            <div className="card-agri p-5 space-y-4">
              <h2 className="text-lg font-bold text-agri-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-agri-600" />
                {t('farmer.awarenessTitle')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {awareness.map((item) => (
                  <div key={item._id} className="p-4 rounded-xl bg-agri-50/70 border border-agri-100">
                    <h3 className="font-bold text-slate-900 text-sm">{getLocalized(item, 'title')}</h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {getLocalized(item, 'summary')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteUsageId)}
        onConfirm={confirmDeleteUsage}
        onCancel={() => setDeleteUsageId(null)}
      />
    </DashboardLayout>
  );
};

export default FarmerDashboardPage;
