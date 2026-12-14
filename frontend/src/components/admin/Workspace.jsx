import { useState, useEffect, useRef } from 'react';

// ─────────────────────────────────────────────────────────────
// WorkspaceHeader — page title + actions
// ─────────────────────────────────────────────────────────────
export function WorkspaceHeader({ title, description, breadcrumb, actions, stats }) {
  return (
    <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800 px-6 py-4">
      {/* Breadcrumb */}
      {breadcrumb && (
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-2">
          {breadcrumb.map((b, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {b.href ? (
                <a href={b.href} className="hover:text-sky-600">{b.label}</a>
              ) : (
                <span className={i === breadcrumb.length - 1 ? 'text-slate-900 dark:text-white font-medium' : ''}>
                  {b.label}
                </span>
              )}
              {i < breadcrumb.length - 1 && <i className="icon-chevron-right !text-[10px]" />}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{title}</h1>
          {description && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
          )}
          {stats && (
            <div className="flex items-center gap-4 mt-2">
              {stats.map((s, i) => (
                <div key={i} className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">{s.label}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{s.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// CommandBar — filter, sort, search, bulk actions, export
// ─────────────────────────────────────────────────────────────
export function CommandBar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  sortOptions = [],
  activeSort,
  onSortChange,
  bulkActions = [],
  selectedCount = 0,
  rightActions,
}) {
  const searchRef = useRef(null);

  // Press "/" to focus search
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800 px-6 py-2.5 flex items-center gap-3 flex-wrap">
      {/* Search */}
      <div className="relative flex-1 min-w-[200px] max-w-md">
        <i className="icon-search !text-[14px] absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          ref={searchRef}
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full pl-8 pr-12 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
        <kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono px-1 py-0.5 rounded bg-white dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700">
          /
        </kbd>
      </div>

      {/* Filters */}
      {filters.map((f) => (
        <select
          key={f.key}
          value={f.value}
          onChange={(e) => f.onChange(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
        >
          {f.options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ))}

      {/* Sort */}
      {sortOptions.length > 0 && (
        <select
          value={activeSort}
          onChange={(e) => onSortChange(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      )}

      <div className="ml-auto flex items-center gap-2">
        {/* Bulk actions when selection exists */}
        {selectedCount > 0 && (
          <div className="flex items-center gap-1 pl-2 pr-1 py-1 rounded-lg bg-sky-50 dark:bg-sky-900/20 border border-sky-200 dark:border-sky-800">
            <span className="text-xs font-medium text-sky-700 dark:text-sky-300 px-1">
              {selectedCount} selected
            </span>
            {bulkActions.map((a) => (
              <button
                key={a.label}
                onClick={a.onClick}
                className="text-xs px-2 py-0.5 rounded bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100"
              >
                {a.label}
              </button>
            ))}
          </div>
        )}
        {rightActions}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Tabs — inline view switcher
// ─────────────────────────────────────────────────────────────
export function Tabs({ tabs, activeTab, onChange }) {
  return (
    <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800 px-6 flex gap-1 overflow-x-auto">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={`relative px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
            activeTab === tab.key
              ? 'text-sky-600'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <span className="flex items-center gap-2">
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={`text-xs px-1.5 py-0.5 rounded-full ${
                  activeTab === tab.key
                    ? 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                }`}
              >
                {tab.count}
              </span>
            )}
          </span>
          {activeTab === tab.key && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky-500" />
          )}
        </button>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// EmptyState — consistent illustrated empty state
// ─────────────────────────────────────────────────────────────
export function EmptyState({ icon = 'inbox', title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
        <i className={`icon-${icon} !text-[32px] text-slate-400`} />
      </div>
      <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-5">{description}</p>
      )}
      {action}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Skeleton — loading placeholder for tables/cards
// ─────────────────────────────────────────────────────────────
export function Skeleton({ rows = 5, columns = 5 }) {
  return (
    <div className="animate-pulse">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-3 px-6 py-3 border-b border-slate-100 dark:border-slate-800">
          {Array.from({ length: columns }).map((_, c) => (
            <div
              key={c}
              className="h-4 bg-slate-200 dark:bg-slate-700 rounded"
              style={{ width: c === 0 ? '40%' : `${60 / (columns - 1)}%` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SlideOver — right-side detail drawer
// ─────────────────────────────────────────────────────────────
export function SlideOver({ open, onClose, title, children, width = 'md' }) {
  const widths = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-xl', '2xl': 'max-w-2xl' };

  if (!open) return null;
  return (
    <>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" onClick={onClose} />
      <div className={`fixed right-0 top-0 bottom-0 ${widths[width]} w-full bg-white dark:bg-slate-800 shadow-2xl z-50 flex flex-col`}>
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h3 className="font-bold text-lg text-slate-900 dark:text-white">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
            <i className="icon-x !text-[18px]" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// StickyTable — table with sticky header
// ─────────────────────────────────────────────────────────────
export function StickyTable({ columns, children }) {
  return (
    <div className="overflow-auto">
      <table className="w-full">
        <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 z-10">
          <tr>
            {columns.map((c, i) => (
              <th
                key={i}
                className={`px-6 py-3 text-xs font-semibold text-slate-500 uppercase ${c.align === 'center' ? 'text-center' : c.align === 'right' ? 'text-right' : 'text-left'}`}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
          {children}
        </tbody>
      </table>
    </div>
  );
}