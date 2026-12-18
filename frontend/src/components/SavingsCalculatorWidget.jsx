import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { RotateCcw, Calculator, Info } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const DEFAULT_VALUES = {
  acres: 1,
  treatmentCost: 5000,
  decomposerCost: 50
};

const SavingsCalculatorWidget = ({ initialAcres = 1 }) => {
  const { t } = useTranslation();
  const [acres, setAcres] = useState(initialAcres || DEFAULT_VALUES.acres);
  const [treatmentCost, setTreatmentCost] = useState(DEFAULT_VALUES.treatmentCost);
  const [decomposerCost, setDecomposerCost] = useState(DEFAULT_VALUES.decomposerCost);

  const results = useMemo(() => {
    const a = Math.max(0, Number(acres) || 0);
    const tc = Math.max(0, Number(treatmentCost) || 0);
    const dc = Math.max(0, Number(decomposerCost) || 0);

    const totalTreatmentCost = a * tc;
    const totalDecomposerCost = a * dc;
    const estimatedSavings = totalTreatmentCost - totalDecomposerCost;
    const savingsPercentage =
      totalTreatmentCost > 0 ? Number(((estimatedSavings / totalTreatmentCost) * 100).toFixed(2)) : 0;

    return {
      totalTreatmentCost,
      totalDecomposerCost,
      estimatedSavings,
      savingsPercentage
    };
  }, [acres, treatmentCost, decomposerCost]);

  const handleReset = () => {
    setAcres(initialAcres || DEFAULT_VALUES.acres);
    setTreatmentCost(DEFAULT_VALUES.treatmentCost);
    setDecomposerCost(DEFAULT_VALUES.decomposerCost);
  };

  const chartData = [
    { name: t('calculator.totalTreatment'), value: results.totalTreatmentCost },
    { name: t('calculator.totalDecomposer'), value: results.totalDecomposerCost },
    { name: t('calculator.estimatedSavings'), value: Math.max(0, results.estimatedSavings) }
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="text-sm text-amber-900">
          <span className="font-bold">{t('calculator.disclaimerBadge')}: </span>
          {t('calculator.disclaimerText')}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Inputs */}
        <div className="lg:col-span-5 card-agri p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {t('calculator.acresLabel')}
            </label>
            <input
              type="number"
              min="0.1"
              step="0.5"
              value={acres}
              onChange={(e) => setAcres(e.target.value)}
              className="input-agri"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {t('calculator.treatmentCostLabel')}
            </label>
            <input
              type="number"
              min="0"
              step="50"
              value={treatmentCost}
              onChange={(e) => setTreatmentCost(e.target.value)}
              className="input-agri"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {t('calculator.decomposerCostLabel')}
            </label>
            <input
              type="number"
              min="0"
              step="10"
              value={decomposerCost}
              onChange={(e) => setDecomposerCost(e.target.value)}
              className="input-agri"
            />
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <button type="button" onClick={handleReset} className="btn-secondary w-full">
              <RotateCcw className="w-4 h-4" />
              {t('calculator.resetBtn')}
            </button>
          </div>
        </div>

        {/* Outputs + Chart */}
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="card-agri p-4 border-l-4 border-l-red-500">
              <p className="text-xs font-semibold text-slate-500">{t('calculator.totalTreatment')}</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">
                ₹{results.totalTreatmentCost.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="card-agri p-4 border-l-4 border-l-agri-600">
              <p className="text-xs font-semibold text-slate-500">{t('calculator.totalDecomposer')}</p>
              <p className="text-2xl font-extrabold text-agri-800 mt-1">
                ₹{results.totalDecomposerCost.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="card-agri p-4 border-l-4 border-l-emerald-600 bg-emerald-50/40">
              <p className="text-xs font-semibold text-emerald-800">{t('calculator.estimatedSavings')}</p>
              <p className="text-2xl font-extrabold text-emerald-900 mt-1">
                ₹{results.estimatedSavings.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="card-agri p-4 border-l-4 border-l-earth-500">
              <p className="text-xs font-semibold text-slate-500">{t('calculator.savingsPercent')}</p>
              <p className="text-2xl font-extrabold text-earth-700 mt-1">{results.savingsPercentage}%</p>
            </div>
          </div>

          <div className="card-agri p-5">
            <div className="flex items-center gap-2 mb-3">
              <Calculator className="w-4 h-4 text-agri-700" />
              <h3 className="text-sm font-bold text-slate-800">{t('calculator.chartTitle')}</h3>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
                  <Bar dataKey="value" fill="#2f6c2e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SavingsCalculatorWidget;
