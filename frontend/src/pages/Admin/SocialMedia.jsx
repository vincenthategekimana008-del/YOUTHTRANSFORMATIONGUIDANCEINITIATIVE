import { getApiBase } from '../../services/apiConfig.js';
import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';

const PLATFORMS = ['Facebook', 'Instagram', 'YouTube', 'TikTok', 'LinkedIn', 'X', 'WhatsApp', 'Telegram', 'Other'];

export default function AdminSocialMedia() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const token = localStorage.getItem('ytgi_access_token');
  const base = getApiBase();
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const load = () => {
    setLoading(true);
    fetch(`${base}/admin/social-media`, { headers })
      .then((r) => r.json())
      .then((d) => setLinks(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const save = async (data) => {
    const url = editing && editing !== 'new' ? `${base}/admin/social-media/${editing}` : `${base}/admin/social-media`;
    const method = editing && editing !== 'new' ? 'PATCH' : 'POST';
    const res = await fetch(url, { method, headers, body: JSON.stringify(data) });
    if (!res.ok) {
      const e = await res.json();
      alert(e.error || 'Save failed');
      return;
    }
    setEditing(null);
    load();
  };

  const remove = async (id) => {
    if (!confirm('Delete this link?')) return;
    await fetch(`${base}/admin/social-media/${id}`, { method: 'DELETE', headers });
    load();
  };

  const toggleActive = async (id, current) => {
    await fetch(`${base}/admin/social-media/${id}`, {
      method: 'PATCH', headers,
      body: JSON.stringify({ is_active: !current }),
    });
    load();
  };

  const iconFor = (platform) => {
    const map = {
      Facebook: 'facebook', Instagram: 'instagram', YouTube: 'youtube',
      TikTok: 'music-2', LinkedIn: 'linkedin', X: 'twitter',
      WhatsApp: 'message-circle', Telegram: 'send', Other: 'link',
    };
    return map[platform] || 'link';
  };

  return (
    <AdminLayout>
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Social Media</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {links.filter((l) => l.is_active).length} active · {links.length} total
          </p>
        </div>
        <button
          onClick={() => setEditing('new')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg transition"
        >
          <i className="lucide lucide-plus !text-[16px]" />
          Add Platform
        </button>
      </header>

      <main className="flex-1 p-6 overflow-auto bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {loading ? (
          <div className="text-slate-500">Loading...</div>
        ) : (
          <div className="space-y-3 max-w-4xl">
            {links.map((l) => (
              <div key={l.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shadow-md shrink-0">
                  <i className={`lucide lucide-${iconFor(l.platform_name)} !text-[22px]`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-slate-900 dark:text-white">{l.platform_name}</div>
                  <a href={l.profile_url} target="_blank" rel="noopener noreferrer" className="text-xs text-sky-600 hover:underline truncate block">
                    {l.profile_url}
                  </a>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">Order {l.display_order}</div>
                <button
                  onClick={() => toggleActive(l.id, l.is_active)}
                  className={`text-xs px-3 py-1.5 rounded-full font-medium ${
                    l.is_active
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {l.is_active ? 'Active' : 'Inactive'}
                </button>
                <div className="flex gap-1">
                  <button onClick={() => setEditing(l.id)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500">
                    <i className="lucide lucide-pencil !text-[16px]" />
                  </button>
                  <button onClick={() => remove(l.id)} className="p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/20 text-rose-500">
                    <i className="lucide lucide-trash-2 !text-[16px]" />
                  </button>
                </div>
              </div>
            ))}
            {links.length === 0 && (
              <div className="text-center py-16 text-slate-500">
                <i className="lucide lucide-share-2 !text-[48px] mb-3 opacity-40" />
                <p>No social media links yet</p>
              </div>
            )}
          </div>
        )}
      </main>

      {editing && (
        <EditModal
          editing={editing}
          link={editing !== 'new' ? links.find((x) => x.id === editing) : null}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
    </AdminLayout>
  );
}

function EditModal({ link, onSave, onClose }) {
  const [form, setForm] = useState(
    link || { platform_name: 'Facebook', profile_url: '', icon_name: 'facebook', display_order: 0, is_active: true }
  );
  const submit = (e) => { e.preventDefault(); onSave(form); };
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {link ? 'Edit' : 'Add'} Social Media Link
        </h2>
        <div>
          <label className="block text-sm font-medium mb-1">Platform</label>
          <select
            value={form.platform_name}
            onChange={(e) => setForm({ ...form, platform_name: e.target.value, icon_name: e.target.value.toLowerCase() })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
          >
            {PLATFORMS.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Profile URL (https://)</label>
          <input
            type="url"
            required
            value={form.profile_url}
            onChange={(e) => setForm({ ...form, profile_url: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
            placeholder="https://facebook.com/YTGI"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Display Order</label>
          <input
            type="number"
            value={form.display_order}
            onChange={(e) => setForm({ ...form, display_order: parseInt(e.target.value) || 0 })}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
          />
        </div>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
          />
          <span className="text-sm">Active (show on public site)</span>
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
          <button type="submit" className="bg-sky-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-sky-600">Save</button>
        </div>
      </form>
    </div>
  );
}