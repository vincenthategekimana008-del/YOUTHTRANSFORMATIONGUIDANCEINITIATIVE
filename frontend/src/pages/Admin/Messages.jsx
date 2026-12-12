import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const token = localStorage.getItem('ytgp_access_token');
  const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const load = () => {
    setLoading(true);
    fetch(`${base}/admin/messages`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setMessages).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const markRead = async (id) => {
    await fetch(`${base}/admin/messages/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: 'READ' }),
    });
    load();
  };

  const archive = async (id) => {
    await fetch(`${base}/admin/messages/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: 'ARCHIVED' }),
    });
    load();
  };

  return (
    <AdminLayout>
      <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 py-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Contact Messages</h1>
      </header>
      <main className="flex-1 p-6 overflow-auto">
        {loading ? <div className="text-gray-500">Loading...</div> : (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-900 text-sm font-semibold text-gray-700 dark:text-gray-300">
                Inbox ({messages.length})
              </div>
              <div className="divide-y divide-gray-100 dark:divide-slate-700 max-h-[600px] overflow-y-auto">
                {messages.map(m => (
                  <button key={m.id} onClick={() => { setSelected(m); if (m.status === 'NEW') markRead(m.id); }}
                    className={`w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-700/50 ${selected?.id === m.id ? 'bg-sky-50 dark:bg-sky-900/20' : ''}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm text-gray-900 dark:text-white truncate">{m.full_name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${m.status === 'NEW' ? 'bg-sky-100 text-sky-700' : 'bg-gray-100 text-gray-600'}`}>
                        {m.status}
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 truncate">{m.subject || '(no subject)'}</div>
                    <div className="text-xs text-gray-400 mt-1">{new Date(m.created_at).toLocaleDateString()}</div>
                  </button>
                ))}
                {messages.length === 0 && <div className="px-4 py-8 text-center text-sm text-gray-500">No messages</div>}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 p-6">
              {selected ? (
                <>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{selected.subject || '(no subject)'}</h2>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-4 space-y-1">
                    <div><strong>From:</strong> {selected.full_name}</div>
                    <div><strong>Email:</strong> {selected.email}</div>
                    <div><strong>Date:</strong> {new Date(selected.created_at).toLocaleString()}</div>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap mb-4">{selected.message}</p>
                  <div className="flex gap-2">
                    <a href={`mailto:${selected.email}?subject=Re: ${selected.subject || ''}`}
                      className="bg-sky-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-sky-600">Reply via Email</a>
                    <button onClick={() => archive(selected.id)}
                      className="border border-gray-300 px-4 py-2 rounded-lg text-sm text-gray-700 hover:bg-gray-50">Archive</button>
                  </div>
                </>
              ) : <div className="text-gray-500 text-center py-12">Select a message to read</div>}
            </div>
          </div>
        )}
      </main>
    </AdminLayout>
  );
}