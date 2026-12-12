import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';

export default function AdminNewsletter() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('active');

  const token = localStorage.getItem('ytgp_access_token');
  const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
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
      method: 'PATCH',
      headers,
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
        r.email,
        r.full_name || '',
        r.source,
        r.is_active ? 'Yes' : 'No',
        new Date(r.subscribed_at).toISOString(),
      ]),
    ].map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ytgp-newsletter-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout>
      <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 py-4 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Newsletter Subscribers ({filtered.length})
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Manage footer subscriptions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
          >
            <option value="active">Active only</option>
            <option value="inactive">Unsubscribed</option>
            <option value="all">All</option>
          </select>
          <button
            onClick={exportCSV}
            className="bg-sky-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-sky-600"
          >
            Export CSV
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 overflow-auto">
        {loading ? (
          <div className="text-gray-500">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 p-12 text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-2">No subscribers yet.</p>
            <p className="text-sm text-gray-500">
              Subscriptions will appear here as visitors use the footer newsletter form.
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-slate-900 border-b border-gray-200 dark:border-slate-700">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Email</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Name</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Source</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Subscribed</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{r.email}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{r.full_name || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      <span className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-slate-700">{r.source}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      {new Date(r.subscribed_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => toggle(r.id, r.is_active)}
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          r.is_active
                            ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {r.is_active ? 'Active' : 'Unsubscribed'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </AdminLayout>
  );
}