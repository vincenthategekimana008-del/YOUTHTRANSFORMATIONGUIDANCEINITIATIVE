import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from '../locales/en/common.json';
import rw from '../locales/rw/common.json';
import fr from '../locales/fr/common.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    supportedLngs: ['en', 'rw', 'fr'],
    ns: ['common'],
    defaultNS: 'common',
    resources: {
      en: { common: en },
      rw: { common: rw },
      fr: { common: fr },
    },
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'ytgp_language',
      caches: ['localStorage'],
    },
  });

export default i18n;