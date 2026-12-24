import { getApiBase } from '../../services/apiConfig.js';
import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const token = localStorage.getItem('ytgi_access_token');
  const base = getApiBase();
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const load = () => {
    setLoading(true);
    fetch(`${base}/admin/messages`, { headers })
      .then((r) => r.json())
      .then((d) => {
        setMessages(Array.isArray(d) ? d : []);
        if (!selected && Array.isArray(d) && d.length > 0) setSelected(d[0]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const markRead = async (id) => {
    await fetch(`${base}/admin/messages/${id}`, {
      method: 'PATCH', headers,
      body: JSON.stringify({ status: 'READ' }),
    });
    load();
  };

  const archive = async (id) => {
    await fetch(`${base}/admin/messages/${id}`, {
      method: 'PATCH', headers,
      body: JSON.stringify({ status: 'ARCHIVED' }),
    });
    load();
  };

  return (
    <AdminLayout>
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800 px-6 py-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Messages</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          {messages.length} total · {messages.filter((m) => m.status === 'NEW').length} new
        </p>
      </header>

      <main className="flex-1 overflow-hidden bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {loading ? (
          <div className="p-6 text-slate-500">Loading...</div>
        ) : (
          <div className="grid lg:grid-cols-[380px_1fr] h-[calc(100vh-160px)]">
            {/* Message list */}
            <div className="border-r border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 overflow-y-auto">
              {messages.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setSelected(m);
                    if (m.status === 'NEW') markRead(m.id);
                  }}
                  className={`w-full text-left px-5 py-4 border-b border-slate-100 dark:border-slate-800 hover:bg-sky-50 dark:hover:bg-sky-900/20 transition ${
                    selected?.id === m.id ? 'bg-sky-50 dark:bg-sky-900/30 border-l-4 border-l-sky-500' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                      {m.full_name}
                    </span>
                    {m.status === 'NEW' && (
                      <span className="w-2 h-2 rounded-full bg-sky-500 shrink-0" />
                    )}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 truncate mb-1">
                    {m.subject || '(no subject)'}
                  </div>
                  <div className="text-xs text-slate-400 truncate">{m.email}</div>
                </button>
              ))}
              {messages.length === 0 && (
                <div className="p-8 text-center text-sm text-slate-500">
                  <i className="lucide lucide-mail-open !text-[32px] mb-2 opacity-40" />
                  <p>No messages yet</p>
                </div>
              )}
            </div>

            {/* Detail pane */}
            <div className="overflow-y-auto bg-white dark:bg-slate-900/30">
              {selected ? (
                <div className="p-8 max-w-3xl">
                  <div className="flex items-start justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">
                        {selected.subject || '(no subject)'}
                      </h2>
                      <div className="text-sm text-slate-500 dark:text-slate-400">
                        From <span className="font-semibold text-slate-700 dark:text-slate-300">{selected.full_name}</span> · {new Date(selected.created_at).toLocaleString()}
                      </div>
                    </div>
                    <span className={`text-xs px-3 py-1 rounded-full font-medium shrink-0 ${
                      selected.status === 'NEW' ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {selected.status}
                    </span>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-5 mb-6 border border-slate-100 dark:border-slate-700">
                    <div className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {selected.message}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <a
                      href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject || 'YTGI message')}`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-500 text-white text-sm font-semibold hover:bg-sky-600"
                    >
                      <i className="lucide lucide-mail !text-[16px]" />
                      Reply via Email
                    </a>
                    <button
                      onClick={() => archive(selected.id)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <i className="lucide lucide-archive !text-[16px]" />
                      Archive
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400">
                  <div className="text-center">
                    <i className="lucide lucide-mail !text-[48px] mb-3 opacity-40" />
                    <p>Select a message to read</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </AdminLayout>
  );
}