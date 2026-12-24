import { getApiBase } from '../../services/apiConfig.js';
import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import {
  WorkspaceHeader,
  EmptyState,
  Skeleton,
} from '../../components/admin/Workspace';

const LEVELS = {
  provinces: {
    title: 'Provinces',
    singular: 'province',
    description: 'Top-level administrative divisions of Rwanda',
    icon: 'map',
    apiPath: 'provinces',
    parentKey: null,
    parentLabel: null,
    parentApiPath: null,
    itemLabel: 'Province',
    codeRequired: true,
    childKey: 'districts',
    childLevel: 'districts',
    childLabel: 'Districts',
    accent: 'indigo',
    gradient: 'from-indigo-500 to-purple-600',
    bg: 'bg-indigo-50 dark:bg-indigo-900/20',
    text: 'text-indigo-600 dark:text-indigo-400',
    border: 'border-indigo-200 dark:border-indigo-800',
  },
  districts: {
    title: 'Districts',
    singular: 'district',
    description: 'Second-level divisions within provinces',
    icon: 'map-pin',
    apiPath: 'districts',
    parentKey: 'province_id',
    parentLabel: 'Province',
    parentApiPath: 'provinces',
    itemLabel: 'District',
    codeRequired: true,
    childKey: 'sectors',
    childLevel: 'sectors',
    childLabel: 'Sectors',
    accent: 'sky',
    gradient: 'from-sky-500 to-blue-600',
    bg: 'bg-sky-50 dark:bg-sky-900/20',
    text: 'text-sky-600 dark:text-sky-400',
    border: 'border-sky-200 dark:border-sky-800',
  },
  sectors: {
    title: 'Sectors',
    singular: 'sector',
    description: 'Third-level divisions within districts',
    icon: 'map-pin',
    apiPath: 'sectors',
    parentKey: 'district_id',
    parentLabel: 'District',
    parentApiPath: 'districts',
    itemLabel: 'Sector',
    codeRequired: false,
    childKey: 'cells',
    childLevel: 'cells',
    childLabel: 'Cells',
    accent: 'emerald',
    gradient: 'from-emerald-500 to-teal-600',
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-200 dark:border-emerald-800',
  },
  cells: {
    title: 'Cells',
    singular: 'cell',
    description: 'Fourth-level divisions within sectors',
    icon: 'grid-3x3',
    apiPath: 'cells',
    parentKey: 'sector_id',
    parentLabel: 'Sector',
    parentApiPath: 'sectors',
    itemLabel: 'Cell',
    codeRequired: false,
    childKey: 'villages',
    childLevel: 'villages',
    childLabel: 'Villages',
    accent: 'amber',
    gradient: 'from-amber-500 to-orange-600',
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    text: 'text-amber-600 dark:text-amber-400',
    border: 'border-amber-200 dark:border-amber-800',
  },
  villages: {
    title: 'Villages',
    singular: 'village',
    description: 'Smallest administrative units in Rwanda',
    icon: 'home',
    apiPath: 'villages',
    parentKey: 'cell_id',
    parentLabel: 'Cell',
    parentApiPath: 'cells',
    itemLabel: 'Village',
    codeRequired: false,
    childKey: null,
    accent: 'rose',
    gradient: 'from-rose-500 to-pink-600',
    bg: 'bg-rose-50 dark:bg-rose-900/20',
    text: 'text-rose-600 dark:text-rose-400',
    border: 'border-rose-200 dark:border-rose-800',
  },
};

const NAV_ITEMS = [
  { key: 'provinces', label: 'Provinces', icon: 'map', description: 'Top-level' },
  { key: 'districts', label: 'Districts', icon: 'map-pin', description: 'Within provinces' },
  { key: 'sectors', label: 'Sectors', icon: 'map-pin', description: 'Within districts' },
  { key: 'cells', label: 'Cells', icon: 'grid-3x3', description: 'Within sectors' },
  { key: 'villages', label: 'Villages', icon: 'home', description: 'Within cells' },
];

function buildMapsUrl(name, parentNames) {
  const parts = [name, ...parentNames.filter(Boolean), 'Rwanda'].filter(Boolean);
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parts.join(', '))}`;
}

function buildEarthUrl(name, parentNames) {
  const parts = [name, ...parentNames.filter(Boolean), 'Rwanda'].filter(Boolean);
  return `https://earth.google.com/web/search/${encodeURIComponent(parts.join(', '))}`;
}

export default function AdminGeographic() {
  const location = useLocation();
  const navigate = useNavigate();

  const currentLevel = location.pathname.split('/').pop();
  const config = LEVELS[currentLevel] || LEVELS.provinces;

  const [items, setItems] = useState([]);
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [parentFilter, setParentFilter] = useState('');
  const [editModal, setEditModal] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [expanded, setExpanded] = useState(new Set());
  const [counts, setCounts] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const token = localStorage.getItem('ytgi_access_token');
  const user = JSON.parse(localStorage.getItem('ytgi_user') || '{}');
  const base = getApiBase();
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  // Fetch counts for all levels for the sidebar badges
  useEffect(() => {
    Promise.all([
      fetch(`${base}/admin/geo/provinces`, { headers }).then((r) => r.json()).catch(() => []),
      fetch(`${base}/admin/geo/districts`, { headers }).then((r) => r.json()).catch(() => []),
      fetch(`${base}/admin/geo/sectors`, { headers }).then((r) => r.json()).catch(() => []),
      fetch(`${base}/admin/geo/cells`, { headers }).then((r) => r.json()).catch(() => []),
      fetch(`${base}/admin/geo/villages`, { headers }).then((r) => r.json()).catch(() => []),
    ]).then(([p, d, s, c, v]) => {
      setCounts({
        provinces: Array.isArray(p) ? p.length : 0,
        districts: Array.isArray(d) ? d.length : 0,
        sectors: Array.isArray(s) ? s.length : 0,
        cells: Array.isArray(c) ? c.length : 0,
        villages: Array.isArray(v) ? v.length : 0,
      });
    });
  }, []);

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (parentFilter && config.parentKey) params.set(config.parentKey, parentFilter);

    Promise.all([
      fetch(`${base}/admin/geo/${config.apiPath}?${params}`, { headers }).then((r) => r.json()),
      config.parentKey
        ? fetch(`${base}/admin/geo/${config.parentApiPath}`, { headers }).then((r) => r.json())
        : Promise.resolve([]),
    ])
      .then(([i, p]) => {
        setItems(Array.isArray(i) ? i : []);
        setParents(Array.isArray(p) ? p : []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setSearch('');
    setParentFilter('');
    setExpanded(new Set());
    load();
  }, [currentLevel]);

  const filtered = useMemo(() => {
    let list = items.filter(
      (i) => !search || i.name?.toLowerCase().includes(search.toLowerCase())
    );
    return list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  }, [items, search]);

  const toggleExpand = (id) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const openNew = (parentId = null) => {
    setForm({
      name: '',
      code: '',
      [config.parentKey || 'parent_id']: parentId || (parentFilter || parents[0]?.id || ''),
    });
    setFormError('');
    setEditModal('new');
  };

  const openEdit = (item) => {
    setForm({
      id: item.id,
      name: item.name || '',
      code: item.code || '',
      [config.parentKey || 'parent_id']: item[config.parentKey] || '',
    });
    setFormError('');
    setEditModal({ item });
  };

  const saveItem = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const isNew = editModal === 'new';
      const url = isNew
        ? `${base}/admin/geo/${config.apiPath}`
        : `${base}/admin/geo/${config.apiPath}/${form.id}`;
      const method = isNew ? 'POST' : 'PATCH';

      const body = { name: form.name };
      if (config.codeRequired && form.code) body.code = form.code;
      if (config.parentKey) body[config.parentKey] = form[config.parentKey];

      const res = await fetch(url, { method, headers, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Save failed');
        return;
      }
      setEditModal(null);
      load();
    } catch {
      setFormError('Network error');
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (item) => {
    if (!confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    const res = await fetch(`${base}/admin/geo/${config.apiPath}/${item.id}`, {
      method: 'DELETE',
      headers,
    });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || 'Delete failed');
      return;
    }
    load();
  };

  const openMap = (item, type = 'maps') => {
    const parentNames = [];
    if (config.parentApiPath && item[config.parentApiPath]?.name) {
      parentNames.push(item[config.parentApiPath].name);
    }
    const url =
      type === 'earth'
        ? buildEarthUrl(item.name, parentNames)
        : buildMapsUrl(item.name, parentNames);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <AdminLayout>
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Sidebar for Geographic navigation */}
        <aside
          className={`
            ${sidebarOpen ? 'block' : 'hidden lg:block'}
            w-full lg:w-72
            bg-white dark:bg-slate-800
            border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-700
            flex flex-col
            shrink-0
            overflow-y-auto
            lg:h-full
          `}
        >
          {/* Header */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-bold text-base text-slate-900 dark:text-white">
                Geographic
              </h2>
              <Link
                to="/admin"
                className="text-xs text-slate-500 hover:text-sky-600 inline-flex items-center gap-1"
              >
                <i className="icon-arrow-left !text-[12px]" />
                Admin
              </Link>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Rwanda's administrative hierarchy
            </p>
          </div>

          {/* Nav items */}
          <nav className="p-2 flex-1">
            {NAV_ITEMS.map((item) => {
              const active = currentLevel === item.key;
              const levelConfig = LEVELS[item.key];
              const count = counts[item.key] ?? 0;
              return (
                <button
                  key={item.key}
                  onClick={() => {
                    navigate(`/admin/geo/${item.key}`);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors mb-1 ${
                    active
                      ? `bg-gradient-to-r ${levelConfig.gradient} text-white shadow-md`
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      active ? 'bg-white/20' : `${levelConfig.bg} ${levelConfig.text}`
                    }`}
                  >
                    <i className={`icon-${item.icon} !text-[18px]`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-semibold truncate ${active ? 'text-white' : ''}`}>
                      {item.label}
                    </div>
                    <div className={`text-[10px] truncate ${active ? 'text-white/80' : 'text-slate-400'}`}>
                      {item.description}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-700">
            <div className="text-[10px] text-slate-500 dark:text-slate-500">
              Hierarchy: Province → District → Sector → Cell → Village
            </div>
          </div>
        </aside>

        {/* Main content area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <WorkspaceHeader
            title={config.title}
            description={config.description}
            breadcrumb={[
              { label: 'Admin', href: '/admin' },
              { label: 'Geographic' },
              { label: config.title },
            ]}
            actions={
              <button
                onClick={() => openNew()}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r ${config.gradient} text-white text-sm font-semibold hover:shadow-lg transition`}
              >
                <i className="icon-plus !text-[16px]" />
                New {config.itemLabel}
              </button>
            }
          />

          {/* Mobile menu button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-2.5 flex items-center justify-between w-full"
          >
            <span className="text-sm text-slate-600 dark:text-slate-400">
              Jump to level: <strong className="text-slate-900 dark:text-white">{config.title}</strong>
            </span>
            <i className={`icon-chevron-${sidebarOpen ? 'up' : 'down'} !text-[16px] text-slate-500`} />
          </button>

          {/* Search + filter bar */}
          <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-3">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative flex-1 min-w-[240px] max-w-md">
                <i className="icon-search !text-[16px] absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search ${config.title.toLowerCase()}...`}
                  className="w-full pl-9 pr-9 py-2 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
                  >
                    <i className="icon-x !text-[14px] text-slate-400" />
                  </button>
                )}
              </div>

              {config.parentKey && parents.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() => setParentFilter('')}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                      !parentFilter
                        ? `bg-gradient-to-r ${config.gradient} text-white shadow`
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                    }`}
                  >
                    All {config.parentLabel?.toLowerCase()}s
                  </button>
                  {parents.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setParentFilter(p.id)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                        parentFilter === p.id
                          ? `bg-gradient-to-r ${config.gradient} text-white shadow`
                          : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                  {parents.length > 4 && (
                    <select
                      value={parentFilter}
                      onChange={(e) => setParentFilter(e.target.value)}
                      className="px-3 py-1.5 rounded-lg text-sm bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                    >
                      <option value="">More...</option>
                      {parents.slice(4).map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              <div className="ml-auto text-xs text-slate-500">
                {filtered.length} {filtered.length === 1 ? config.singular : config.title.toLowerCase()}
              </div>
            </div>
          </div>

          {/* Content */}
          <main className="flex-1 p-6 overflow-auto bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
            {loading ? (
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                <Skeleton rows={8} columns={3} />
              </div>
            ) : filtered.length === 0 ? (
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <EmptyState
                  icon={config.icon}
                  title={
                    search
                      ? `No ${config.title.toLowerCase()} match "${search}"`
                      : parentFilter
                      ? `No ${config.title.toLowerCase()} in this ${config.parentLabel?.toLowerCase()}`
                      : `No ${config.title.toLowerCase()} yet`
                  }
                  description={
                    search
                      ? 'Try adjusting your search.'
                      : parentFilter
                      ? `Add your first ${config.singular} to this ${config.parentLabel?.toLowerCase()}.`
                      : `Add your first ${config.singular} to build the hierarchy.`
                  }
                  action={
                    <button
                      onClick={() => openNew(parentFilter || null)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r ${config.gradient} text-white text-sm font-semibold hover:shadow-lg transition`}
                    >
                      <i className="icon-plus !text-[16px]" />
                      Add {config.itemLabel}
                    </button>
                  }
                />
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((item) => {
                  const isOpen = expanded.has(item.id);
                  const children = config.childKey ? item[config.childKey] || [] : [];
                  const parentName = config.parentKey && item[config.parentApiPath]?.name;
                  const childConfig = config.childLevel ? LEVELS[config.childLevel] : null;

                  return (
                    <div
                      key={item.id}
                      className={`bg-white dark:bg-slate-800 rounded-2xl border ${
                        isOpen ? config.border : 'border-slate-200 dark:border-slate-700'
                      } shadow-sm hover:shadow-md transition-all overflow-hidden`}
                    >
                      <div
                        className={`flex items-center gap-3 p-4 ${
                          children.length > 0 ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/30' : ''
                        }`}
                        onClick={() => children.length > 0 && toggleExpand(item.id)}
                      >
                        {config.childKey && (
                          <div
                            className={`w-6 shrink-0 text-slate-400 transition-transform ${
                              isOpen ? 'rotate-90' : ''
                            }`}
                          >
                            {children.length > 0 ? (
                              <i className="icon-chevron-right !text-[18px]" />
                            ) : (
                              <i className="icon-minus !text-[16px] text-slate-300" />
                            )}
                          </div>
                        )}

                        <div
                          className={`w-12 h-12 rounded-xl bg-gradient-to-br ${config.gradient} text-white flex items-center justify-center shrink-0 shadow-md`}
                        >
                          <i className={`icon-${config.icon} !text-[22px]`} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-base text-slate-900 dark:text-white truncate">
                              {item.name}
                            </h3>
                            {config.codeRequired && item.code && (
                              <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400">
                                {item.code}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex-wrap">
                            {parentName && (
                              <span className="inline-flex items-center gap-1">
                                <i className="icon-corner-down-right !text-[10px]" />
                                {parentName}
                              </span>
                            )}
                            {config.childKey && children.length > 0 && (
                              <span className={`inline-flex items-center gap-1 ${config.text} font-medium`}>
                                <i className="icon-layers !text-[10px]" />
                                {children.length} {config.childLabel.toLowerCase()}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => openMap(item, 'maps')}
                            className="p-2 rounded-lg hover:bg-sky-50 dark:hover:bg-sky-900/20 text-sky-600 transition"
                            title="Google Maps"
                          >
                            <i className="icon-map-pin !text-[16px]" />
                          </button>
                          <button
                            onClick={() => openMap(item, 'earth')}
                            className="p-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-emerald-600 transition"
                            title="Google Earth"
                          >
                            <i className="icon-globe !text-[16px]" />
                          </button>
                          <button
                            onClick={() => openEdit(item)}
                            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 transition"
                            title="Edit"
                          >
                            <i className="icon-pencil !text-[16px]" />
                          </button>
                          <button
                            onClick={() => deleteItem(item)}
                            className="p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/20 text-rose-500 transition"
                            title="Delete"
                          >
                            <i className="icon-trash-2 !text-[16px]" />
                          </button>
                        </div>
                      </div>

                      {isOpen && children.length > 0 && childConfig && (
                        <div className={`border-t ${config.border} ${config.bg} p-4`}>
                          <div className="flex items-center justify-between mb-3">
                            <div className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
                              <i className={`icon-${childConfig.icon} !text-[12px] ${config.text}`} />
                              {config.childLabel} ({children.length})
                            </div>
                            <button
                              onClick={() => openNew(item.id)}
                              className={`text-xs font-semibold ${config.text} hover:underline inline-flex items-center gap-1`}
                            >
                              <i className="icon-plus !text-[12px]" />
                              Add {childConfig.singular}
                            </button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                            {children.map((child) => {
                              const grandCount =
                                child._count && Object.values(child._count).length > 0
                                  ? Object.values(child._count)[0]
                                  : null;
                              return (
                                <div
                                  key={child.id}
                                  className="group bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 p-2.5 transition-all"
                                >
                                  <div className="flex items-start gap-2">
                                    <div
                                      className={`w-8 h-8 rounded-lg ${childConfig.bg} ${childConfig.text} flex items-center justify-center shrink-0`}
                                    >
                                      <i className={`icon-${childConfig.icon} !text-[14px]`} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                                        {child.name}
                                      </div>
                                      {grandCount !== null && grandCount > 0 && (
                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                          {grandCount} {childConfig.childLabel?.toLowerCase()}
                                        </div>
                                      )}
                                    </div>
                                    <button
                                      onClick={() => openMap(child, 'maps')}
                                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-sky-50 dark:hover:bg-sky-900/20 text-sky-600 transition-opacity"
                                      title="View on map"
                                    >
                                      <i className="icon-map-pin !text-[12px]" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>

      {editModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setEditModal(null)}
        >
          <form
            onSubmit={saveItem}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 dark:border-slate-700"
          >
            <div className={`px-6 py-4 border-b ${config.border} bg-gradient-to-r ${config.gradient} rounded-t-2xl`}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg text-white">
                  {editModal === 'new' ? `New ${config.itemLabel}` : `Edit ${config.itemLabel}`}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditModal(null)}
                  className="p-1.5 rounded-lg hover:bg-white/20 text-white transition"
                >
                  <i className="icon-x !text-[18px]" />
                </button>
              </div>
            </div>

            {formError && (
              <div className="mx-6 mt-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-900/20 text-sm text-rose-700 dark:text-rose-300">
                {formError}
              </div>
            )}

            <div className="p-6 space-y-3">
              {config.parentKey && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {config.parentLabel} <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={form[config.parentKey] || ''}
                    onChange={(e) => setForm({ ...form, [config.parentKey]: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                  >
                    <option value="">Select {config.parentLabel.toLowerCase()}...</option>
                    {parents.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.name || ''}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={`e.g., ${config.itemLabel} name`}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                />
              </div>

              {config.codeRequired && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.code || ''}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    placeholder="e.g., RW-SOUTH-NY"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm font-mono"
                  />
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditModal(null)}
                className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className={`px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r ${config.gradient} rounded-lg hover:shadow-lg disabled:opacity-50`}
              >
                {saving
                  ? 'Saving...'
                  : editModal === 'new'
                  ? `Create ${config.itemLabel}`
                  : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}