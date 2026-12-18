import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Send, Building2, Mail, Clock } from 'lucide-react';
import api from '../services/api';
import { useNotification } from '../context/NotificationContext';

const INITIAL_FORM = {
  name: '',
  email: '',
  mobile: '',
  subject: '',
  message: ''
};

const ContactPage = () => {
  const { t } = useTranslation();
  const { notify } = useNotification();
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      notify(t('common.requiredError'), 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/contact', form);
      notify(res.data?.message || 'Message sent.', 'success');
      setForm(INITIAL_FORM);
    } catch (error) {
      notify(error.response?.data?.message || t('common.networkError'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-agri-900">{t('contact.title')}</h1>
        <p className="text-slate-600 mt-2">{t('contact.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 card-agri p-6 space-y-5 bg-agri-50/50">
          <div>
            <h2 className="text-xl font-bold text-agri-900">{t('contact.infoTitle')}</h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{t('contact.infoDesc')}</p>
          </div>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Building2 className="w-5 h-5 text-agri-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">{t('contact.officeLabel')}</p>
                <p className="text-slate-600">{t('contact.officeValue')}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-agri-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">{t('contact.emailLabel')}</p>
                <p className="text-slate-600">{t('contact.emailValue')}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-agri-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">{t('contact.hoursLabel')}</p>
                <p className="text-slate-600">{t('contact.hoursValue')}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 card-agri p-6 sm:p-8">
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
                {t('auth.mobile')}
              </label>
              <input
                type="tel"
                maxLength={10}
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                className="input-agri"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                {t('contact.subject')} *
              </label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="input-agri"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                {t('contact.message')} *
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
                <Send className="w-4 h-4" />
                {submitting ? t('common.loading') : t('contact.sendBtn')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
