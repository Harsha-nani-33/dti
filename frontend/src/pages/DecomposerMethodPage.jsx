import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { IndianRupee, Home, Microscope, ArrowRight, Calculator } from 'lucide-react';

const DecomposerMethodPage = () => {
  const { t } = useTranslation();

  const features = [
    { icon: IndianRupee, title: t('decomposer.packetTitle'), desc: t('decomposer.packetDesc'), tone: 'bg-agri-100 text-agri-700' },
    { icon: Home, title: t('decomposer.homemadeTitle'), desc: t('decomposer.homemadeDesc'), tone: 'bg-earth-100 text-earth-700' },
    { icon: Microscope, title: t('decomposer.microTitle'), desc: t('decomposer.microDesc'), tone: 'bg-emerald-100 text-emerald-700' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-agri-100 text-agri-800 text-xs font-bold uppercase tracking-wider">
            {t('nav.decomposer')}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-agri-900">{t('decomposer.title')}</h1>
          <p className="text-slate-600 text-base leading-relaxed">{t('decomposer.subtitle')}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/how-it-works" className="btn-primary">
              {t('decomposer.ctaSteps')}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/calculator" className="btn-secondary">
              <Calculator className="w-4 h-4" />
              {t('decomposer.ctaCalc')}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <img
            src="/images/bio-decomposer-spray.jpg"
            alt="Spraying bio-decomposer on harvested paddy straw"
            className="rounded-2xl shadow-lg border border-agri-100 w-full h-72 sm:h-80 object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map((f, idx) => {
          const Icon = f.icon;
          return (
            <div key={idx} className="card-agri p-6">
              <div className={`w-12 h-12 rounded-xl ${f.tone} flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">{f.title}</h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{f.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DecomposerMethodPage;
