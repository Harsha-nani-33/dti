import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  User,
  ClipboardList,
  Calculator,
  MessageSquare,
  Plus,
  Pencil,
  Trash2,
  Download,
  FileSpreadsheet,
  Search
} from 'lucide-react';
import api from '../services/api';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import { useNotification } from '../context/NotificationContext';
import { exportToCsv, exportTableToPdf } from '../utils/exportUtils';

const EMPTY_FORM = {
  season: 'Kharif',
  cropType: 'Paddy',
  landAreaAcres: '1',
  residueMethod: 'bio-decomposer',
  decomposerPacketsUsed: '1',
  preparationMethod: 'packet',
  status: 'applied',
  applicationDate: new Date().toISOString().split('T')[0],
  notes: ''
};

const FarmingRecordsPage = () => {
  const { t } = useTranslation();
  const { notify } = useNotification();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    season: 'all',
    residueMethod: 'all',
    status: 'all'
  });

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.season !== 'all') params.season = filters.season;
      if (filters.residueMethod !== 'all') params.residueMethod = filters.residueMethod;
      if (filters.status !== 'all') params.status = filters.status;

      const res = await api.get('/records', { params });
      if (res.data?.success) {
        setRecords(res.data.records || []);
      }
    } catch (err) {
      notify(err.response?.data?.message || t('common.networkError'), 'error');
    } finally {
      setLoading(false);
    }
  }, [filters, notify, t]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.cropType.trim() || Number(form.landAreaAcres) <= 0) {
      notify(t('common.requiredError'), 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        landAreaAcres: Number(form.landAreaAcres),
        decomposerPacketsUsed:
          form.residueMethod === 'bio-decomposer' ? Number(form.decomposerPacketsUsed || 0) : 0
      };

      if (editingId) {
        const res = await api.put(`/records/${editingId}`, payload);
        notify(res.data?.message || 'Record updated.', 'success');
      } else {
        const res = await api.post('/records', payload);
        notify(res.data?.message || 'Record added.', 'success');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      fetchRecords();
    } catch (err) {
      notify(err.response?.data?.message || t('common.networkError'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (r) => {
    setEditingId(r._id);
    setForm({
      season: r.season || 'Kharif',
      cropType: r.cropType || 'Paddy',
      landAreaAcres: String(r.landAreaAcres || 1),
      residueMethod: r.residueMethod || 'bio-decomposer',
      decomposerPacketsUsed: String(r.decomposerPacketsUsed || 0),
      preparationMethod: r.preparationMethod || 'packet',
      status: r.status || 'applied',
      applicationDate: r.applicationDate ? new Date(r.applicationDate).toISOString().split('T')[0] : '',
      notes: r.notes || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await api.delete(`/records/${deleteId}`);
      notify(res.data?.message || 'Record deleted.', 'success');
      setDeleteId(null);
      fetchRecords();
    } catch (err) {
      notify(err.response?.data?.message || t('common.networkError'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    const headers = ['Date', 'Season', 'Crop', 'Area (Acres)', 'Method', 'Packets', 'Status', 'Est. Savings (INR)', 'Notes'];
    const rows = records.map((r) => [
      new Date(r.applicationDate).toLocaleDateString(),
      r.season,
      r.cropType,
      r.landAreaAcres,
      r.residueMethod,
      r.decomposerPacketsUsed,
      r.status,
      r.estimatedSavings,
      r.notes
    ]);
    exportToCsv('my-farming-records.csv', headers, rows);
  };

  const handleDownloadPdf = () => {
    const headers = ['Date', 'Season', 'Crop', 'Acres', 'Method', 'Packets', 'Status', 'Est. Savings (Rs)'];
    const rows = records.map((r) => [
      new Date(r.applicationDate).toLocaleDateString(),
      r.season,
      r.cropType,
      String(r.landAreaAcres),
      r.residueMethod,
      String(r.decomposerPacketsUsed),
      r.status,
      String(r.estimatedSavings)
    ]);
    exportTableToPdf({
      title: 'Farmer Field Residue Management Records',
      subtitle: `Total Records: ${records.length}`,
      headers,
      rows,
      filename: 'my-farming-records.pdf'
    });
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
      title={t('farmer.recordsTitle')}
      subtitle={t('farmer.recordsSubtitle')}
      menuItems={menuItems}
    >
      {/* Add / Edit Record Form */}
      <div className="card-agri p-6">
        <h2 className="text-lg font-bold text-agri-900 mb-4">
          {editingId ? t('farmer.editRecordTitle') : t('farmer.addRecordTitle')}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">{t('farmer.season')}</label>
            <select
              value={form.season}
              onChange={(e) => setForm({ ...form, season: e.target.value })}
              className="input-agri py-2"
            >
              <option value="Kharif">Kharif</option>
              <option value="Rabi">Rabi</option>
              <option value="Zaid">Zaid</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">{t('auth.cropType')} *</label>
            <input
              type="text"
              value={form.cropType}
              onChange={(e) => setForm({ ...form, cropType: e.target.value })}
              className="input-agri py-2"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">{t('auth.landArea')} *</label>
            <input
              type="number"
              min="0.1"
              step="0.1"
              value={form.landAreaAcres}
              onChange={(e) => setForm({ ...form, landAreaAcres: e.target.value })}
              className="input-agri py-2"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">{t('farmer.residueMethod')}</label>
            <select
              value={form.residueMethod}
              onChange={(e) => setForm({ ...form, residueMethod: e.target.value })}
              className="input-agri py-2"
            >
              <option value="bio-decomposer">{t('farmer.methods.bio-decomposer')}</option>
              <option value="burning">{t('farmer.methods.burning')}</option>
              <option value="other">{t('farmer.methods.other')}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">{t('farmer.packetsUsed')}</label>
            <input
              type="number"
              min="0"
              disabled={form.residueMethod !== 'bio-decomposer'}
              value={form.decomposerPacketsUsed}
              onChange={(e) => setForm({ ...form, decomposerPacketsUsed: e.target.value })}
              className="input-agri py-2 disabled:bg-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">{t('farmer.prepMethod')}</label>
            <select
              disabled={form.residueMethod !== 'bio-decomposer'}
              value={form.preparationMethod}
              onChange={(e) => setForm({ ...form, preparationMethod: e.target.value })}
              className="input-agri py-2 disabled:bg-slate-100"
            >
              <option value="packet">{t('farmer.prepMethods.packet')}</option>
              <option value="homemade">{t('farmer.prepMethods.homemade')}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">{t('farmer.status')}</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="input-agri py-2"
            >
              <option value="planned">{t('farmer.statuses.planned')}</option>
              <option value="applied">{t('farmer.statuses.applied')}</option>
              <option value="decomposed">{t('farmer.statuses.decomposed')}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">{t('farmer.applicationDate')}</label>
            <input
              type="date"
              value={form.applicationDate}
              onChange={(e) => setForm({ ...form, applicationDate: e.target.value })}
              className="input-agri py-2"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1">{t('farmer.notes')}</label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="input-agri py-2"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap gap-3">
            <button type="submit" disabled={saving} className="btn-primary text-sm">
              <Plus className="w-4 h-4" />
              {saving ? t('common.loading') : editingId ? t('farmer.saveChanges') : t('farmer.addRecordBtn')}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                className="btn-secondary text-sm"
              >
                {t('farmer.cancel')}
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Filters & Export Toolbar */}
      <div className="card-agri p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder={t('farmer.searchRecords')}
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="input-agri py-2 pl-9"
            />
          </div>
          <select
            value={filters.season}
            onChange={(e) => setFilters({ ...filters, season: e.target.value })}
            className="input-agri py-2 w-auto"
          >
            <option value="all">{t('farmer.allSeasons')}</option>
            <option value="Kharif">Kharif</option>
            <option value="Rabi">Rabi</option>
            <option value="Zaid">Zaid</option>
          </select>
          <select
            value={filters.residueMethod}
            onChange={(e) => setFilters({ ...filters, residueMethod: e.target.value })}
            className="input-agri py-2 w-auto"
          >
            <option value="all">{t('farmer.allMethods')}</option>
            <option value="bio-decomposer">{t('farmer.methods.bio-decomposer')}</option>
            <option value="burning">{t('farmer.methods.burning')}</option>
            <option value="other">{t('farmer.methods.other')}</option>
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="input-agri py-2 w-auto"
          >
            <option value="all">{t('farmer.allStatuses')}</option>
            <option value="planned">{t('farmer.statuses.planned')}</option>
            <option value="applied">{t('farmer.statuses.applied')}</option>
            <option value="decomposed">{t('farmer.statuses.decomposed')}</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={records.length === 0}
            className="btn-secondary text-xs py-2 px-3"
          >
            <FileSpreadsheet className="w-4 h-4" />
            {t('farmer.exportCsv')}
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={records.length === 0}
            className="btn-primary text-xs py-2 px-3"
          >
            <Download className="w-4 h-4" />
            {t('farmer.downloadPdf')}
          </button>
        </div>
      </div>

      {/* Records Table */}
      <div className="card-agri overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : records.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">{t('farmer.noRecords')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-agri-50 text-agri-900 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">{t('farmer.applicationDate')}</th>
                  <th className="px-4 py-3">{t('farmer.season')}</th>
                  <th className="px-4 py-3">{t('auth.cropType')}</th>
                  <th className="px-4 py-3">{t('auth.landArea')}</th>
                  <th className="px-4 py-3">{t('farmer.residueMethod')}</th>
                  <th className="px-4 py-3">{t('farmer.packetsUsed')}</th>
                  <th className="px-4 py-3">{t('farmer.stats.savings')}</th>
                  <th className="px-4 py-3">{t('farmer.status')}</th>
                  <th className="px-4 py-3">{t('farmer.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((r) => (
                  <tr key={r._id} className="hover:bg-agri-50/30">
                    <td className="px-4 py-3 whitespace-nowrap">
                      {new Date(r.applicationDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">{r.season}</td>
                    <td className="px-4 py-3 font-semibold">{r.cropType}</td>
                    <td className="px-4 py-3">{r.landAreaAcres} {t('common.acres')}</td>
                    <td className="px-4 py-3">{t(`farmer.methods.${r.residueMethod}`)}</td>
                    <td className="px-4 py-3">{r.decomposerPacketsUsed}</td>
                    <td className="px-4 py-3 font-semibold text-agri-800">
                      ₹{(r.estimatedSavings || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-agri-100 text-agri-800">
                        {t(`farmer.statuses.${r.status}`)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(r)}
                          className="p-1.5 rounded-lg text-agri-700 hover:bg-agri-100"
                          title={t('farmer.edit')}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(r._id)}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                          title={t('farmer.delete')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteId)}
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
      />
    </DashboardLayout>
  );
};

export default FarmingRecordsPage;
