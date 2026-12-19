import { Sun, Moon, Monitor } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

const THEMES = [
  { code: 'light', icon: Sun },
  { code: 'dark', icon: Moon },
  { code: 'system', icon: Monitor },
];

export default function ThemeSelector() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('ytgi_theme') || 'system');
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const apply = (code) => {
    localStorage.setItem('ytgi_theme', code);
    setTheme(code);
    const isDark = code === 'dark' || (code === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', isDark);
    setOpen(false);
  };

  const current = THEMES.find((t) => t.code === theme) || THEMES[2];
  const Icon = current.icon;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800"
        aria-label="Change theme"
      >
        <Icon className="w-5 h-5" />
      </button>
      {open && (
        <div className="absolute right-0 mt-1 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg z-50 min-w-[140px]">
          {THEMES.map((t) => {
            const I = t.icon;
            return (
              <button
                key={t.code}
                onClick={() => apply(t.code)}
                className={'flex items-center gap-2 w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-slate-700 ' +
                  (t.code === theme ? 'font-semibold text-sky-600' : 'text-gray-700 dark:text-gray-300')}
              >
                <I className="w-4 h-4" />
                <span className="capitalize">{t.code}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}