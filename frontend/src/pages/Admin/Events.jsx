import { getApiBase } from '../../services/apiConfig.js';
import { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  Save,
  Eye,
  EyeOff,
  CalendarDays,
  MapPin,
} from 'lucide-react';

const EMPTY = {
  title_en: '',
  title_rw: '',
  title_fr: '',
  description_en: '',
  description_rw: '',
  description_fr: '',
  starts_at: '',
  ends_at: '',
  location: '',
  category: 'WORKSHOP',
  capacity: '',
  cover_image: '',
  is_published: false,
};

const CATEGORIES = ['WORKSHOP', 'TRAINING', 'COMMUNITY', 'CEREMONY', 'OTHER'];

function toLocalInput(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminEvents() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [scope, setScope] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  const token = localStorage.getItem('ytgi_access_token');
  const base = getApiBase();
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  const load = () => {
    setLoading(true);
    setError(null);
    fetch(`${base}/admin/events`, { headers })
      .then(async (r) => {
        if (r.status === 401) {
          localStorage.removeItem('ytgi_access_token');
          window.location.href = '/login';
          return null;
        }
        const d = await r.json().catch(() => null);
        if (!r.ok) throw new Error(d?.error || 'Unable to load events');
        return d;
      })
      .then((d) => d && setRows(Array.isArray(d) ? d : []))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      ...EMPTY,
      ...row,
      starts_at: toLocalInput(row.starts_at),
      ends_at: toLocalInput(row.ends_at),
      capacity: row.capacity ?? '',
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditing(null);
  };

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const save = async (e) => {
    e.preventDefault();
    if (!form.title_en.trim()) {
      setNotice({ type: 'error', text: 'English title is required.' });
      return;
    }
    if (!form.starts_at) {
      setNotice({ type: 'error', text: 'Start date and time are required.' });
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const payload = {
        title_en: form.title_en,
        title_rw: form.title_rw,
        title_fr: form.title_fr,
        description_en: form.description_en,
        description_rw: form.description_rw,
        description_fr: form.description_fr,
        starts_at: new Date(form.starts_at).toISOString(),
        ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
        location: form.location,
        category: form.category,
        capacity: form.capacity === '' ? null : Number(form.capacity),
        cover_image: form.cover_image,
        is_published: !!form.is_published,
      };
      const url = editing
        ? `${base}/admin/events/${editing.id}`
        : `${base}/admin/events`;
      const r = await fetch(url, {
        method: editing ? 'PATCH' : 'POST',
        headers,
        body: JSON.stringify(payload),
      });
      const d = await r.json().catch(() => null);
      if (!r.ok) throw new Error(d?.error || 'Save failed');
      setModalOpen(false);
      setEditing(null);
      setNotice({ type: 'success', text: editing ? 'Event updated.' : 'Event created.' });
      load();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (row) => {
    try {
      const r = await fetch(`${base}/admin/events/${row.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ is_published: !row.is_published }),
      });
      if (!r.ok) throw new Error('Update failed');
      load();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const remove = async (row) => {
    if (!window.confirm(`Delete "${row.title_en}"? This cannot be undone.`)) return;
    try {
      const r = await fetch(`${base}/admin/events/${row.id}`, {
        method: 'DELETE',
        headers,
      });
      if (!r.ok && r.status !== 204) throw new Error('Delete failed');
      setNotice({ type: 'success', text: 'Event deleted.' });
      load();
    } catch (err) {
      setNotice({ type: 'error', text: err.message });
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();
    return rows.filter((r) => {
      const matchesScope =
        scope === 'all'
          ? true
          : scope === 'upcoming'
          ? new Date(r.starts_at).getTime() >= now
          : new Date(r.starts_at).getTime() < now;
      const matchesSearch =
        !q ||
        [r.title_en, r.title_rw, r.title_fr, r.location, r.category, r.slug]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));
      return matchesScope && matchesSearch;
    });
  }, [rows, search, scope]);

  const now = Date.now();
  const counts = {
    all: rows.length,
    upcoming: rows.filter((r) => new Date(r.starts_at).getTime() >= now).length,
    past: rows.filter((r) => new Date(r.starts_at).getTime() < now).length,
  };

  return (
    <AdminLayout>
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Events</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {counts.upcoming} upcoming · {counts.past} past
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg transition"
        >
          <Plus className="w-4 h-4" />
          New event
        </button>
      </header>

      <main className="flex-1 p-6 overflow-auto bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {notice && (
          <div
            className={`mb-4 rounded-lg px-4 py-3 text-sm font-medium border ${
              notice.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:border-emerald-800'
                : 'bg-red-50 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-200 dark:border-red-800'
            }`}
          >
            {notice.text}
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between mb-5">
          <div className="relative w-full md:max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <div className="flex gap-2">
            {[
              { key: 'all', label: `All (${counts.all})` },
              { key: 'upcoming', label: `Upcoming (${counts.upcoming})` },
              { key: 'past', label: `Past (${counts.past})` },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setScope(t.key)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold transition ${
                  scope === t.key
                    ? 'bg-sky-500 text-white'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {loading && (
          <div className="text-center py-16 text-slate-500 dark:text-slate-400">
            Loading events...
          </div>
        )}

        {error && (
          <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl p-5 text-red-800 dark:text-red-200">
            {error}
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-12 text-center">
            <CalendarDays className="w-10 h-10 text-sky-500 mx-auto mb-3" />
            <h3 className="font-bold text-slate-900 dark:text-white mb-1">No events found</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {rows.length === 0
                ? 'Create your first event to get started.'
                : 'Try a different search or filter.'}
            </p>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-left text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Event</th>
                    <th className="px-4 py-3 font-semibold">When</th>
                    <th className="px-4 py-3 font-semibold">Location</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filtered.map((row) => {
                    const isPast = new Date(row.starts_at).getTime() < now;
                    return (
                      <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {row.title_en}
                          </div>
                          <div className="text-xs text-slate-400">{row.category}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          {formatDate(row.starts_at)}
                          {isPast && (
                            <span className="ml-2 text-[10px] uppercase font-bold text-slate-400">
                              past
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          {row.location ? (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              {row.location}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${
                              row.is_published
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                                : 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                            }`}
                          >
                            {row.is_published ? 'Published' : 'Draft'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => togglePublished(row)}
                              title={row.is_published ? 'Unpublish' : 'Publish'}
                              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                            >
                              {row.is_published ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              onClick={() => openEdit(row)}
                              title="Edit"
                              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => remove(row)}
                              title="Delete"
                              className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-3xl my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {editing ? 'Edit event' : 'New event'}
              </h2>
              <button
                onClick={closeModal}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={save} className="p-6 space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                {[
                  ['title_en', 'Title (EN) *'],
                  ['title_rw', 'Title (RW)'],
                  ['title_fr', 'Title (FR)'],
                ].map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {label}
                    </label>
                    <input
                      value={form[key] || ''}
                      onChange={(e) => set(key, e.target.value)}
                      required={key === 'title_en'}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                ))}
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Starts at *
                  </label>
                  <input
                    type="datetime-local"
                    value={form.starts_at || ''}
                    onChange={(e) => set('starts_at', e.target.value)}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Ends at
                  </label>
                  <input
                    type="datetime-local"
                    value={form.ends_at || ''}
                    onChange={(e) => set('ends_at', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={form.category || 'WORKSHOP'}
                    onChange={(e) => set('category', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Location
                  </label>
                  <input
                    value={form.location || ''}
                    onChange={(e) => set('location', e.target.value)}
                    placeholder="e.g. Nyanza District"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Capacity
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.capacity ?? ''}
                    onChange={(e) => set('capacity', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Cover image URL
                  </label>
                  <input
                    value={form.cover_image || ''}
                    onChange={(e) => set('cover_image', e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                {[
                  ['description_en', 'Description (EN)'],
                  ['description_rw', 'Description (RW)'],
                  ['description_fr', 'Description (FR)'],
                ].map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      {label}
                    </label>
                    <textarea
                      value={form[key] || ''}
                      onChange={(e) => set(key, e.target.value)}
                      rows={7}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                ))}
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={!!form.is_published}
                  onChange={(e) => set('is_published', e.target.checked)}
                  className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
                Published
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
