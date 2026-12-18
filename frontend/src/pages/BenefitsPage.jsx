import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, Droplets, Layers, FlameKindling, Recycle, ArrowRight } from 'lucide-react';

const BenefitsPage = () => {
  const { t } = useTranslation();
  const items = t('benefits.items', { returnObjects: true }) || [];
  const icons = [ShieldCheck, Droplets, Layers, FlameKindling, Recycle];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-agri-900">{t('benefits.title')}</h1>
        <p className="text-slate-600 mt-2">{t('benefits.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.isArray(items) &&
          items.map((b, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <div key={idx} className="card-agri p-6 border-t-4 border-t-agri-600">
                <div className="w-11 h-11 rounded-xl bg-agri-100 text-agri-700 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">{b.title}</h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{b.desc}</p>
              </div>
            );
          })}
      </div>

      <div className="text-center">
        <Link to="/cost-comparison" className="btn-primary">
          {t('nav.costComparison')}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default BenefitsPage;
