import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CloudFog, Wind, HeartPulse, BugOff, Droplets, FlaskConical, ArrowRight } from 'lucide-react';

const ProblemStatementPage = () => {
  const { t } = useTranslation();
  const points = t('problem.points', { returnObjects: true }) || [];
  const icons = [CloudFog, Wind, HeartPulse, BugOff, Droplets, FlaskConical];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-agri-900">{t('problem.title')}</h1>
        <p className="text-slate-600 mt-2">{t('problem.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.isArray(points) &&
          points.map((pt, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <div key={idx} className="card-agri p-6 border-t-4 border-t-red-500">
                <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">{pt.title}</h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{pt.desc}</p>
              </div>
            );
          })}
      </div>

      <div className="card-agri p-6 sm:p-8 bg-amber-50/70 border-amber-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h3 className="text-xl font-bold text-amber-900">{t('problem.comparisonNoteTitle')}</h3>
          <p className="text-sm sm:text-base text-amber-800 mt-1">{t('problem.comparisonNoteDesc')}</p>
        </div>
        <Link to="/decomposer-method" className="btn-primary shrink-0">
          {t('nav.decomposer')}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default ProblemStatementPage;
