import { getApiBase } from '../../services/apiConfig.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, Loader2, AlertCircle, RefreshCw, Check } from 'lucide-react';

const LEVELS = ['provinces', 'districts', 'sectors', 'cells', 'villages'];
const LABELS = {
  provinces: 'Province',
  districts: 'District',
  sectors: 'Sector',
  cells: 'Cell',
  villages: 'Village',
};

function SearchableSelect({
  label,
  value,
  options,
  disabled,
  loading,
  error,
  placeholder,
  onChange,
  onRetry,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlight, setHighlight] = useState(0);
  const boxRef = useRef(null);
  const inputRef = useRef(null);

  const selected = options.find((o) => o.id === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => String(o.name).toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setHighlight(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const choose = (option) => {
    onChange(option.id);
    setOpen(false);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[highlight]) choose(filtered[highlight]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const baseClass =
    'w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-sm text-left flex items-center justify-between gap-2 disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <div ref={boxRef} className="relative">
      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">{label}</label>

      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`${baseClass} border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40`}
      >
        <span className={selected ? 'text-slate-900 dark:text-slate-100 truncate' : 'text-slate-400 truncate'}>
          {loading ? 'Loading…' : selected ? selected.name : placeholder}
        </span>
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin text-slate-400 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
        )}
      </button>

      {error && (
        <div className="mt-1 flex items-center gap-2 text-xs text-red-600">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span className="flex-1">Could not load options.</span>
          <button type="button" onClick={onRetry} className="inline-flex items-center gap-1 font-semibold hover:underline">
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
        </div>
      )}

      {open && !disabled && (
        <div className="absolute z-30 mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-100 dark:border-slate-800">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setHighlight(0);
              }}
              onKeyDown={onKeyDown}
              placeholder={`Search ${label.toLowerCase()}…`}
              className="w-full bg-transparent text-sm outline-none text-slate-800 dark:text-slate-100"
            />
          </div>
          <ul role="listbox" className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 && (
              <li className="px-3 py-2 text-xs text-slate-500">No matching {label.toLowerCase()} found.</li>
            )}
            {filtered.map((option, index) => (
              <li key={option.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={option.id === value}
                  onMouseEnter={() => setHighlight(index)}
                  onClick={() => choose(option)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-sm text-left ${
                    index === highlight ? 'bg-blue-50 dark:bg-blue-900/30' : ''
                  } ${option.id === value ? 'font-semibold text-blue-700 dark:text-blue-300' : 'text-slate-700 dark:text-slate-200'}`}
                >
                  <span className="truncate">{option.name}</span>
                  {option.id === value && <Check className="w-4 h-4 shrink-0" />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function GeoCascadingSelect({ value = {}, onChange, className = '' }) {
  const [options, setOptions] = useState({
    districts: [], sectors: [], cells: [], villages: [],
  });
  const [provinces, setProvinces] = useState([]);
  const [loading, setLoading] = useState({});
  const [errors, setErrors] = useState({});
  const requestRef = useRef({});

  const allOptions = { provinces, ...options };

  const load = (parentType, parentId, childLevel) => {
    if (!parentId) return;
    // Avoid duplicate in-flight requests for the same parent.
    const key = `${parentType}:${parentId}`;
    if (requestRef.current[key]) return;

    setLoading((l) => ({ ...l, [childLevel]: true }));
    setErrors((e) => ({ ...e, [childLevel]: false }));

    requestRef.current[key] = true;
    fetch(`${getApiBase()}/geo/children/${parentType}/${encodeURIComponent(parentId)}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setOptions((o) => ({ ...o, [childLevel]: Array.isArray(data) ? data : [] }));
      })
      .catch(() => {
        setOptions((o) => ({ ...o, [childLevel]: [] }));
        setErrors((e) => ({ ...e, [childLevel]: true }));
      })
      .finally(() => {
        delete requestRef.current[key];
        setLoading((l) => ({ ...l, [childLevel]: false }));
      });
  };

  // Load provinces on mount.
  useEffect(() => {
    setLoading((l) => ({ ...l, provinces: true }));
    fetch(`${getApiBase()}/geo/provinces`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => setProvinces(Array.isArray(data) ? data : []))
      .catch(() => setErrors((e) => ({ ...e, provinces: true })))
      .finally(() => setLoading((l) => ({ ...l, provinces: false })));
  }, []);

  // Restore saved selections: load the children of every selected level so the
  // stored ids can be resolved to names when an existing profile is reopened.
  useEffect(() => {
    if (!provinces.length) return;
    if (value.provinces && !options.districts.length) load('provinces', value.provinces, 'districts');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provinces.length, value.provinces]);

  useEffect(() => {
    if (value.districts && !options.sectors.length) load('districts', value.districts, 'sectors');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value.districts]);

  useEffect(() => {
    if (value.sectors && !options.cells.length) load('sectors', value.sectors, 'cells');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value.sectors]);

  useEffect(() => {
    if (value.cells && !options.villages.length) load('cells', value.cells, 'villages');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value.cells]);

  const handleChange = (level, id) => {
    const idx = LEVELS.indexOf(level);
    const next = { ...value, [level]: id };
    for (let i = idx + 1; i < LEVELS.length; i++) next[LEVELS[i]] = '';

    const childLevel = LEVELS[idx + 1];
    if (childLevel) {
      setOptions((o) => {
        const cleared = { ...o };
        for (let i = idx + 1; i < LEVELS.length - 1; i++) cleared[LEVELS[i + 1]] = [];
        return cleared;
      });
      setErrors((e) => {
        const cleared = { ...e };
        for (let i = idx + 1; i < LEVELS.length; i++) cleared[LEVELS[i]] = false;
        return cleared;
      });
      if (id) load(level, id, childLevel);
    }

    onChange?.(next);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {LEVELS.map((level, i) => {
        const parentLevel = i > 0 ? LEVELS[i - 1] : null;
        const disabled = i > 0 && !value[parentLevel];
        const placeholder = disabled
          ? `Select ${LABELS[parentLevel]} first`
          : `Select ${LABELS[level]}…`;

        return (
          <SearchableSelect
            key={level}
            label={LABELS[level]}
            value={value[level] || ''}
            options={allOptions[level] || []}
            disabled={disabled}
            loading={!!loading[level]}
            error={!!errors[level]}
            placeholder={placeholder}
            onChange={(id) => handleChange(level, id)}
            onRetry={() => {
              if (level === 'provinces') {
                setErrors((e) => ({ ...e, provinces: false }));
                setLoading((l) => ({ ...l, provinces: true }));
                fetch(`${getApiBase()}/geo/provinces`)
                  .then((r) => r.json())
                  .then((d) => setProvinces(Array.isArray(d) ? d : []))
                  .catch(() => setErrors((e) => ({ ...e, provinces: true })))
                  .finally(() => setLoading((l) => ({ ...l, provinces: false })));
              } else if (parentLevel && value[parentLevel]) {
                load(parentLevel, value[parentLevel], level);
              }
            }}
          />
        );
      })}
    </div>
  );
}
