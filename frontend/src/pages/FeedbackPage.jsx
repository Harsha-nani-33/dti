import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageSquarePlus, Star } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

const FeedbackPage = () => {
  const { t } = useTranslation();
  const { user, profile, isAuthenticated } = useAuth();
  const { notify } = useNotification();

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    village: profile?.village || '',
    rating: 5,
    category: 'decomposer-method',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [myFeedback, setMyFeedback] = useState([]);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
        village: prev.village || profile?.village || ''
      }));
    }
  }, [user, profile]);

  const loadMyFeedback = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get('/feedback/my');
      if (res.data?.success) {
        setMyFeedback(res.data.feedbacks || []);
      }
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    loadMyFeedback();
  }, [isAuthenticated]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      notify(t('common.requiredError'), 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/feedback', form);
      notify(res.data?.message || 'Feedback submitted.', 'success');
      setForm((prev) => ({ ...prev, message: '', rating: 5 }));
      loadMyFeedback();
    } catch (error) {
      notify(error.response?.data?.message || t('common.networkError'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl font-extrabold text-agri-900">{t('feedback.title')}</h1>
        <p className="text-slate-600 mt-2">{t('feedback.subtitle')}</p>
      </div>

      <div className="card-agri p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('auth.fullName')} *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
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
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-agri"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('auth.village')}
            </label>
            <input
              type="text"
              value={form.village}
              onChange={(e) => setForm({ ...form, village: e.target.value })}
              className="input-agri"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('feedback.category')}
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input-agri"
            >
              <option value="decomposer-method">{t('feedback.categories.decomposer-method')}</option>
              <option value="calculator">{t('feedback.categories.calculator')}</option>
              <option value="portal-usability">{t('feedback.categories.portal-usability')}</option>
              <option value="awareness">{t('feedback.categories.awareness')}</option>
              <option value="other">{t('feedback.categories.other')}</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {t('feedback.rating')}
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setForm({ ...form, rating: star })}
                  className={`p-2 rounded-lg border transition ${
                    form.rating >= star
                      ? 'bg-amber-50 border-amber-300 text-amber-500'
                      : 'bg-white border-slate-200 text-slate-300'
                  }`}
                >
                  <Star className="w-5 h-5 fill-current" />
                </button>
              ))}
              <span className="text-sm font-semibold text-slate-700 ml-2">{form.rating} / 5</span>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              {t('feedback.message')} *
            </label>
            <textarea
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="input-agri"
              required
            />
          </div>

          <div className="sm:col-span-2">
            <button type="submit" disabled={submitting} className="btn-primary">
              <MessageSquarePlus className="w-4 h-4" />
              {submitting ? t('common.loading') : t('feedback.submitBtn')}
            </button>
          </div>
        </form>
      </div>

      {isAuthenticated && myFeedback.length > 0 && (
        <div className="card-agri p-6 space-y-3">
          <h2 className="text-lg font-bold text-agri-900">{t('feedback.myFeedbackTitle')}</h2>
          <div className="space-y-3">
            {myFeedback.map((fb) => (
              <div key={fb._id} className="p-4 rounded-xl bg-agri-50/60 border border-agri-100">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-1">
                  <span className="font-semibold text-agri-800">{fb.category}</span>
                  <span>
                    ★ {fb.rating}/5 • {fb.status}
                  </span>
                </div>
                <p className="text-sm text-slate-800">{fb.message}</p>
                {fb.adminReply && (
                  <p className="mt-2 text-xs text-agri-900 bg-white p-2.5 rounded-lg border border-agri-200">
                    <span className="font-bold">{t('admin.replyLabel')}: </span>
                    {fb.adminReply}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedbackPage;
