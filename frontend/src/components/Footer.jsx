import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Sprout } from 'lucide-react';

const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="bg-agri-900 text-agri-100 mt-auto border-t-4 border-agri-600">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-9 h-9 rounded-lg bg-agri-600 text-white flex items-center justify-center">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">{t('brand.title')}</h3>
              <p className="text-xs text-agri-300">{t('brand.portalTag')}</p>
            </div>
          </div>
          <p className="text-sm text-agri-200 leading-relaxed max-w-md">{t('brand.footerDesc')}</p>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">
            {t('nav.more')}
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/about" className="hover:text-white transition">
                {t('nav.about')}
              </Link>
            </li>
            <li>
              <Link to="/problem" className="hover:text-white transition">
                {t('nav.problem')}
              </Link>
            </li>
            <li>
              <Link to="/decomposer-method" className="hover:text-white transition">
                {t('nav.decomposer')}
              </Link>
            </li>
            <li>
              <Link to="/how-it-works" className="hover:text-white transition">
                {t('nav.howItWorks')}
              </Link>
            </li>
            <li>
              <Link to="/benefits" className="hover:text-white transition">
                {t('nav.benefits')}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">
            {t('nav.dashboard')}
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/calculator" className="hover:text-white transition">
                {t('nav.calculator')}
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-white transition">
                {t('nav.register')}
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-white transition">
                {t('nav.farmerLogin')}
              </Link>
            </li>
            <li>
              <Link to="/admin/login" className="hover:text-white transition">
                {t('nav.adminLogin')}
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-white transition">
                {t('nav.contact')}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="bg-agri-950/50 border-t border-agri-800 py-4 px-4 text-center text-xs text-agri-300">
        © {new Date().getFullYear()} {t('brand.title')} • {t('brand.portalTag')}
      </div>
    </footer>
  );
};

export default Footer;
