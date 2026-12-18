import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Sprout,
  IndianRupee,
  ShieldCheck,
  Leaf,
  AlertTriangle,
  FlaskConical,
  Calculator,
  UserPlus,
  CheckCircle2
} from 'lucide-react';

const HomePage = () => {
  const { t } = useTranslation();

  const highlights = [
    { icon: IndianRupee, value: t('home.stat1Value'), label: t('home.stat1Label'), tone: 'bg-agri-50 text-agri-700' },
    { icon: AlertTriangle, value: t('home.stat2Value'), label: t('home.stat2Label'), tone: 'bg-amber-50 text-amber-700' },
    { icon: FlaskConical, value: t('home.stat3Value'), label: t('home.stat3Label'), tone: 'bg-emerald-50 text-emerald-700' },
    { icon: ShieldCheck, value: t('home.stat4Value'), label: t('home.stat4Label'), tone: 'bg-earth-100 text-earth-700' }
  ];

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-agri-900 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: "url('/images/hero-paddy-field.jpg')" }}
        />
        <div className="relative max-w-7xl mx-auto px-4 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-agri-700/90 border border-agri-500 text-xs font-semibold tracking-wide text-agri-100">
              <Sprout className="w-4 h-4" />
              {t('home.badge')}
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight">
              {t('home.heroHeading')}
            </h1>

            <p className="text-base sm:text-lg text-agri-100 leading-relaxed max-w-2xl">
              {t('home.heroSubtitle')}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/decomposer-method"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-agri-900 font-bold hover:bg-agri-50 transition shadow-md"
              >
                {t('home.learnMore')}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-agri-500 text-white font-bold hover:bg-agri-400 transition shadow-md border border-agri-400"
              >
                <UserPlus className="w-4 h-4" />
                {t('home.registerBtn')}
              </Link>
              <Link
                to="/calculator"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-agri-800/80 text-white font-semibold hover:bg-agri-700 transition border border-agri-500"
              >
                <Calculator className="w-4 h-4" />
                {t('home.quickCalculator')}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border-2 border-agri-500/40 shadow-2xl bg-agri-800">
              <img
                src="/images/hero-paddy-field.jpg"
                alt="Healthy Indian paddy field"
                className="w-full h-64 sm:h-80 object-cover"
              />
              <div className="p-4 bg-agri-900/95 flex items-center justify-between text-xs text-agri-100">
                <span className="flex items-center gap-1.5 font-medium">
                  <Leaf className="w-4 h-4 text-agri-400" />
                  {t('brand.title')}
                </span>
                <Link to="/cost-comparison" className="text-agri-300 hover:text-white font-semibold underline">
                  {t('nav.costComparison')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights Grid */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-agri-900">{t('home.highlightsTitle')}</h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">{t('home.highlightsSubtitle')}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {highlights.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="card-agri p-5">
                <div className={`w-11 h-11 rounded-xl ${item.tone} flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="text-2xl font-extrabold text-slate-900">{item.value}</div>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{item.label}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Project Introduction + Field Visuals */}
      <section className="bg-white border-y border-agri-100 py-14">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <img
              src="/images/bio-decomposer-spray.jpg"
              alt="Farmer spraying bio-decomposer on paddy straw"
              className="rounded-2xl shadow-md h-56 sm:h-64 w-full object-cover border border-agri-100"
            />
            <img
              src="/images/healthy-organic-soil.jpg"
              alt="Rich moist organic soil with decomposed paddy straw"
              className="rounded-2xl shadow-md h-56 sm:h-64 w-full object-cover border border-agri-100 mt-6"
            />
          </div>

          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-agri-600">
              {t('brand.portalTag')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-agri-900">{t('home.introTitle')}</h2>
            <p className="text-slate-600 leading-relaxed">{t('home.introBody')}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <Link to="/problem" className="card-agri p-3.5 flex items-center gap-2.5 hover:bg-agri-50">
                <CheckCircle2 className="w-5 h-5 text-agri-600 shrink-0" />
                <span className="text-sm font-semibold text-slate-800">{t('nav.problem')}</span>
              </Link>
              <Link to="/how-it-works" className="card-agri p-3.5 flex items-center gap-2.5 hover:bg-agri-50">
                <CheckCircle2 className="w-5 h-5 text-agri-600 shrink-0" />
                <span className="text-sm font-semibold text-slate-800">{t('nav.howItWorks')}</span>
              </Link>
              <Link to="/benefits" className="card-agri p-3.5 flex items-center gap-2.5 hover:bg-agri-50">
                <CheckCircle2 className="w-5 h-5 text-agri-600 shrink-0" />
                <span className="text-sm font-semibold text-slate-800">{t('nav.benefits')}</span>
              </Link>
              <Link to="/cost-comparison" className="card-agri p-3.5 flex items-center gap-2.5 hover:bg-agri-50">
                <CheckCircle2 className="w-5 h-5 text-agri-600 shrink-0" />
                <span className="text-sm font-semibold text-slate-800">{t('nav.costComparison')}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Environmental Awareness Snapshot */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <h2 className="text-2xl sm:text-3xl font-bold text-agri-900 text-center mb-8">
          {t('home.awarenessTitle')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card-agri p-6 border-t-4 border-t-amber-500">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              {t('home.awarenessCards.problemTitle')}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              {t('home.awarenessCards.problemDesc')}
            </p>
            <Link to="/problem" className="text-sm font-semibold text-agri-700 hover:underline inline-flex items-center gap-1">
              {t('home.learnMore')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="card-agri p-6 border-t-4 border-t-agri-600">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              {t('home.awarenessCards.solutionTitle')}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              {t('home.awarenessCards.solutionDesc')}
            </p>
            <Link to="/decomposer-method" className="text-sm font-semibold text-agri-700 hover:underline inline-flex items-center gap-1">
              {t('home.learnMore')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="card-agri p-6 border-t-4 border-t-earth-500">
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              {t('home.awarenessCards.actionTitle')}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              {t('home.awarenessCards.actionDesc')}
            </p>
            <Link to="/register" className="text-sm font-semibold text-agri-700 hover:underline inline-flex items-center gap-1">
              {t('home.registerBtn')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-7xl mx-auto px-4 pb-14">
        <div className="rounded-2xl gov-header-stripe text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-lg">
          <div>
            <h2 className="text-2xl font-bold">{t('home.ctaTitle')}</h2>
            <p className="text-agri-100 text-sm sm:text-base mt-1.5 max-w-2xl">{t('home.ctaSubtitle')}</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/register" className="px-5 py-3 rounded-xl bg-white text-agri-900 font-bold hover:bg-agri-50 transition">
              {t('home.ctaRegister')}
            </Link>
            <Link to="/contact" className="px-5 py-3 rounded-xl border border-agri-300 text-white font-semibold hover:bg-agri-700 transition">
              {t('home.ctaContact')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
