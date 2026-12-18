import { useTranslation } from 'react-i18next';
import SavingsCalculatorWidget from '../components/SavingsCalculatorWidget';

const CalculatorPage = () => {
  const { t } = useTranslation();

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-6">
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-agri-900">{t('calculator.title')}</h1>
        <p className="text-slate-600 mt-2">{t('calculator.subtitle')}</p>
      </div>
      <SavingsCalculatorWidget />
    </div>
  );
};

export default CalculatorPage;
