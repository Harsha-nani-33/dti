import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Wheat, FlaskConical, SprayCan, Sprout, ArrowRight } from 'lucide-react';

const HowItWorksPage = () => {
  const { t } = useTranslation();
  const steps = t('howItWorks.steps', { returnObjects: true }) || [];
  const icons = [Wheat, FlaskConical, SprayCan, Sprout];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-agri-900">{t('howItWorks.title')}</h1>
        <p className="text-slate-600 mt-2">{t('howItWorks.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.isArray(steps) &&
          steps.map((item, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <div key={idx} className="card-agri p-6 relative flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full bg-agri-600 text-white text-xs font-bold">
                    {item.step}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-agri-50 text-agri-700 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed flex-1">{item.desc}</p>
              </div>
            );
          })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center card-agri p-6">
        <img
          src="/images/healthy-organic-soil.jpg"
          alt="Decomposed paddy straw enriching soil"
          className="rounded-xl w-full h-60 object-cover"
        />
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-agri-900">{t('benefits.title')}</h3>
          <p className="text-sm text-slate-600 leading-relaxed">{t('benefits.subtitle')}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link to="/benefits" className="btn-primary text-sm">
              {t('nav.benefits')}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/register" className="btn-secondary text-sm">
              {t('nav.register')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HowItWorksPage;
