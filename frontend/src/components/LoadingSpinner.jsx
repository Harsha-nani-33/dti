import { Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const LoadingSpinner = ({ message }) => {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center py-14 gap-3 text-agri-700">
      <Loader2 className="w-8 h-8 animate-spin" />
      <p className="text-sm font-medium">{message || t('common.loading')}</p>
    </div>
  );
};

export default LoadingSpinner;
