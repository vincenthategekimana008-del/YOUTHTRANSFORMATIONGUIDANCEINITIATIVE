import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, LayoutDashboard, Globe, Sun, Moon, Monitor, ChevronDown, Check, Clock3 } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { getBrandingSettings, resolveAssetUrl } from '../services/branding';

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
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('ytgi_theme') || 'system');
  const [now, setNow] = useState(() => new Date());
  const [branding, setBranding] = useState({});

  const langRef = useRef(null);
  const themeRef = useRef(null);
  const resourcesRef = useRef(null);

  const user = JSON.parse(localStorage.getItem('ytgi_user') || '{}');
  const isAdmin = user.roles?.some((r) =>
    ['SUPER_ADMIN', 'SYSTEM_ADMIN', 'ADMIN'].includes(r)
  );

  const resourcesItems = [
    { to: '/journey', label: t('nav.journey') || 'Transformation Journey' },
    { to: '/programs', label: t('nav.programs') || 'Programs' },
    { to: '/projects', label: t('nav.projects') || 'Projects' },
    { to: '/news', label: t('nav.news') || 'News' },
    { to: '/events', label: t('nav.events') || 'Events' },
    { to: '/resources', label: t('nav.resources') || 'Resources' },
  ];

  const resourcesActive = resourcesItems.some((item) => {
    const basePath = item.to.split('?')[0];
    return location.pathname === basePath || location.pathname.startsWith(basePath + '/');
  });

  // Main navigation is rendered as NAV.slice(0, 3), the Resources dropdown
  // link, and NAV.slice(4) — six top-level items with no duplicates.
  const NAV = [
    { to: '/', label: t('nav.home') },
    { to: '/about', label: t('nav.about') },
    { to: '/team', label: t('nav.team') || 'Team' },
    { to: '/resources', label: t('nav.resources') || 'Resources' },
    { to: '/partners', label: t('nav.partners') },
    { to: '/contact', label: t('nav.contact') },
  ];

  const dateLocale = { en: 'en-GB', rw: 'rw-RW', fr: 'fr-FR' }[i18n.language] || 'en-GB';
  const dateText = now.toLocaleDateString(dateLocale, {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  });
  const timeText = now.toLocaleTimeString(dateLocale, { hour: '2-digit', minute: '2-digit' });
  const shortDateText = now.toLocaleDateString(dateLocale, { day: 'numeric', month: 'short' });

  useEffect(() => {
    const handle = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
      if (themeRef.current && !themeRef.current.contains(e.target)) setThemeOpen(false);
      if (resourcesRef.current && !resourcesRef.current.contains(e.target)) setResourcesOpen(false);
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  useEffect(() => {
    localStorage.setItem('ytgi_theme', theme);
    const isDark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', isDark);
  }, [theme]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setResourcesOpen(false);
      setMobileResourcesOpen(false);
      setOpen(false);
    });
    return () => cancelAnimationFrame(frame);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      getBrandingSettings()
        .then((data) => active && setBranding(data || {}))
        .catch(() => {});
    };
    getBrandingSettings()
      .then((data) => active && setBranding(data || {}))
      .catch(() => {});
    window.addEventListener('ytgi-branding-updated', refresh);
    return () => {
      active = false;
      window.removeEventListener('ytgi-branding-updated', refresh);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setResourcesOpen(false);
        setMobileResourcesOpen(false);
        setLangOpen(false);
        setThemeOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const currentLang = LANGUAGES.find((l) => l.code === i18n.language) || LANGUAGES[0];
  const currentTheme = THEMES.find((t) => t.code === theme) || THEMES[2];
  const ThemeIcon = currentTheme.icon;
  const logoUrl = resolveAssetUrl(branding['branding.logo_url']);

  const changeLang = (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem('ytgi_language', code);
    setLangOpen(false);
  };

  return (
    <header className="bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-gray-200 dark:border-slate-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
        <Link to="/" className="group flex items-center gap-3 shrink-0">
          {logoUrl ? (
            <span className="relative inline-flex w-14 h-14 sm:w-16 sm:h-16 items-center justify-center rounded-2xl bg-white p-1.5 shadow-lg shadow-sky-900/10 ring-1 ring-sky-200/80 dark:ring-sky-800/60 transition-transform duration-300 group-hover:scale-105">
              <span className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-sky-400/30 to-indigo-500/25 blur-sm -z-10" />
              <img
                src={logoUrl}
                alt={branding['org.name'] || 'YTGI logo'}
                className="w-full h-full object-contain"
              />
            </span>
          ) : (
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-sky-500/25">
              Y
            </div>
          )}
          <div className="leading-tight hidden sm:block">
            <div className="font-extrabold text-base sm:text-lg tracking-tight text-gray-900 dark:text-white transition-colors group-hover:text-sky-600">
              YTGI
            </div>
            <div className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400">
              Youth Transformation
            </div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-2 xl:gap-4 flex-1 justify-center">
          {NAV.slice(0, 3).map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              className={({ isActive }) =>
                'text-[13px] xl:text-sm font-medium transition-colors whitespace-nowrap ' +
                (isActive
                  ? 'text-sky-500'
                  : 'text-gray-700 dark:text-gray-300 hover:text-sky-500')
              }
            >
              {n.label}
            </NavLink>
          ))}

          <div className="relative flex items-center" ref={resourcesRef}>
            <NavLink
              to="/resources"
              onClick={() => setResourcesOpen(false)}
              className={({ isActive }) =>
                'text-[13px] xl:text-sm font-medium transition-colors whitespace-nowrap ' +
                (isActive || resourcesActive
                  ? 'text-sky-500'
                  : 'text-gray-700 dark:text-gray-300 hover:text-sky-500')
              }
            >
              {t('nav.resources') || 'Resources'}
            </NavLink>
            <button
              onClick={() => { setResourcesOpen((v) => !v); setLangOpen(false); setThemeOpen(false); }}
              className="ml-1 p-0.5 rounded text-gray-700 dark:text-gray-300 hover:text-sky-500 transition-colors"
              aria-label="Toggle Resources menu"
              aria-haspopup="menu"
              aria-expanded={resourcesOpen}
              aria-controls="resources-menu"
            >
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${resourcesOpen ? 'rotate-180' : ''}`} />
            </button>
            {resourcesOpen && (
              <div id="resources-menu" role="menu" className="absolute left-1/2 -translate-x-1/2 mt-3 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 overflow-hidden z-50 p-1.5">
                {resourcesItems.map((item) => {
                  const basePath = item.to.split('?')[0];
                  const active = location.pathname === basePath || location.pathname.startsWith(basePath + '/');
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      onClick={() => setResourcesOpen(false)}
                      className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                        active
                          ? 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 font-semibold'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {NAV.slice(4).map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              className={({ isActive }) =>
                'text-[13px] xl:text-sm font-medium transition-colors whitespace-nowrap ' +
                (isActive
                  ? 'text-sky-500'
                  : 'text-gray-700 dark:text-gray-300 hover:text-sky-500')
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <time
            dateTime={now.toISOString()}
            title={dateText}
            className="md:hidden inline-flex items-center text-[10px] sm:text-[11px] font-bold text-sky-600 dark:text-sky-400 whitespace-nowrap"
          >
            {shortDateText} <span className="mx-1 text-sky-300 dark:text-sky-700">•</span> {timeText}
          </time>
          <time
            dateTime={now.toISOString()}
            title={dateText}
            className="hidden md:inline-flex items-center gap-1.5 text-[11px] xl:text-xs font-bold text-sky-600 dark:text-sky-400 whitespace-nowrap"
          >
            <Clock3 className="w-3.5 h-3.5" />
            {dateText} <span className="text-sky-300 dark:text-sky-700">•</span> {timeText}
          </time>

          <div className="relative" ref={langRef}>
            <button
              onClick={() => { setLangOpen(!langOpen); setThemeOpen(false); setResourcesOpen(false); }}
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

          <div className="relative" ref={themeRef}>
            <button
              onClick={() => { setThemeOpen(!themeOpen); setLangOpen(false); setResourcesOpen(false); }}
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

          <button
            onClick={() => setOpen(!open)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800"
            aria-label="Toggle menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 space-y-1">
          <div className="flex items-center gap-1.5 pb-2 text-xs font-bold text-sky-600 dark:text-sky-400">
            <Clock3 className="w-3.5 h-3.5" />
            <time dateTime={now.toISOString()}>
              {dateText} <span className="text-sky-300 dark:text-sky-700">•</span> {timeText}
            </time>
          </div>

          {NAV.slice(0, 3).map((n) => (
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

          <div className="border-t border-gray-100 dark:border-slate-800 pt-1">
            <div className="flex items-center justify-between">
              <NavLink
                to="/resources"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  'py-2 text-sm ' +
                  (isActive || resourcesActive
                    ? 'text-sky-500 font-semibold'
                    : 'text-gray-700 dark:text-gray-300')
                }
              >
                {t('nav.resources') || 'Resources'}
              </NavLink>
              <button
                onClick={() => setMobileResourcesOpen((v) => !v)}
                className="p-2 -mr-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800"
                aria-label="Toggle Resources menu"
                aria-expanded={mobileResourcesOpen}
                aria-controls="mobile-resources-menu"
              >
                <ChevronDown className={`w-4 h-4 transition-transform ${mobileResourcesOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>
            {mobileResourcesOpen && (
              <div id="mobile-resources-menu" className="pl-3 pb-1 space-y-1">
                {resourcesItems.map((item) => {
                  const basePath = item.to.split('?')[0];
                  const active = location.pathname === basePath || location.pathname.startsWith(basePath + '/');
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => { setOpen(false); setMobileResourcesOpen(false); }}
                      className={`block py-2 text-sm ${active ? 'text-sky-500 font-semibold' : 'text-gray-600 dark:text-gray-400'}`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {NAV.slice(4).map((n) => (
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

          <div className="pt-3 mt-2 border-t border-gray-200 dark:border-slate-700 space-y-2">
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
