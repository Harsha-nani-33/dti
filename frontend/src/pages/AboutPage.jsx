import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Target, CheckCircle2, ShieldAlert, BookOpen } from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const AboutPage = () => {
  const { t, i18n } = useTranslation();
  const [awareness, setAwareness] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAwareness = async () => {
      try {
        const res = await api.get('/awareness');
        if (res.data?.success) {
          setAwareness(res.data.items || []);
        }
      } catch {
        // Silent fallback if DB temporarily unreachable
      } finally {
        setLoading(false);
      }
    };
    loadAwareness();
  }, []);

  const getLocalized = (item, field) => {
    if (i18n.language === 'te' && item[`${field}Te`]) return item[`${field}Te`];
    if (i18n.language === 'hi' && item[`${field}Hi`]) return item[`${field}Hi`];
    return item[field];
  };

  const whyPoints = t('about.whyPoints', { returnObjects: true }) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-agri-900">{t('about.title')}</h1>
        <p className="text-slate-600 mt-2">{t('about.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-agri p-6 space-y-3">
          <div className="w-11 h-11 rounded-xl bg-agri-100 text-agri-700 flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">{t('about.objectiveTitle')}</h2>
          <p className="text-slate-600 leading-relaxed">{t('about.objectiveBody')}</p>
        </div>

        <div className="card-agri p-6 space-y-3 border-l-4 border-l-earth-500">
          <div className="w-11 h-11 rounded-xl bg-earth-100 text-earth-700 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">{t('about.scopeTitle')}</h2>
          <p className="text-slate-600 leading-relaxed">{t('about.scopeBody')}</p>
        </div>
      </div>

      <div className="card-agri p-6 sm:p-8">
        <h2 className="text-xl font-bold text-agri-900 mb-4">{t('about.whyTitle')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.isArray(whyPoints) &&
            whyPoints.map((pt, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-agri-50/70 border border-agri-100">
                <CheckCircle2 className="w-5 h-5 text-agri-600 shrink-0 mt-0.5" />
                <p className="text-sm text-slate-700 leading-relaxed">{pt}</p>
              </div>
            ))}
        </div>
      </div>

      {/* Live Awareness Content managed in MongoDB */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-agri-700" />
          <h2 className="text-2xl font-bold text-agri-900">{t('about.liveAwarenessTitle')}</h2>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {awareness.map((item) => (
              <div key={item._id} className="card-agri p-5">
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-agri-100 text-agri-800 mb-2">
                  {item.category}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{getLocalized(item, 'title')}</h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {getLocalized(item, 'summary')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AboutPage;
