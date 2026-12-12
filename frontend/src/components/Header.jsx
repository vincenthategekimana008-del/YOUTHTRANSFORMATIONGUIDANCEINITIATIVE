import { Link, NavLink } from 'react-router-dom';
import { Menu, X, LayoutDashboard, Globe, Sun, Moon, Monitor, ChevronDown, Check } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

const LANGUAGES = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'rw', short: 'RW', label: 'Kinyarwanda' },
  { code: 'fr', short: 'FR', label: 'Français' },
];

const THEMES = [
  { code: 'light', label: 'Light', icon: Sun },
  { code: 'dark', label: 'Dark', icon: Moon },
  { code: 'system', label: 'System', icon: Monitor },
];

export default function Header() {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('ytgp_theme') || 'system');

  const langRef = useRef(null);
  const themeRef = useRef(null);

  const user = JSON.parse(localStorage.getItem('ytgp_user') || '{}');
  const isAdmin = user.roles?.some((r) =>
    ['SUPER_ADMIN', 'SYSTEM_ADMIN', 'ADMIN'].includes(r)
  );

  const NAV = [
    { to: '/', label: t('nav.home') },
    { to: '/about', label: t('nav.about') },
    { to: '/journey', label: t('nav.journey') },
    { to: '/programs', label: t('nav.programs') },
    { to: '/projects', label: t('nav.projects') },
    { to: '/news', label: t('nav.news') },
    { to: '/partners', label: t('nav.partners') },
    { to: '/contact', label: t('nav.contact') },
  ];

  // Close dropdowns on outside click
  useEffect(() => {
    const handle = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
      if (themeRef.current && !themeRef.current.contains(e.target)) setThemeOpen(false);
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  // Apply theme whenever it changes
  useEffect(() => {
    localStorage.setItem('ytgp_theme', theme);
    const isDark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', isDark);
  }, [theme]);

  const currentLang = LANGUAGES.find((l) => l.code === i18n.language) || LANGUAGES[0];
  const currentTheme = THEMES.find((t) => t.code === theme) || THEMES[2];
  const ThemeIcon = currentTheme.icon;

  const changeLang = (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem('ytgp_language', code);
    setLangOpen(false);
  };

  return (
    <header className="bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-gray-200 dark:border-slate-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-10 h-10 rounded-full bg-sky-500 flex items-center justify-center text-white font-bold">
            Y
          </div>
          <div className="leading-tight hidden sm:block">
            <div className="font-bold text-sm text-gray-900 dark:text-white">YTGP</div>
            <div className="text-xs text-gray-600 dark:text-gray-400">
              Youth Transformation
            </div>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-5 flex-1 justify-center">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              className={({ isActive }) =>
                'text-sm font-medium transition-colors ' +
                (isActive
                  ? 'text-sky-500'
                  : 'text-gray-700 dark:text-gray-300 hover:text-sky-500')
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Language selector */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => { setLangOpen(!langOpen); setThemeOpen(false); }}
              className="flex items-center gap-1 px-2 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors"
              aria-label="Change language"
              aria-expanded={langOpen}
            >
              <Globe className="w-4 h-4" />
              <span className="hidden sm:inline">{currentLang.short}</span>
              <ChevronDown className="w-3 h-3 hidden sm:inline opacity-60" />
            </button>

            {langOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 overflow-hidden z-50">
                <div className="px-3 py-2 border-b border-gray-100 dark:border-slate-700">
                  <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    Language
                  </div>
                </div>
                <div className="p-1">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => changeLang(lang.code)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                        lang.code === i18n.language
                          ? 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 font-semibold'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="text-xs font-bold w-6">{lang.short}</span>
                        {lang.label}
                      </span>
                      {lang.code === i18n.language && <Check className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Theme selector */}
          <div className="relative" ref={themeRef}>
            <button
              onClick={() => { setThemeOpen(!themeOpen); setLangOpen(false); }}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-300 transition-colors"
              aria-label="Change theme"
              aria-expanded={themeOpen}
            >
              <ThemeIcon className="w-5 h-5" />
            </button>

            {themeOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 overflow-hidden z-50">
                <div className="px-3 py-2 border-b border-gray-100 dark:border-slate-700">
                  <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    Theme
                  </div>
                </div>
                <div className="p-1">
                  {THEMES.map((tItem) => {
                    const Icon = tItem.icon;
                    return (
                      <button
                        key={tItem.code}
                        onClick={() => { setTheme(tItem.code); setThemeOpen(false); }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                          theme === tItem.code
                            ? 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 font-semibold'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          {tItem.label}
                        </span>
                        {theme === tItem.code && <Check className="w-4 h-4" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Dashboard / Get in Touch */}
          {isAdmin ? (
            <Link
              to="/admin"
              className="hidden md:inline-flex items-center gap-2 bg-sky-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-sky-600 transition"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>
          ) : (
            <Link
              to="/login"
              className="hidden md:inline-flex items-center gap-2 bg-sky-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-sky-600 transition"
            >
              Get in Touch
            </Link>
          )}

          {/* Mobile menu button */}
          <button
            onClick={() => setOpen(!open)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800"
            aria-label="Toggle menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden border-t border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 space-y-1">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                'block py-2 text-sm ' +
                (isActive
                  ? 'text-sky-500 font-semibold'
                  : 'text-gray-700 dark:text-gray-300')
              }
            >
              {n.label}
            </NavLink>
          ))}

          {/* Mobile controls */}
          <div className="pt-3 mt-2 border-t border-gray-200 dark:border-slate-700 space-y-2">
            {/* Language row */}
            <div>
              <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1.5 px-1">
                Language
              </div>
              <div className="flex gap-1.5">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => changeLang(lang.code)}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      lang.code === i18n.language
                        ? 'bg-sky-500 text-white'
                        : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {lang.short}
                  </button>
                ))}
              </div>
            </div>

            {/* Theme row */}
            <div>
              <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-1.5 px-1">
                Theme
              </div>
              <div className="flex gap-1.5">
                {THEMES.map((tItem) => {
                  const Icon = tItem.icon;
                  return (
                    <button
                      key={tItem.code}
                      onClick={() => setTheme(tItem.code)}
                      className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        theme === tItem.code
                          ? 'bg-sky-500 text-white'
                          : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tItem.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CTA */}
            {isAdmin ? (
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="block w-full text-center bg-sky-500 text-white py-2 rounded-lg text-sm font-semibold hover:bg-sky-600 transition mt-3"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="block w-full text-center bg-sky-500 text-white py-2 rounded-lg text-sm font-semibold hover:bg-sky-600 transition mt-3"
              >
                Get in Touch
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}