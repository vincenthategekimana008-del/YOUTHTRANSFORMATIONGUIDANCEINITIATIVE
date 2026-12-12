import { useEffect, useState } from 'react';
import { MessageCircle, Send, Link as LinkIcon } from 'lucide-react';
import { getPublicSocialMedia } from '../services/api';

// Lucide no longer ships brand icons (Facebook, Instagram, etc.).
// We render a generic icon for social platforms, plus a fallback letter.
const ICON_MAP = {
  whatsapp: MessageCircle,
  telegram: Send,
};

export default function Footer() {
  const [links, setLinks] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    getPublicSocialMedia()
      .then(setLinks)
      .catch((err) => setError(err.message || 'Unable to load social links'));
  }, []);

  return (
    <footer className="bg-gray-50 dark:bg-slate-900 border-t border-gray-200 dark:border-slate-700 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white mb-3">Follow YTGP</h3>
            {error ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Social links unavailable right now.
              </p>
            ) : links.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Our social media pages are being set up. Check back soon.
              </p>
            ) : (
              <ul className="flex gap-3" role="list" aria-label="Social media">
                {links.map((link) => {
                  const Icon = ICON_MAP[link.icon_name] || LinkIcon;
                  return (
                    <li key={link.id}>
                      <a
                        href={link.profile_url}
                        target="_blank"
                        rel="noopener noreferrer external"
                        aria-label={'YTGP on ' + link.platform_name + ' (opens in new tab)'}
                        className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-sky-500 text-white hover:bg-sky-600 transition-colors"
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div>
            <h3 className="font-bold text-gray-900 dark:text-white mb-3">Contact</h3>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>youthtransformationg@gmail.com</li>
              <li>+250 788 898 351</li>
              <li>www.youthtransformationandguidanceinitiatives.com</li>
              <li>Nyanza District, Rwanda</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-gray-900 dark:text-white mb-3">About YTGP</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              A structured personal transformation and development journey for secondary-school students.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-slate-700 text-center text-xs text-gray-500 dark:text-gray-500">
          &copy; {new Date().getFullYear()} Youth Transformation and Guidance Program. All rights reserved.
        </div>
      </div>
    </footer>
  );
}