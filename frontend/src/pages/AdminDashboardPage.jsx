import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BarChart3,
  Users,
  ClipboardList,
  MessageSquare,
  BookOpen,
  FileDown,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  Plus,
  Download,
  FileSpreadsheet
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import api from '../services/api';
import DashboardLayout from '../components/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import { useNotification } from '../context/NotificationContext';
import { exportToCsv, exportTableToPdf } from '../utils/exportUtils';

const PIE_COLORS = ['#2f6c2e', '#dc2626', '#a88153'];

const EMPTY_AWARENESS = {
  title: '',
  titleTe: '',
  titleHi: '',
  summary: '',
  summaryTe: '',
  summaryHi: '',
  category: 'method',
  isPublished: true
};

const AdminDashboardPage = () => {
  const { t } = useTranslation();
  const { notify } = useNotification();

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState(null);
  const [farmers, setFarmers] = useState([]);
  const [records, setRecords] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [awarenessList, setAwarenessList] = useState([]);

  const [farmerSearch, setFarmerSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('all');
  const [recordMethodFilter, setRecordMethodFilter] = useState('all');

  // Modals
  const [viewFarmerData, setViewFarmerData] = useState(null);
  const [editFarmer, setEditFarmer] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null); // { type: 'farmer'|'record'|'awareness', id }
  const [deleting, setDeleting] = useState(false);

  // Feedback reply edits
  const [replyMap, setReplyMap] = useState({});

  // Awareness editor
  const [awarenessForm, setAwarenessForm] = useState(EMPTY_AWARENESS);
  const [editingAwarenessId, setEditingAwarenessId] = useState(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, farmersRes, recordsRes, fbRes, contactRes, awRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/farmers', {
          params: {
            search: farmerSearch.trim() || undefined,
            state: stateFilter !== 'all' ? stateFilter : undefined
          }
        }),
        api.get('/admin/records', {
          params: { residueMethod: recordMethodFilter !== 'all' ? recordMethodFilter : undefined }
        }),
        api.get('/admin/feedback'),
        api.get('/admin/contacts'),
        api.get('/admin/awareness')
      ]);

      if (statsRes.data?.success) setStats(statsRes.data.stats);
      if (farmersRes.data?.success) setFarmers(farmersRes.data.farmers || []);
      if (recordsRes.data?.success) setRecords(recordsRes.data.records || []);
      if (fbRes.data?.success) {
        const list = fbRes.data.feedbacks || [];
        setFeedbacks(list);
        const initReplies = {};
        list.forEach((f) => {
          initReplies[f._id] = { status: f.status, adminReply: f.adminReply || '' };
        });
        setReplyMap(initReplies);
      }
      if (contactRes.data?.success) setContacts(contactRes.data.contacts || []);
      if (awRes.data?.success) setAwarenessList(awRes.data.items || []);
    } catch (err) {
      notify(err.response?.data?.message || t('common.networkError'), 'error');
    } finally {
      setLoading(false);
    }
  }, [farmerSearch, stateFilter, recordMethodFilter, notify, t]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleViewFarmer = async (id) => {
    try {
      const res = await api.get(`/admin/farmers/${id}`);
      if (res.data?.success) {
        setViewFarmerData(res.data);
      }
    } catch (err) {
      notify(err.response?.data?.message || t('common.networkError'), 'error');
    }
  };

  const handleSaveFarmerEdit = async (e) => {
    e.preventDefault();
    if (!editFarmer) return;
    try {
      const res = await api.put(`/admin/farmers/${editFarmer._id}`, {
        fullName: editFarmer.fullName,
        mobile: editFarmer.mobile,
        state: editFarmer.state,
        district: editFarmer.district,
        village: editFarmer.village,
        landAreaAcres: Number(editFarmer.landAreaAcres),
        cropType: editFarmer.cropType,
        farmingExperience: Number(editFarmer.farmingExperience),
        decomposerAdopted: Boolean(editFarmer.decomposerAdopted)
      });
      notify(res.data?.message || 'Farmer updated.', 'success');
      setEditFarmer(null);
      loadAdminData();
    } catch (err) {
      notify(err.response?.data?.message || t('common.networkError'), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      if (confirmDelete.type === 'farmer') {
        await api.delete(`/admin/farmers/${confirmDelete.id}`);
        notify('Farmer deleted.', 'success');
      } else if (confirmDelete.type === 'record') {
        await api.delete(`/admin/records/${confirmDelete.id}`);
        notify('Record deleted.', 'success');
      } else if (confirmDelete.type === 'awareness') {
        await api.delete(`/admin/awareness/${confirmDelete.id}`);
        notify('Awareness item deleted.', 'success');
      }
      setConfirmDelete(null);
      loadAdminData();
    } catch (err) {
      notify(err.response?.data?.message || t('common.networkError'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleUpdateFeedback = async (id) => {
    const entry = replyMap[id];
    if (!entry) return;
    try {
      await api.put(`/admin/feedback/${id}`, entry);
      notify('Feedback updated.', 'success');
      loadAdminData();
    } catch (err) {
      notify(err.response?.data?.message || t('common.networkError'), 'error');
    }
  };

  const handleMarkContact = async (id) => {
    try {
      await api.put(`/admin/contacts/${id}`, { status: 'responded' });
      notify('Inquiry marked as responded.', 'success');
      loadAdminData();
    } catch (err) {
      notify(err.response?.data?.message || t('common.networkError'), 'error');
    }
  };

  const handleAwarenessSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAwarenessId) {
        await api.put(`/admin/awareness/${editingAwarenessId}`, awarenessForm);
        notify('Awareness content updated.', 'success');
      } else {
        await api.post('/admin/awareness', awarenessForm);
        notify('Awareness content created.', 'success');
      }
      setAwarenessForm(EMPTY_AWARENESS);
      setEditingAwarenessId(null);
      loadAdminData();
    } catch (err) {
      notify(err.response?.data?.message || t('common.networkError'), 'error');
    }
  };

  const exportFarmersCsv = () => {
    const headers = ['Full Name', 'Mobile', 'Email', 'State', 'District', 'Village', 'Land (Acres)', 'Crop', 'Experience (Yrs)', 'Adopted', 'Records'];
    const rows = farmers.map((f) => [
      f.fullName,
      f.mobile,
      f.email,
      f.state,
      f.district,
      f.village,
      f.landAreaAcres,
      f.cropType,
      f.farmingExperience,
      f.decomposerAdopted ? 'Yes' : 'No',
      f.recordCount || 0
    ]);
    exportToCsv('farmers-report.csv', headers, rows);
  };

  const downloadFarmersPdf = () => {
    const headers = ['Name', 'Mobile', 'State', 'District', 'Village', 'Acres', 'Crop', 'Adopted'];
    const rows = farmers.map((f) => [
      f.fullName,
      f.mobile,
      f.state,
      f.district,
      f.village,
      String(f.landAreaAcres),
      f.cropType,
      f.decomposerAdopted ? 'Yes' : 'No'
    ]);
    exportTableToPdf({
      title: 'Registered Farmers Report',
      subtitle: `Total Registered Farmers: ${farmers.length}`,
      headers,
      rows,
      filename: 'farmers-report.pdf'
    });
  };

  const exportRecordsCsv = () => {
    const headers = ['Date', 'Farmer', 'Village', 'Season', 'Crop', 'Acres', 'Method', 'Packets', 'Est. Savings (INR)', 'Status'];
    const rows = records.map((r) => [
      new Date(r.applicationDate).toLocaleDateString(),
      r.farmerId?.fullName || '-',
      r.farmerId?.village || '-',
      r.season,
      r.cropType,
      r.landAreaAcres,
      r.residueMethod,
      r.decomposerPacketsUsed,
      r.estimatedSavings,
      r.status
    ]);
    exportToCsv('all-farming-records.csv', headers, rows);
  };

  const downloadRecordsPdf = () => {
    const headers = ['Date', 'Farmer', 'Village', 'Season', 'Crop', 'Acres', 'Method', 'Packets', 'Savings (Rs)'];
    const rows = records.map((r) => [
      new Date(r.applicationDate).toLocaleDateString(),
      r.farmerId?.fullName || '-',
      r.farmerId?.village || '-',
      r.season,
      r.cropType,
      String(r.landAreaAcres),
      r.residueMethod,
      String(r.decomposerPacketsUsed),
      String(r.estimatedSavings)
    ]);
    exportTableToPdf({
      title: 'All Farming & Bio-Decomposer Records Report',
      subtitle: `Total Farming Records: ${records.length}`,
      headers,
      rows,
      filename: 'all-farming-records.pdf'
    });
  };

  const menuItems = [
    { key: 'overview', label: t('admin.tabs.overview'), icon: BarChart3, active: activeTab === 'overview', onClick: () => setActiveTab('overview') },
    { key: 'farmers', label: t('admin.tabs.farmers'), icon: Users, active: activeTab === 'farmers', onClick: () => setActiveTab('farmers') },
    { key: 'records', label: t('admin.tabs.records'), icon: ClipboardList, active: activeTab === 'records', onClick: () => setActiveTab('records') },
    { key: 'feedback', label: t('admin.tabs.feedback'), icon: MessageSquare, active: activeTab === 'feedback', onClick: () => setActiveTab('feedback') },
    { key: 'awareness', label: t('admin.tabs.awareness'), icon: BookOpen, active: activeTab === 'awareness', onClick: () => setActiveTab('awareness') },
    { key: 'reports', label: t('admin.tabs.reports'), icon: FileDown, active: activeTab === 'reports', onClick: () => setActiveTab('reports') }
  ];

  const uniqueStates = Array.from(new Set(farmers.map((f) => f.state).filter(Boolean)));

  return (
    <DashboardLayout title={t('admin.title')} subtitle={t('admin.subtitle')} menuItems={menuItems}>
      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          {/* TAB: OVERVIEW */}
          {activeTab === 'overview' && stats && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                <div className="card-agri p-5 border-l-4 border-l-agri-600">
                  <p className="text-xs font-semibold text-slate-500">{t('admin.stats.totalFarmers')}</p>
                  <p className="text-3xl font-extrabold text-slate-900 mt-1">{stats.totalFarmers}</p>
                </div>
                <div className="card-agri p-5 border-l-4 border-l-earth-500">
                  <p className="text-xs font-semibold text-slate-500">{t('admin.stats.totalRecords')}</p>
                  <p className="text-3xl font-extrabold text-slate-900 mt-1">{stats.totalRecords}</p>
                </div>
                <div className="card-agri p-5 border-l-4 border-l-emerald-600">
                  <p className="text-xs font-semibold text-slate-500">{t('admin.stats.totalAcres')}</p>
                  <p className="text-3xl font-extrabold text-slate-900 mt-1">
                    {stats.totalAcresCovered} {t('common.acres')}
                  </p>
                </div>
                <div className="card-agri p-5 border-l-4 border-l-sky-600">
                  <p className="text-xs font-semibold text-slate-500">{t('admin.stats.totalPackets')}</p>
                  <p className="text-3xl font-extrabold text-slate-900 mt-1">{stats.totalPacketsUsed}</p>
                </div>
                <div className="card-agri p-5 border-l-4 border-l-agri-700">
                  <p className="text-xs font-semibold text-slate-500">{t('admin.stats.adoptedFarmers')}</p>
                  <p className="text-3xl font-extrabold text-agri-800 mt-1">{stats.adoptedFarmers}</p>
                </div>
                <div className="card-agri p-5 border-l-4 border-l-amber-600">
                  <p className="text-xs font-semibold text-slate-500">{t('admin.stats.totalSavings')}</p>
                  <p className="text-3xl font-extrabold text-slate-900 mt-1">
                    ₹{(stats.totalEstimatedSavings || 0).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card-agri p-5">
                  <h3 className="text-base font-bold text-agri-900 mb-4">{t('admin.charts.methodTitle')}</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.methodBreakdown || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="method" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="count" name={t('admin.stats.totalRecords')} fill="#2f6c2e" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="acres" name={t('common.acres')} fill="#a88153" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="card-agri p-5">
                  <h3 className="text-base font-bold text-agri-900 mb-4">{t('admin.charts.stateTitle')}</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats.stateDistribution || []}
                          dataKey="farmers"
                          nameKey="state"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          label
                        >
                          {(stats.stateDistribution || []).map((_, idx) => (
                            <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: FARMERS */}
          {activeTab === 'farmers' && (
            <div className="space-y-4">
              <div className="card-agri p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder={t('admin.searchFarmers')}
                    value={farmerSearch}
                    onChange={(e) => setFarmerSearch(e.target.value)}
                    className="input-agri py-2 pl-9"
                  />
                </div>
                <select
                  value={stateFilter}
                  onChange={(e) => setStateFilter(e.target.value)}
                  className="input-agri py-2 w-auto"
                >
                  <option value="all">{t('admin.allStates')}</option>
                  {uniqueStates.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="card-agri overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-agri-50 text-agri-900 text-xs uppercase">
                      <tr>
                        <th className="px-4 py-3">{t('auth.fullName')}</th>
                        <th className="px-4 py-3">{t('auth.mobile')}</th>
                        <th className="px-4 py-3">{t('auth.village')} / {t('auth.district')}</th>
                        <th className="px-4 py-3">{t('auth.state')}</th>
                        <th className="px-4 py-3">{t('auth.landArea')}</th>
                        <th className="px-4 py-3">{t('farmer.stats.records')}</th>
                        <th className="px-4 py-3">{t('farmer.actions')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {farmers.map((f) => (
                        <tr key={f._id} className="hover:bg-agri-50/30">
                          <td className="px-4 py-3 font-semibold text-slate-900">{f.fullName}</td>
                          <td className="px-4 py-3">{f.mobile}</td>
                          <td className="px-4 py-3">{f.village}, {f.district}</td>
                          <td className="px-4 py-3">{f.state}</td>
                          <td className="px-4 py-3">{f.landAreaAcres} {t('common.acres')}</td>
                          <td className="px-4 py-3">{f.recordCount || 0}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleViewFarmer(f._id)}
                                className="p-1.5 rounded-lg text-sky-700 hover:bg-sky-50"
                                title={t('admin.viewDetails')}
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditFarmer({ ...f })}
                                className="p-1.5 rounded-lg text-agri-700 hover:bg-agri-50"
                                title={t('admin.editFarmer')}
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDelete({ type: 'farmer', id: f._id })}
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                                title={t('admin.deleteFarmer')}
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
              </div>
            </div>
          )}

          {/* TAB: ALL RECORDS */}
          {activeTab === 'records' && (
            <div className="space-y-4">
              <div className="card-agri p-4 flex items-center justify-between gap-3">
                <select
                  value={recordMethodFilter}
                  onChange={(e) => setRecordMethodFilter(e.target.value)}
                  className="input-agri py-2 w-auto"
                >
                  <option value="all">{t('farmer.allMethods')}</option>
                  <option value="bio-decomposer">{t('farmer.methods.bio-decomposer')}</option>
                  <option value="burning">{t('farmer.methods.burning')}</option>
                  <option value="other">{t('farmer.methods.other')}</option>
                </select>
                <div className="flex gap-2">
                  <button type="button" onClick={exportRecordsCsv} className="btn-secondary text-xs py-2">
                    <FileSpreadsheet className="w-4 h-4" />
                    {t('farmer.exportCsv')}
                  </button>
                  <button type="button" onClick={downloadRecordsPdf} className="btn-primary text-xs py-2">
                    <Download className="w-4 h-4" />
                    {t('farmer.downloadPdf')}
                  </button>
                </div>
              </div>

              <div className="card-agri overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-agri-50 text-agri-900 text-xs uppercase">
                      <tr>
                        <th className="px-4 py-3">{t('farmer.applicationDate')}</th>
                        <th className="px-4 py-3">{t('auth.fullName')}</th>
                        <th className="px-4 py-3">{t('auth.village')}</th>
                        <th className="px-4 py-3">{t('auth.cropType')}</th>
                        <th className="px-4 py-3">{t('auth.landArea')}</th>
                        <th className="px-4 py-3">{t('farmer.residueMethod')}</th>
                        <th className="px-4 py-3">{t('farmer.packetsUsed')}</th>
                        <th className="px-4 py-3">{t('farmer.actions')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {records.map((r) => (
                        <tr key={r._id} className="hover:bg-agri-50/30">
                          <td className="px-4 py-3">{new Date(r.applicationDate).toLocaleDateString()}</td>
                          <td className="px-4 py-3 font-semibold">{r.farmerId?.fullName || '-'}</td>
                          <td className="px-4 py-3">{r.farmerId?.village || '-'}</td>
                          <td className="px-4 py-3">{r.cropType} ({r.season})</td>
                          <td className="px-4 py-3">{r.landAreaAcres}</td>
                          <td className="px-4 py-3">{t(`farmer.methods.${r.residueMethod}`)}</td>
                          <td className="px-4 py-3">{r.decomposerPacketsUsed}</td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => setConfirmDelete({ type: 'record', id: r._id })}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: FEEDBACK & CONTACTS */}
          {activeTab === 'feedback' && (
            <div className="space-y-6">
              <div className="card-agri p-6 space-y-4">
                <h2 className="text-lg font-bold text-agri-900">{t('admin.feedbackListTitle')}</h2>
                {feedbacks.map((fb) => (
                  <div key={fb._id} className="p-4 rounded-xl border border-agri-100 bg-agri-50/40 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-bold text-slate-900 text-sm">
                        {fb.name} ({fb.email}) {fb.village ? `• ${fb.village}` : ''}
                      </span>
                      <span>★ {fb.rating}/5 • {fb.category}</span>
                    </div>
                    <p className="text-sm text-slate-700">{fb.message}</p>
                    <div className="flex flex-wrap gap-2 items-center">
                      <select
                        value={replyMap[fb._id]?.status || fb.status}
                        onChange={(e) =>
                          setReplyMap({
                            ...replyMap,
                            [fb._id]: { ...(replyMap[fb._id] || {}), status: e.target.value }
                          })
                        }
                        className="input-agri py-1.5 w-auto text-xs"
                      >
                        <option value="new">new</option>
                        <option value="reviewed">reviewed</option>
                        <option value="resolved">resolved</option>
                      </select>
                      <input
                        type="text"
                        placeholder={t('admin.replyLabel')}
                        value={replyMap[fb._id]?.adminReply || ''}
                        onChange={(e) =>
                          setReplyMap({
                            ...replyMap,
                            [fb._id]: { ...(replyMap[fb._id] || {}), adminReply: e.target.value }
                          })
                        }
                        className="input-agri py-1.5 flex-1 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleUpdateFeedback(fb._id)}
                        className="btn-primary text-xs py-1.5 px-3"
                      >
                        {t('admin.updateStatus')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="card-agri p-6 space-y-3">
                <h2 className="text-lg font-bold text-agri-900">{t('admin.contactListTitle')}</h2>
                {contacts.map((c) => (
                  <div key={c._id} className="p-4 rounded-xl border border-slate-200 flex flex-wrap justify-between gap-3 items-start">
                    <div>
                      <p className="font-bold text-sm text-slate-900">
                        {c.subject} — <span className="font-normal text-slate-600">{c.name} ({c.email})</span>
                      </p>
                      <p className="text-sm text-slate-700 mt-1">{c.message}</p>
                    </div>
                    <button
                      type="button"
                      disabled={c.status === 'responded'}
                      onClick={() => handleMarkContact(c._id)}
                      className="btn-secondary text-xs py-1.5 px-3 disabled:opacity-50"
                    >
                      {c.status}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: MANAGE AWARENESS */}
          {activeTab === 'awareness' && (
            <div className="space-y-6">
              <div className="card-agri p-6">
                <h2 className="text-lg font-bold text-agri-900 mb-4">{t('admin.awarenessFormTitle')}</h2>
                <form onSubmit={handleAwarenessSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder={t('admin.awarenessTitleEn')}
                    value={awarenessForm.title}
                    onChange={(e) => setAwarenessForm({ ...awarenessForm, title: e.target.value })}
                    className="input-agri"
                    required
                  />
                  <select
                    value={awarenessForm.category}
                    onChange={(e) => setAwarenessForm({ ...awarenessForm, category: e.target.value })}
                    className="input-agri"
                  >
                    <option value="problem">problem</option>
                    <option value="method">method</option>
                    <option value="benefits">benefits</option>
                    <option value="field-tips">field-tips</option>
                  </select>
                  <input
                    type="text"
                    placeholder={t('admin.awarenessTitleTe')}
                    value={awarenessForm.titleTe}
                    onChange={(e) => setAwarenessForm({ ...awarenessForm, titleTe: e.target.value })}
                    className="input-agri"
                  />
                  <input
                    type="text"
                    placeholder={t('admin.awarenessTitleHi')}
                    value={awarenessForm.titleHi}
                    onChange={(e) => setAwarenessForm({ ...awarenessForm, titleHi: e.target.value })}
                    className="input-agri"
                  />
                  <textarea
                    rows={3}
                    placeholder={t('admin.awarenessSummaryEn')}
                    value={awarenessForm.summary}
                    onChange={(e) => setAwarenessForm({ ...awarenessForm, summary: e.target.value })}
                    className="input-agri md:col-span-2"
                    required
                  />
                  <textarea
                    rows={2}
                    placeholder={t('admin.awarenessSummaryTe')}
                    value={awarenessForm.summaryTe}
                    onChange={(e) => setAwarenessForm({ ...awarenessForm, summaryTe: e.target.value })}
                    className="input-agri"
                  />
                  <textarea
                    rows={2}
                    placeholder={t('admin.awarenessSummaryHi')}
                    value={awarenessForm.summaryHi}
                    onChange={(e) => setAwarenessForm({ ...awarenessForm, summaryHi: e.target.value })}
                    className="input-agri"
                  />
                  <div className="md:col-span-2 flex items-center justify-between">
                    <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={awarenessForm.isPublished}
                        onChange={(e) => setAwarenessForm({ ...awarenessForm, isPublished: e.target.checked })}
                        className="w-4 h-4 accent-agri-600"
                      />
                      {t('admin.published')}
                    </label>
                    <div className="flex gap-2">
                      {editingAwarenessId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAwarenessId(null);
                            setAwarenessForm(EMPTY_AWARENESS);
                          }}
                          className="btn-secondary text-sm"
                        >
                          {t('farmer.cancel')}
                        </button>
                      )}
                      <button type="submit" className="btn-primary text-sm">
                        <Plus className="w-4 h-4" />
                        {editingAwarenessId ? t('farmer.saveChanges') : t('farmer.addRecordBtn')}
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              <div className="space-y-3">
                {awarenessList.map((item) => (
                  <div key={item._id} className="card-agri p-5 flex items-start justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold uppercase text-agri-700">{item.category}</span>
                      <h3 className="font-bold text-slate-900">{item.title}</h3>
                      <p className="text-sm text-slate-600 mt-1">{item.summary}</p>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAwarenessId(item._id);
                          setAwarenessForm({
                            title: item.title || '',
                            titleTe: item.titleTe || '',
                            titleHi: item.titleHi || '',
                            summary: item.summary || '',
                            summaryTe: item.summaryTe || '',
                            summaryHi: item.summaryHi || '',
                            category: item.category || 'method',
                            isPublished: Boolean(item.isPublished)
                          });
                        }}
                        className="p-1.5 rounded-lg text-agri-700 hover:bg-agri-50"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete({ type: 'awareness', id: item._id })}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: REPORTS */}
          {activeTab === 'reports' && (
            <div className="card-agri p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="text-xl font-bold text-agri-900">{t('admin.reportsTitle')}</h2>
                <p className="text-sm text-slate-600 mt-1">{t('admin.reportsDesc')}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button type="button" onClick={downloadFarmersPdf} className="btn-primary justify-start">
                  <Download className="w-5 h-5" />
                  {t('admin.downloadFarmersPdf')}
                </button>
                <button type="button" onClick={exportFarmersCsv} className="btn-secondary justify-start">
                  <FileSpreadsheet className="w-5 h-5" />
                  {t('admin.downloadFarmersCsv')}
                </button>
                <button type="button" onClick={downloadRecordsPdf} className="btn-primary justify-start">
                  <Download className="w-5 h-5" />
                  {t('admin.downloadRecordsPdf')}
                </button>
                <button type="button" onClick={exportRecordsCsv} className="btn-secondary justify-start">
                  <FileSpreadsheet className="w-5 h-5" />
                  {t('admin.downloadRecordsCsv')}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* View Farmer Details Modal */}
      {viewFarmerData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-agri-900">{t('admin.farmerDetailsTitle')}</h3>
              <button type="button" onClick={() => setViewFarmerData(null)} className="p-1 text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><strong>{t('auth.fullName')}:</strong> {viewFarmerData.farmer.fullName}</div>
              <div><strong>{t('auth.mobile')}:</strong> {viewFarmerData.farmer.mobile}</div>
              <div><strong>{t('auth.email')}:</strong> {viewFarmerData.farmer.email}</div>
              <div><strong>{t('auth.state')}:</strong> {viewFarmerData.farmer.state}</div>
              <div><strong>{t('auth.district')}:</strong> {viewFarmerData.farmer.district}</div>
              <div><strong>{t('auth.village')}:</strong> {viewFarmerData.farmer.village}</div>
              <div><strong>{t('auth.landArea')}:</strong> {viewFarmerData.farmer.landAreaAcres}</div>
              <div><strong>{t('auth.cropType')}:</strong> {viewFarmerData.farmer.cropType}</div>
            </div>
            <div className="pt-2">
              <h4 className="font-bold text-sm text-slate-800 mb-2">
                {t('farmer.recordsTitle')} ({viewFarmerData.records.length})
              </h4>
              <div className="space-y-2">
                {viewFarmerData.records.map((r) => (
                  <div key={r._id} className="p-3 rounded-lg bg-agri-50 text-xs flex justify-between">
                    <span>{r.cropType} ({r.season}) • {r.landAreaAcres} acres • {r.residueMethod}</span>
                    <span className="font-semibold">{r.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Farmer Modal */}
      {editFarmer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-bold text-agri-900">{t('admin.editFarmer')}</h3>
              <button type="button" onClick={() => setEditFarmer(null)} className="p-1 text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveFarmerEdit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={editFarmer.fullName}
                onChange={(e) => setEditFarmer({ ...editFarmer, fullName: e.target.value })}
                className="input-agri"
                required
              />
              <input
                type="tel"
                maxLength={10}
                value={editFarmer.mobile}
                onChange={(e) => setEditFarmer({ ...editFarmer, mobile: e.target.value })}
                className="input-agri"
                required
              />
              <input
                type="text"
                value={editFarmer.state}
                onChange={(e) => setEditFarmer({ ...editFarmer, state: e.target.value })}
                className="input-agri"
                required
              />
              <input
                type="text"
                value={editFarmer.district}
                onChange={(e) => setEditFarmer({ ...editFarmer, district: e.target.value })}
                className="input-agri"
                required
              />
              <input
                type="text"
                value={editFarmer.village}
                onChange={(e) => setEditFarmer({ ...editFarmer, village: e.target.value })}
                className="input-agri"
                required
              />
              <input
                type="number"
                step="0.1"
                value={editFarmer.landAreaAcres}
                onChange={(e) => setEditFarmer({ ...editFarmer, landAreaAcres: e.target.value })}
                className="input-agri"
                required
              />
              <input
                type="text"
                value={editFarmer.cropType}
                onChange={(e) => setEditFarmer({ ...editFarmer, cropType: e.target.value })}
                className="input-agri"
                required
              />
              <input
                type="number"
                value={editFarmer.farmingExperience}
                onChange={(e) => setEditFarmer({ ...editFarmer, farmingExperience: e.target.value })}
                className="input-agri"
                required
              />
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditFarmer(null)} className="btn-secondary text-sm">
                  {t('farmer.cancel')}
                </button>
                <button type="submit" className="btn-primary text-sm">
                  {t('farmer.saveChanges')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(confirmDelete)}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </DashboardLayout>
  );
};

export default AdminDashboardPage;
