import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MessageCircle, Send, Link as LinkIcon } from 'lucide-react';
import { getPublicSocialMedia } from '../services/api';

const ICON_MAP = { whatsapp: MessageCircle, telegram: Send };

export default function Footer() {
  const { t } = useTranslation();
  const [links, setLinks] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    getPublicSocialMedia()
      .then(setLinks)
      .catch((err) => setError(err.message || 'error'));
  }, []);

  return (
    <footer className="bg-gray-50 dark:bg-slate-900 border-t border-gray-200 dark:border-slate-700 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-10 h-10 rounded-full bg-sky-500 flex items-center justify-center text-white font-bold">Y</div>
              <div>
                <div className="font-bold text-gray-900 dark:text-white">YTGP</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Youth Transformation</div>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{t('footer.tagline')}</p>
            <p className="text-xs italic text-sky-600 dark:text-sky-400">
              Transform the Mindset. Empower the Person. Change the Behaviour. Build the Future.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-gray-900 dark:text-white mb-3">{t('footer.quickLinks')}</h3>
            <ul className="space-y-1 text-sm">
              {['home', 'about', 'journey', 'programs', 'projects', 'news', 'partners', 'contact'].map((k) => (
                <li key={k}>
                  <Link to={k === 'home' ? '/' : '/' + k} className="text-gray-600 dark:text-gray-400 hover:text-sky-500">
                    {t('nav.' + k)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-gray-900 dark:text-white mb-3">{t('footer.usefulInfo')}</h3>
            <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
              <li>{t('footer.privacy')}</li>
              <li>{t('footer.terms')}</li>
              <li>{t('footer.safeguarding')}</li>
              <li>{t('footer.complaints')}</li>
              <li>{t('footer.faq')}</li>
              <li>{t('footer.accessibility')}</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-gray-900 dark:text-white mb-3">{t('footer.contact')}</h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li>youthtransformationg@gmail.com</li>
              <li>+250 788 898 351</li>
              <li>www.youthtransformationandguidanceinitiatives.com</li>
              <li className="flex items-center gap-2">
                <span aria-label="Rwanda" role="img">🇷🇼</span>
                <span>{t('footer.address')}</span>
              </li>
            </ul>
            <h3 className="font-bold text-gray-900 dark:text-white mt-4 mb-3">{t('footer.followUs')}</h3>
            {error ? (
              <p className="text-xs text-gray-500 dark:text-gray-500">{t('footer.socialError')}</p>
            ) : links.length === 0 ? (
              <p className="text-xs text-gray-500 dark:text-gray-500">{t('footer.socialEmpty')}</p>
            ) : (
              <ul className="flex flex-wrap gap-2" role="list" aria-label="Social media">
                {links.map((link) => {
                  const Icon = ICON_MAP[link.icon_name] || LinkIcon;
                  return (
                    <li key={link.id}>
                      <a href={link.profile_url} target="_blank" rel="noopener noreferrer external"
                        aria-label={link.platform_name + ' (opens in new tab)'}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-sky-500 text-white hover:bg-sky-600">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-200 dark:border-slate-700 text-center text-xs text-gray-500 dark:text-gray-500">
          © {new Date().getFullYear()} {t('footer.copyright')}
        </div>
      </div>
    </footer>
  );
}