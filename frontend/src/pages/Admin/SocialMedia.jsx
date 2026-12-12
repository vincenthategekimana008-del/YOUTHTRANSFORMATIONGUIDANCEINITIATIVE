import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';

const PLATFORMS = ['Facebook', 'Instagram', 'YouTube', 'TikTok', 'LinkedIn', 'X', 'WhatsApp', 'Telegram', 'Other'];

export default function AdminSocialMedia() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);

  const token = localStorage.getItem('ytgp_access_token');
  const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const load = () => {
    setLoading(true);
    fetch(`${base}/admin/social-media`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setLinks).catch(() => setError('Failed to load'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const save = async (data) => {
    const url = editing ? `${base}/admin/social-media/${editing}` : `${base}/admin/social-media`;
    const method = editing ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(data),
    });
    if (!res.ok) { const err = await res.json(); alert(err.error || 'Save failed'); return; }
    setEditing(null); load();
  };

  const remove = async (id) => {
    if (!confirm('Delete this link?')) return;
    await fetch(`${base}/admin/social-media/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    load();
  };

  const toggleActive = async (id, current) => {
    await fetch(`${base}/admin/social-media/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ is_active: !current }),
    });
    load();
  };

  return (
    <AdminLayout>
      <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Social Media</h1>
        <button onClick={() => setEditing('new')} className="bg-sky-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-sky-600">
          + Add Platform
        </button>
      </header>

      <main className="flex-1 p-6 overflow-auto">
        {loading ? <div className="text-gray-500">Loading...</div> : error ? <div className="text-red-500">{error}</div> : (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-slate-900 border-b border-gray-200 dark:border-slate-700">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Platform</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">URL</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Order</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                {links.map((l) => (
                  <tr key={l.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{l.platform_name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400 truncate max-w-xs">{l.profile_url}</td>
                    <td className="px-4 py-3 text-center text-sm text-gray-600 dark:text-gray-400">{l.display_order}</td>
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => toggleActive(l.id, l.is_active)}
                        className={`text-xs px-2 py-1 rounded-full ${l.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
                        {l.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button onClick={() => setEditing(l.id)} className="text-sky-600 text-sm font-medium hover:underline">Edit</button>
                      <button onClick={() => remove(l.id)} className="text-red-600 text-sm font-medium hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
                {links.length === 0 && (
                  <tr><td colSpan="5" className="px-4 py-8 text-center text-sm text-gray-500">No links yet. Click "Add Platform".</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {editing && <EditModal id={editing === 'new' ? null : editing} link={links.find(x => x.id === editing)} onClose={() => setEditing(null)} onSave={save} />}
    </AdminLayout>
  );
}

function EditModal({ link, onSave, onClose }) {
  const [form, setForm] = useState(link || { platform_name: 'Facebook', profile_url: '', icon_name: 'facebook', display_order: 0, is_active: true });
  const submit = (e) => { e.preventDefault(); onSave(form); };
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <form onSubmit={submit} className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-md w-full space-y-4">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">{link ? 'Edit' : 'Add'} Social Media Link</h2>
        <div>
          <label className="block text-sm font-medium mb-1">Platform</label>
          <select value={form.platform_name} onChange={(e) => setForm({...form, platform_name: e.target.value, icon_name: e.target.value.toLowerCase()})}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900">
            {PLATFORMS.map(p => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Profile URL (https://)</label>
          <input type="url" required value={form.profile_url} onChange={(e) => setForm({...form, profile_url: e.target.value})}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900" placeholder="https://facebook.com/ytgp" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Display Order</label>
          <input type="number" value={form.display_order} onChange={(e) => setForm({...form, display_order: parseInt(e.target.value) || 0})}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900" />
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({...form, is_active: e.target.checked})} />
          <span className="text-sm">Active (show on public site)</span>
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button type="submit" className="bg-sky-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-sky-600">Save</button>
        </div>
      </form>
    </div>
  );
}