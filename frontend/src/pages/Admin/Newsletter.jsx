import { getApiBase } from '../../services/apiConfig.js';
import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';

export default function AdminNewsletter() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('active');

  const token = localStorage.getItem('ytgi_access_token');
  const base = getApiBase();
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const load = () => {
    setLoading(true);
    fetch(`${base}/admin/newsletter`, { headers })
      .then((r) => r.json())
      .then((d) => setRows(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const toggle = async (id, current) => {
    await fetch(`${base}/admin/newsletter/${id}`, {
      method: 'PATCH', headers,
      body: JSON.stringify({ is_active: !current }),
    });
    load();
  };

  const filtered = rows.filter((r) =>
    filter === 'all' ? true : filter === 'active' ? r.is_active : !r.is_active
  );

  const exportCSV = () => {
    const csv = [
      ['Email', 'Name', 'Source', 'Active', 'Subscribed At'],
      ...filtered.map((r) => [
        r.email, r.full_name || '', r.source, r.is_active ? 'Yes' : 'No',
        new Date(r.subscribed_at).toISOString(),
      ]),
    ].map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `YTGI-newsletter-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const counts = {
    active: rows.filter((r) => r.is_active).length,
    inactive: rows.filter((r) => !r.is_active).length,
    all: rows.length,
  };

  return (
    <AdminLayout>
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Newsletter</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {counts.active} active subscribers · {counts.inactive} unsubscribed
          </p>
        </div>
        <button
          onClick={exportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg transition"
        >
          <i className="lucide lucide-download !text-[16px]" />
          Export CSV
        </button>
      </header>

      <main className="flex-1 p-6 overflow-auto bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {/* Filter tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { key: 'active', label: `Active (${counts.active})` },
            { key: 'inactive', label: `Unsubscribed (${counts.inactive})` },
            { key: 'all', label: `All (${counts.all})` },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filter === tab.key
                  ? 'bg-sky-500 text-white shadow-md'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-slate-500">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            <i className="lucide lucide-at-sign !text-[48px] mb-3 opacity-40" />
            <p>No subscribers in this category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((r) => (
              <div key={r.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm p-5 hover:shadow-md transition">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 text-white flex items-center justify-center font-bold">
                    {(r.full_name || r.email)[0].toUpperCase()}
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    r.is_active
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    {r.is_active ? 'Active' : 'Off'}
                  </span>
                </div>
                <div className="font-semibold text-sm text-slate-900 dark:text-white truncate mb-1">
                  {r.full_name || 'Anonymous'}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate mb-3">{r.email}</div>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700">{r.source}</span>
                  <span>{new Date(r.subscribed_at).toLocaleDateString()}</span>
                </div>
                <button
                  onClick={() => toggle(r.id, r.is_active)}
                  className="w-full text-xs py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  {r.is_active ? 'Unsubscribe' : 'Reactivate'}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </AdminLayout>
  );
}