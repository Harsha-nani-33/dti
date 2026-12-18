import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line
} from 'recharts';
import { Calculator, Info } from 'lucide-react';

const CostComparisonPage = () => {
  const { t } = useTranslation();

  const perAcreData = [
    {
      name: t('cost.burningLabel'),
      cost: 5000
    },
    {
      name: t('cost.decomposerLabel'),
      cost: 50
    }
  ];

  const multiAcreData = [1, 2, 3, 5, 8, 10].map((acres) => ({
    acres: `${acres} ${t('common.acres')}`,
    burning: acres * 5000,
    decomposer: acres * 50
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-agri-900">{t('cost.title')}</h1>
        <p className="text-slate-600 mt-2">{t('cost.subtitle')}</p>
      </div>

      {/* Key Figures */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-agri p-6 border-l-4 border-l-red-500">
          <p className="text-sm font-semibold text-red-700">{t('cost.burningLabel')}</p>
          <div className="text-3xl font-extrabold text-slate-900 mt-1">{t('cost.burningCost')}</div>
          <p className="text-sm text-slate-600 mt-2">{t('cost.burningNote')}</p>
        </div>
        <div className="card-agri p-6 border-l-4 border-l-agri-600 bg-agri-50/40">
          <p className="text-sm font-semibold text-agri-700">{t('cost.decomposerLabel')}</p>
          <div className="text-3xl font-extrabold text-agri-900 mt-1">{t('cost.decomposerCost')}</div>
          <p className="text-sm text-slate-600 mt-2">{t('cost.decomposerNote')}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-agri p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">{t('cost.chartTitle')}</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={perAcreData} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val) => `₹${Number(val).toLocaleString('en-IN')}`} />
                <Bar dataKey="cost" fill="#2f6c2e" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-agri p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">{t('cost.multiAcreChartTitle')}</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={multiAcreData} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="acres" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val) => `₹${Number(val).toLocaleString('en-IN')}`} />
                <Legend />
                <Line type="monotone" dataKey="burning" name={t('cost.burningLabel')} stroke="#dc2626" strokeWidth={2.5} />
                <Line type="monotone" dataKey="decomposer" name={t('cost.decomposerLabel')} stroke="#2f6c2e" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Disclaimer & CTA */}
      <div className="card-agri p-5 bg-amber-50 border-amber-200 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <p className="text-sm text-amber-900">{t('cost.disclaimer')}</p>
      </div>

      <div className="text-center">
        <Link to="/calculator" className="btn-primary">
          <Calculator className="w-4 h-4" />
          {t('cost.openCalculator')}
        </Link>
      </div>
    </div>
  );
};

export default CostComparisonPage;
