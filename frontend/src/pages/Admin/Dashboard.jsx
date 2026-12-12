import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';

// Inline SVG sparkline — no external chart library needed
function Sparkline({ data, color = '#0ea5e9' }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * 100;
      const y = 40 - ((v - min) / range) * 40;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg viewBox="0 0 100 40" className="w-full h-12" preserveAspectRatio="none">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Simple bar chart
function BarChart({ data, labels }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end justify-between gap-2 h-40">
      {data.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-2">
          <div className="w-full bg-gray-100 dark:bg-slate-700 rounded-t-md relative flex-1 flex items-end">
            <div
              className="w-full bg-gradient-to-t from-sky-500 to-sky-400 rounded-t-md transition-all duration-500"
              style={{ height: `${(v / max) * 100}%` }}
            />
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const token = localStorage.getItem('ytgp_access_token');
  const user = JSON.parse(localStorage.getItem('ytgp_user') || '{}');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    if (!user.roles?.includes('SUPER_ADMIN')) {
      setError('Super Admin access required.');
      setLoading(false);
      return;
    }

    const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
    fetch(`${base}/admin/dashboard/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => {
        if (!r.ok) throw new Error('Failed to load');
        return r.json();
      })
      .then(setStats)
      .catch(() => setError('Unable to load dashboard. Please check your connection.'))
      .finally(() => setLoading(false));
  }, [token, navigate, user.roles]);

  const kpis = [
    {
      label: 'Total Schools',
      value: stats?.counts?.schools ?? 0,
      icon: 'school',
      color: '#0ea5e9',
      bg: 'bg-sky-50 dark:bg-sky-900/20',
      text: 'text-sky-600',
      trend: '+0',
      trendUp: true,
      spark: [3, 4, 4, 5, 5, 5, 5],
    },
    {
      label: 'Total Students',
      value: stats?.counts?.students ?? 0,
      icon: 'users',
      color: '#10b981',
      bg: 'bg-emerald-50 dark:bg-emerald-900/20',
      text: 'text-emerald-600',
      trend: '+12',
      trendUp: true,
      spark: [180, 200, 210, 220, 235, 245, 250],
    },
    {
      label: 'Active Users',
      value: stats?.counts?.users ?? 0,
      icon: 'user-check',
      color: '#8b5cf6',
      bg: 'bg-violet-50 dark:bg-violet-900/20',
      text: 'text-violet-600',
      trend: '+2',
      trendUp: true,
      spark: [6, 7, 8, 8, 9, 10, 10],
    },
    {
      label: 'Messages',
      value: stats?.counts?.messages ?? 0,
      icon: 'mail',
      color: '#f59e0b',
      bg: 'bg-amber-50 dark:bg-amber-900/20',
      text: 'text-amber-600',
      trend: 'Live',
      trendUp: true,
      spark: [1, 2, 2, 3, 3, 4, 5],
    },
  ];

  return (
    <AdminLayout>
      <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Overview of YTGP activity
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <span>{user.fullName || user.email}</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 text-white flex items-center justify-center font-bold">
            {(user.fullName || user.email || 'A')[0].toUpperCase()}
          </div>
        </div>
      </header>

      <main className="flex-1 p-6 overflow-auto bg-gray-50 dark:bg-slate-900">
        {loading ? (
          <div className="flex items-center justify-center h-64 text-gray-500 dark:text-gray-400">
            <div className="animate-pulse">Loading dashboard...</div>
          </div>
        ) : error ? (
          <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-2xl p-6 max-w-md">
            <p className="text-red-800 dark:text-red-200">{error}</p>
          </div>
        ) : (
          <>
            {/* KPI CARDS — Dribbble-style with sparklines */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
              {kpis.map((kpi) => (
                <div
                  key={kpi.label}
                  className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-11 h-11 rounded-xl ${kpi.bg} ${kpi.text} flex items-center justify-center`}>
                      <i className={`lucide lucide-${kpi.icon} text-xl`} />
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
                        kpi.trendUp
                          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20'
                          : 'bg-red-50 text-red-600 dark:bg-red-900/20'
                      }`}
                    >
                      <i className={`lucide lucide-trending-up text-xs ${kpi.trendUp ? '' : 'rotate-180'}`} />
                      {kpi.trend}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">{kpi.label}</div>
                  <div className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                    {kpi.value.toLocaleString()}
                  </div>
                  <Sparkline data={kpi.spark} color={kpi.color} />
                </div>
              ))}
            </div>

            {/* CHARTS ROW */}
            <div className="grid lg:grid-cols-3 gap-5 mb-6">
              {/* Main chart — 2 columns */}
              <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl p-6 border border-gray-100 dark:border-slate-700 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="font-semibold text-gray-900 dark:text-white">Program Activity</h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Last 6 months</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400">
                      <span className="w-2 h-2 rounded-full bg-sky-500" />
                      Sessions
                    </span>
                  </div>
                </div>
                <BarChart
                  data={[12, 24, 38, 52, 68, 85]}
                  labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']}
                />
              </div>

              {/* Right small card */}
              <div className="bg-gradient-to-br from-sky-500 to-sky-700 rounded-2xl p-6 text-white shadow-sm">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center">
                    <i className="lucide lucide-target text-xl" />
                  </div>
                  <i className="lucide lucide-sparkles text-white/60" />
                </div>
                <div className="text-sm text-sky-100 mb-1">Pilot Progress</div>
                <div className="text-3xl font-bold mb-1">32%</div>
                <div className="text-xs text-sky-100 mb-4">Week 8 of 24</div>
                <div className="w-full bg-white/20 rounded-full h-2 mb-4">
                  <div className="bg-white rounded-full h-2" style={{ width: '32%' }} />
                </div>
                <div className="text-xs text-sky-100">
                  5 schools · 250 students · 10 groups
                </div>
              </div>
            </div>

            {/* ACTIVITY LISTS */}
            <div className="grid lg:grid-cols-2 gap-5">
              {/* Recent Messages */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-gray-900 dark:text-white">Recent Messages</h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Latest contact form submissions</p>
                  </div>
                  <Link to="/admin/messages" className="text-sm text-sky-600 font-medium hover:underline">
                    View all
                  </Link>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-slate-700">
                  {stats?.recentMessages?.length > 0 ? (
                    stats.recentMessages.map((m) => (
                      <div key={m.id} className="px-6 py-3 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center text-xs font-bold">
                              {(m.full_name || '?')[0].toUpperCase()}
                            </div>
                            <span className="font-medium text-sm text-gray-900 dark:text-white">
                              {m.full_name}
                            </span>
                          </div>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              m.status === 'NEW'
                                ? 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400'
                                : 'bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-gray-400'
                            }`}
                          >
                            {m.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                          {m.subject || '(no subject)'}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400">
                      No messages yet
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Users */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-gray-900 dark:text-white">Recent Users</h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Latest accounts</p>
                  </div>
                  <Link to="/admin/users" className="text-sm text-sky-600 font-medium hover:underline">
                    View all
                  </Link>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-slate-700">
                  {stats?.recentUsers?.length > 0 ? (
                    stats.recentUsers.map((u) => (
                      <div key={u.id} className="px-6 py-3 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-400 to-violet-600 text-white flex items-center justify-center text-xs font-bold">
                          {(u.full_name || u.email)[0].toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {u.full_name}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {u.email}
                          </div>
                        </div>
                        <i className="lucide lucide-chevron-right text-gray-400 text-sm" />
                      </div>
                    ))
                  ) : (
                    <div className="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400">
                      No users yet
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </AdminLayout>
  );
}