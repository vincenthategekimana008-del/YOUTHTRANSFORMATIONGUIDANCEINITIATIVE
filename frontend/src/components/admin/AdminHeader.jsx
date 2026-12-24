import { getApiBase } from '../../services/apiConfig.js';
import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const PAGES = [
  { label: 'Dashboard', path: '/admin', icon: 'layout-dashboard', category: 'Pages' },
  { label: 'Schools', path: '/admin/schools', icon: 'school', category: 'Pages' },
  { label: 'Students', path: '/admin/students', icon: 'graduation-cap', category: 'Pages' },
  { label: 'Groups', path: '/admin/groups', icon: 'users-round', category: 'Pages' },
  { label: 'Mentors', path: '/admin/mentors', icon: 'user-check', category: 'Pages' },
  { label: 'Messages', path: '/admin/messages', icon: 'mail', category: 'Pages' },
  { label: 'Newsletter', path: '/admin/newsletter', icon: 'at-sign', category: 'Pages' },
  { label: 'Social Media', path: '/admin/social-media', icon: 'share-2', category: 'Pages' },
  { label: 'Resources', path: '/admin/resources', icon: 'book-open', category: 'Pages' },
  { label: 'Co-Founders', path: '/admin/co-founders', icon: 'users-round', category: 'Pages', superAdminOnly: true },
  { label: 'Users', path: '/admin/users', icon: 'users', category: 'Pages' },
  { label: 'Profile', path: '/admin/profile', icon: 'circle-user-round', category: 'Pages' },
  { label: 'Settings', path: '/admin/settings', icon: 'settings', category: 'Pages' },
];

const CREATE_ACTIONS = [
  { label: 'New School', path: '/admin/schools', icon: 'school', hint: 'Register a new school' },
  { label: 'New Student', path: '/admin/students', icon: 'graduation-cap', hint: 'Enroll a student' },
  { label: 'New User', path: '/admin/users', icon: 'user-plus', hint: 'Invite a team member' },
  { label: 'View Messages', path: '/admin/messages', icon: 'mail', hint: 'Open inbox' },
];

const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'rw', label: 'Kinyarwanda', short: 'RW' },
  { code: 'fr', label: 'Français', short: 'FR' },
];

const THEMES = [
  { code: 'light', label: 'Light', icon: 'sun' },
  { code: 'dark', label: 'Dark', icon: 'moon' },
  { code: 'system', label: 'System', icon: 'monitor' },
];

const SHORTCUTS = [
  { keys: ['⌘', 'K'], desc: 'Open command palette' },
  { keys: ['?'], desc: 'Show keyboard shortcuts' },
  { keys: ['ESC'], desc: 'Close any dropdown' },
  { keys: ['↑', '↓'], desc: 'Navigate palette results' },
  { keys: ['↵'], desc: 'Select palette result' },
  { keys: ['G', 'D'], desc: 'Go to Dashboard' },
  { keys: ['G', 'S'], desc: 'Go to Students' },
  { keys: ['G', 'C'], desc: 'Go to Schools' },
  { keys: ['G', 'M'], desc: 'Go to Messages' },
  { keys: ['G', 'U'], desc: 'Go to Users' },
];

function timeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
}

export default function AdminHeader({ currentPage }) {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const user = JSON.parse(localStorage.getItem('ytgi_user') || '{}');
  const visiblePages = PAGES.filter(
    (p) => !p.superAdminOnly || user.roles?.includes('SUPER_ADMIN')
  );

  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);

  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState({ pages: [], students: [], schools: [], messages: [] });
  const [searchLoading, setSearchLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [filter, setFilter] = useState('all');

  const [notifications, setNotifications] = useState([]);
  const [notifTab, setNotifTab] = useState('all');
  const [lastActive, setLastActive] = useState(Date.now());

  const [theme, setTheme] = useState(() => localStorage.getItem('ytgi_theme') || 'system');
  const [backendOnline, setBackendOnline] = useState(true);

  const [recent, setRecent] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ytgi_recent') || '[]');
    } catch {
      return [];
    }
  });
  const [activity, setActivity] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ytgi_activity') || '[]');
    } catch {
      return [];
    }
  });

  const profileRef = useRef(null);
  const notifRef = useRef(null);
  const createRef = useRef(null);
  const langRef = useRef(null);
  const themeRef = useRef(null);
  const searchInputRef = useRef(null);
  const pendingG = useRef(false);

  const token = localStorage.getItem('ytgi_access_token');
  const base = getApiBase();

  // Language label from i18n — the current one
  const currentLang = LANGUAGES.find((l) => l.code === i18n.language) || LANGUAGES[0];

  // Outside click
  useEffect(() => {
    const handle = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (createRef.current && !createRef.current.contains(e.target)) setCreateOpen(false);
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
      if (themeRef.current && !themeRef.current.contains(e.target)) setThemeOpen(false);
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      const target = e.target;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';
      if (isInput && !((e.metaKey || e.ctrlKey) && e.key === 'k')) return;

      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setPaletteOpen(true);
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
        return;
      }

      if (e.key === 'Escape') {
        setPaletteOpen(false);
        setProfileOpen(false);
        setNotifOpen(false);
        setCreateOpen(false);
        setLangOpen(false);
        setThemeOpen(false);
        setShortcutsOpen(false);
        setActivityOpen(false);
        pendingG.current = false;
        return;
      }

      if (e.key.toLowerCase() === 'g') {
        pendingG.current = true;
        setTimeout(() => { pendingG.current = false; }, 1000);
        return;
      }

      if (pendingG.current) {
        const map = { d: '/admin', s: '/admin/students', c: '/admin/schools', m: '/admin/messages', u: '/admin/users' };
        const path = map[e.key.toLowerCase()];
        if (path) {
          e.preventDefault();
          navigate(path);
          pendingG.current = false;
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [navigate]);

  // Arrow navigation in palette
  useEffect(() => {
    if (!paletteOpen) return;
    const onKey = (e) => {
      const all = getAllResults();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, all.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && all[selectedIndex]) {
        e.preventDefault();
        if (all[selectedIndex].action) {
          all[selectedIndex].action();
        } else {
          goTo(all[selectedIndex]);
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [paletteOpen, search, searchResults, selectedIndex, filter]);

  useEffect(() => {
    if (paletteOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
      setSelectedIndex(0);
    } else {
      setSearch('');
      setFilter('all');
    }
  }, [paletteOpen]);

  // Apply theme
  useEffect(() => {
    localStorage.setItem('ytgi_theme', theme);
    const isDark =
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', isDark);
  }, [theme]);

  // Health check + notifications
  useEffect(() => {
    if (!token) return;
    const check = () => {
      fetch(`${base}/health`)
        .then((r) => setBackendOnline(r.ok))
        .catch(() => setBackendOnline(false));
    };
    check();
    const interval = setInterval(check, 30000);

    fetch(`${base}/admin/messages`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const msgs = data.slice(0, 10).map((m) => ({
            id: m.id,
            title: m.subject || 'New message',
            subtitle: `From ${m.full_name}`,
            time: m.created_at,
            status: m.status,
            link: '/admin/messages',
          }));
          setNotifications(msgs);
        }
      })
      .catch(() => {});

    return () => clearInterval(interval);
  }, []);

  // Debounced search
  useEffect(() => {
    if (!search || search.length < 2) {
      setSearchResults({ pages: [], students: [], schools: [], messages: [] });
      return;
    }
    const timer = setTimeout(async () => {
      setSearchLoading(true);
      const q = search.toLowerCase();
      const pages = visiblePages.filter((p) => p.label.toLowerCase().includes(q));

      let students = [];
      let schools = [];
      let messages = [];

      if (token && backendOnline) {
        try {
          const [sRes, scRes, mRes] = await Promise.all([
            fetch(`${base}/admin/students?search=${encodeURIComponent(search)}`, { headers: { Authorization: `Bearer ${token}` } }),
            fetch(`${base}/admin/schools`, { headers: { Authorization: `Bearer ${token}` } }),
            fetch(`${base}/admin/messages`, { headers: { Authorization: `Bearer ${token}` } }),
          ]);
          const sData = await sRes.json();
          const scData = await scRes.json();
          const mData = await mRes.json();

          if (Array.isArray(sData)) {
            students = sData.slice(0, 5).map((st) => ({
              label: `${st.first_name} ${st.last_name}`,
              subtitle: `${st.student_code} · ${st.schools?.name || 'No school'}`,
              path: `/admin/students/${st.id}`,
              icon: 'graduation-cap',
              category: 'Students',
            }));
          }
          if (Array.isArray(scData)) {
            schools = scData
              .filter((sc) => sc.name.toLowerCase().includes(q) || sc.code.toLowerCase().includes(q))
              .slice(0, 5)
              .map((sc) => ({
                label: sc.name.replace('TEST_', ''),
                subtitle: `${sc.code} · ${sc.district}`,
                path: '/admin/schools',
                icon: 'school',
                category: 'Schools',
              }));
          }
          if (Array.isArray(mData)) {
            messages = mData
              .filter((m) => (m.subject || '').toLowerCase().includes(q) || (m.full_name || '').toLowerCase().includes(q))
              .slice(0, 5)
              .map((m) => ({
                label: m.subject || '(no subject)',
                subtitle: `From ${m.full_name}`,
                path: '/admin/messages',
                icon: 'mail',
                category: 'Messages',
              }));
          }
        } catch {
          /* offline fallback */
        }
      }

      setSearchResults({ pages, students, schools, messages });
      setSearchLoading(false);
      setSelectedIndex(0);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, token, backendOnline]);

  const logActivity = (item) => {
    const entry = { label: item.label, path: item.path, icon: item.icon || 'file', time: Date.now() };
    const updated = [entry, ...activity].slice(0, 15);
    setActivity(updated);
    localStorage.setItem('ytgi_activity', JSON.stringify(updated));
  };

  const getAllResults = () => {
    const actionItems = [
      { label: 'Logout', icon: 'log-out', category: 'Actions', action: () => { localStorage.clear(); navigate('/login'); } },
      { label: `Switch theme (currently ${theme})`, icon: 'palette', category: 'Actions', action: () => { setTheme(theme === 'dark' ? 'light' : 'dark'); setPaletteOpen(false); } },
      { label: 'Open Settings', path: '/admin/settings', icon: 'settings', category: 'Actions' },
      { label: 'Keyboard shortcuts', icon: 'keyboard', category: 'Actions', action: () => { setShortcutsOpen(true); setPaletteOpen(false); } },
    ];

    if (!search) {
      const baseItems = recent.length > 0 ? recent : visiblePages.slice(0, 6).map((p) => ({ ...p, category: 'Pages' }));
      return [...baseItems, ...actionItems];
    }

    const combined = [
      ...(searchResults.pages || []),
      ...(searchResults.students || []),
      ...(searchResults.schools || []),
      ...(searchResults.messages || []),
      ...actionItems.filter((a) => a.label.toLowerCase().includes(search.toLowerCase())),
    ];

    if (filter === 'all') return combined;
    return combined.filter((r) => r.category?.toLowerCase() === filter.toLowerCase());
  };

  const goTo = (item) => {
    if (item.action) {
      item.action();
      return;
    }
    logActivity(item);
    const updated = [
      { label: item.label, path: item.path, icon: item.icon || 'file' },
      ...recent.filter((r) => r.path !== item.path),
    ].slice(0, 8);
    setRecent(updated);
    localStorage.setItem('ytgi_recent', JSON.stringify(updated));

    navigate(item.path);
    setPaletteOpen(false);
    setCreateOpen(false);
  };

  const logout = () => {
    localStorage.removeItem('ytgi_access_token');
    localStorage.removeItem('ytgi_user');
    navigate('/login');
  };

  const changeLanguage = (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem('ytgi_language', code);
    setLangOpen(false);
  };

  const allResults = getAllResults();
  const unreadCount = notifications.filter((n) => n.status === 'NEW').length;
  const filteredNotifs = notifTab === 'unread' ? notifications.filter((n) => n.status === 'NEW') : notifications;
  const initial = (user.fullName || user.email || 'A')[0].toUpperCase();

  const profileFields = ['fullName', 'email', 'phone'];
  const filledFields = profileFields.filter((f) => user[f]).length;
  const completionPct = Math.round((filledFields / profileFields.length) * 100);

  const renderResult = (item, idx) => {
    const isSelected = idx === selectedIndex;
    return (
      <button
        key={`${item.category || 'result'}-${item.path || item.label}-${idx}`}
        onClick={() => goTo(item)}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-colors ${
          isSelected
            ? 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300'
            : 'hover:bg-slate-50 dark:hover:bg-slate-700/30'
        }`}
      >
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? 'bg-sky-100 dark:bg-sky-900/50' : 'bg-slate-100 dark:bg-slate-700'}`}>
          <i className={`icon-${item.icon || 'file'} !text-[16px]`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-slate-900 dark:text-white truncate">{item.label}</div>
          {item.subtitle && (
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{item.subtitle}</div>
          )}
        </div>
        <span className="text-[10px] uppercase tracking-wide text-slate-400 hidden sm:inline">{item.category}</span>
        {isSelected && <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 text-slate-400">↵</kbd>}
      </button>
    );
  };

  return (
    <>
      {!backendOnline && (
        <div className="bg-rose-500 text-white text-xs px-4 py-1.5 flex items-center gap-2 justify-center">
          <i className="icon-wifi-off !text-[14px]" />
          Backend unreachable — some features may not work. Retrying every 30s.
        </div>
      )}

      <header className="h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800 px-3 lg:px-6 flex items-center justify-between gap-2 sticky top-0 z-30">
        <div className="flex items-center gap-2 min-w-0">
          {/* Mobile menu toggle */}
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('toggle-mobile-sidebar'))}
            className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Open menu"
          >
            <i className="icon-menu !text-[20px]" />
          </button>

          {/* ✅ NEW: Back to Home icon */}
          <Link
            to="/"
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-sky-600 transition-colors"
            title={t('nav.home') || 'Back to Home'}
            aria-label={t('nav.home') || 'Back to Home'}
          >
            <i className="icon-home !text-[20px]" />
          </Link>

          {/* Breadcrumb */}
          <div className="hidden md:flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
            <Link to="/admin" className="hover:text-sky-600">Admin</Link>
            <i className="icon-chevron-right !text-[14px]" />
            <span className="font-semibold text-slate-900 dark:text-white">
              {currentPage?.label || 'Dashboard'}
            </span>
          </div>
          <div className="md:hidden font-bold text-slate-900 dark:text-white truncate text-sm">
            {currentPage?.label || 'Dashboard'}
          </div>
        </div>

        <div className="flex items-center gap-1">
          {/* Search trigger */}
          <button
            onClick={() => setPaletteOpen(true)}
            className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm text-slate-500 dark:text-slate-400 w-64 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 transition-colors"
          >
            <i className="icon-search !text-[16px]" />
            <span className="flex-1 text-left">Search...</span>
            <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500">⌘K</kbd>
          </button>

          <button onClick={() => setPaletteOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Search">
            <i className="icon-search !text-[20px]" />
          </button>

          {/* Create */}
          <div className="relative hidden md:block" ref={createRef}>
            <button
              onClick={() => setCreateOpen(!createOpen)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg shadow-sky-500/20 transition-all"
            >
              <i className="icon-plus !text-[16px]" />
              <span className="hidden lg:inline">Create</span>
              <i className="icon-chevron-down !text-[12px] hidden lg:inline" />
            </button>
            {createOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Quick Create</div>
                </div>
                <div className="p-1">
                  {CREATE_ACTIONS.map((action) => (
                    <button key={action.label} onClick={() => goTo(action)} className="w-full flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-sky-50 dark:hover:bg-sky-900/20 transition-colors text-left">
                      <div className="w-8 h-8 rounded-lg bg-sky-100 dark:bg-sky-900/30 text-sky-600 flex items-center justify-center shrink-0">
                        <i className={`icon-${action.icon} !text-[16px]`} />
                      </div>
                      <div>
                        <div className="font-medium text-sm text-slate-900 dark:text-white">{action.label}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{action.hint}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Activity */}
          <button onClick={() => setActivityOpen(!activityOpen)} className="hidden md:inline-flex p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400" aria-label="Recent activity">
            <i className="icon-history !text-[20px]" />
          </button>

          {/* Language */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1 px-2 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
              aria-label={t('language.label') || 'Language'}
              aria-expanded={langOpen}
            >
              <i className="icon-languages !text-[20px]" />
              <span className="hidden sm:inline text-xs font-semibold">{currentLang.short}</span>
            </button>
            {langOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                    {t('language.label') || 'Language'}
                  </div>
                </div>
                <div className="p-1">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => changeLanguage(l.code)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                        i18n.language === l.code
                          ? 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 font-semibold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="text-xs font-bold w-6">{l.short}</span>
                        {l.label}
                      </span>
                      {i18n.language === l.code && <i className="icon-check !text-[14px]" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Theme */}
          <div className="relative" ref={themeRef}>
            <button
              onClick={() => setThemeOpen(!themeOpen)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
              aria-label="Theme"
            >
              <i className={`icon-${theme === 'light' ? 'sun' : theme === 'dark' ? 'moon' : 'monitor'} !text-[20px]`} />
            </button>
            {themeOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Theme</div>
                </div>
                <div className="p-1">
                  {THEMES.map((tItem) => (
                    <button
                      key={tItem.code}
                      onClick={() => { setTheme(tItem.code); setThemeOpen(false); }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                        theme === tItem.code
                          ? 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 font-semibold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <i className={`icon-${tItem.icon} !text-[16px]`} />
                        {tItem.label}
                      </span>
                      {theme === tItem.code && <i className="icon-check !text-[14px]" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => { setNotifOpen(!notifOpen); setLastActive(Date.now()); }}
              className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Notifications"
            >
              <i className="icon-bell !text-[20px] text-slate-600 dark:text-slate-400" />
              {unreadCount > 0 && (
                <>
                  <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
                  <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping" />
                </>
              )}
            </button>
            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50">
                <div className="flex border-b border-slate-100 dark:border-slate-700">
                  {['all', 'unread'].map((tab) => (
                    <button key={tab} onClick={() => setNotifTab(tab)} className={`flex-1 px-4 py-2.5 text-sm font-medium ${notifTab === tab ? 'text-sky-600 border-b-2 border-sky-500' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'}`}>
                      {tab === 'all' ? 'All' : `Unread (${unreadCount})`}
                    </button>
                  ))}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {filteredNotifs.length === 0 ? (
                    <div className="px-4 py-10 text-center text-sm text-slate-500">
                      <i className="icon-bell-off !text-[28px] mb-2 opacity-40 block mx-auto" />
                      {notifTab === 'unread' ? 'No unread notifications' : 'No notifications'}
                    </div>
                  ) : (
                    filteredNotifs.map((n) => (
                      <Link key={n.id} to={n.link} onClick={() => setNotifOpen(false)} className="block px-4 py-3 border-b border-slate-100 dark:border-slate-700 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-700/30">
                        <div className="flex items-start gap-2">
                          {n.status === 'NEW' && <span className="w-2 h-2 rounded-full bg-sky-500 mt-1.5 shrink-0" />}
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-slate-900 dark:text-white truncate">{n.title}</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{n.subtitle}</div>
                            <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">{timeAgo(n.time)}</div>
                          </div>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
                <Link to="/admin/messages" onClick={() => setNotifOpen(false)} className="block px-4 py-2.5 text-center text-sm font-medium text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-900/20 border-t border-slate-100 dark:border-slate-700">
                  View all messages →
                </Link>
              </div>
            )}
          </div>

          {/* Profile */}
          <div className="relative" ref={profileRef}>
            <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-1.5 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Profile menu">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 via-sky-500 to-indigo-600 text-white flex items-center justify-center text-sm font-bold shadow-md shadow-sky-500/30">{initial}</div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
              </div>
              <div className="hidden md:block text-left">
                <div className="text-xs font-semibold text-slate-900 dark:text-white truncate max-w-[100px] leading-tight">{user.fullName || 'Admin'}</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[100px]">{user.roles?.[0] || 'SUPER_ADMIN'}</div>
              </div>
              <i className="icon-chevron-down !text-[12px] text-slate-400 hidden md:block" />
            </button>
            {profileOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 bg-gradient-to-r from-sky-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user.fullName || 'Admin'}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</div>
                  <div className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Online · Last active {Math.round((Date.now() - lastActive) / 60000)} min ago
                  </div>
                  {completionPct < 100 && (
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 mb-1">
                        <span>Profile completion</span>
                        <span>{completionPct}%</span>
                      </div>
                      <div className="h-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-sky-500 to-indigo-600" style={{ width: `${completionPct}%` }} />
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-1">
                  <Link to="/admin/profile" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
                    <i className="icon-circle-user-round !text-[16px]" /> My Profile
                  </Link>
                  <Link to="/admin/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
                    <i className="icon-settings !text-[16px]" /> Settings
                  </Link>
                  <button onClick={() => { setShortcutsOpen(true); setProfileOpen(false); }} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
                    <i className="icon-keyboard !text-[16px]" /> Keyboard Shortcuts
                  </button>
                  <Link to="/" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
                    <i className="icon-external-link !text-[16px]" /> Public Site
                  </Link>
                </div>
                <div className="p-1 border-t border-slate-100 dark:border-slate-700">
                  <button onClick={logout} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20">
                    <i className="icon-log-out !text-[16px]" /> Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Activity sidebar */}
      {activityOpen && (
        <>
          <div className="fixed inset-0 bg-black/40 z-40" onClick={() => setActivityOpen(false)} />
          <div className="fixed right-0 top-0 bottom-0 w-80 bg-white dark:bg-slate-800 shadow-2xl z-50 flex flex-col">
            <div className="px-4 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Recent Activity</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Last {activity.length} actions this session</p>
              </div>
              <button onClick={() => setActivityOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
                <i className="icon-x !text-[18px]" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {activity.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-sm">
                  <i className="icon-history !text-[32px] mb-2 opacity-40 block mx-auto" />
                  <p>No activity yet</p>
                  <p className="text-xs mt-1">Use the search to navigate</p>
                </div>
              ) : (
                activity.map((a, i) => (
                  <Link key={i} to={a.path} onClick={() => setActivityOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/30">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center shrink-0">
                      <i className={`icon-${a.icon} !text-[16px] text-slate-600 dark:text-slate-400`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-white truncate">{a.label}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{timeAgo(a.time)}</div>
                    </div>
                  </Link>
                ))
              )}
            </div>
            {activity.length > 0 && (
              <div className="p-3 border-t border-slate-200 dark:border-slate-700">
                <button onClick={() => { setActivity([]); localStorage.removeItem('ytgi_activity'); }} className="w-full text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 py-2 rounded-lg">
                  Clear activity
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Command palette */}
      {paletteOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center pt-24 px-4" onClick={() => setPaletteOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 dark:border-slate-700">
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
              <i className="icon-search !text-[18px] text-slate-400" />
              <input ref={searchInputRef} type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search pages, students, schools, messages..." className="flex-1 bg-transparent border-none outline-none text-sm text-slate-900 dark:text-white placeholder-slate-400" />
              {searchLoading && <i className="icon-loader-circle !text-[16px] text-slate-400 animate-spin" />}
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-900 text-slate-500">ESC</kbd>
            </div>

            <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700 flex gap-1 overflow-x-auto">
              {['all', 'pages', 'students', 'schools', 'messages', 'actions'].map((f) => (
                <button key={f} onClick={() => setFilter(f)} className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize whitespace-nowrap ${filter === f ? 'bg-sky-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200'}`}>
                  {f}
                </button>
              ))}
            </div>

            <div className="max-h-96 overflow-y-auto p-2">
              {allResults.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-slate-500">No results for "{search}"</div>
              ) : (
                (() => {
                  const grouped = {};
                  allResults.forEach((r) => {
                    const c = r.category || 'Other';
                    if (!grouped[c]) grouped[c] = [];
                    grouped[c].push(r);
                  });
                  let idx = 0;
                  return Object.entries(grouped).map(([cat, items]) => (
                    <div key={cat}>
                      <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {cat} ({items.length})
                      </div>
                      {items.map((r) => {
                        const currentIdx = idx++;
                        return renderResult(r, currentIdx);
                      })}
                    </div>
                  ));
                })()
              )}
            </div>

            <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
              <span className="flex items-center gap-1"><kbd className="text-[10px] px-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">↑↓</kbd>Navigate</span>
              <span className="flex items-center gap-1"><kbd className="text-[10px] px-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">↵</kbd>Select</span>
              <span className="flex items-center gap-1"><kbd className="text-[10px] px-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">?</kbd>Shortcuts</span>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard shortcuts modal */}
      {shortcutsOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShortcutsOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 dark:border-slate-700">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Keyboard Shortcuts</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Work faster with these shortcuts</p>
              </div>
              <button onClick={() => setShortcutsOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
                <i className="icon-x !text-[18px]" />
              </button>
            </div>
            <div className="p-4">
              {SHORTCUTS.map((s, i) => (
                <div key={i} className="flex items-center justify-between py-2.5 border-b border-slate-100 dark:border-slate-700 last:border-0">
                  <span className="text-sm text-slate-700 dark:text-slate-300">{s.desc}</span>
                  <div className="flex gap-1">
                    {s.keys.map((k) => (
                      <kbd key={k} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-xs font-mono text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600">
                        {k}
                      </kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}