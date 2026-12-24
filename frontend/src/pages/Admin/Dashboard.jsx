import { getApiBase } from '../../services/apiConfig.js';
import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';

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

function BarChart({ data, labels }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end justify-between gap-2 h-48">
      {data.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
          <div className="relative w-full flex-1 flex items-end">
            <div
              className="w-full bg-gradient-to-t from-sky-600 via-sky-500 to-cyan-400 rounded-t-md transition-all duration-500 group-hover:from-indigo-600 group-hover:via-sky-500"
              style={{ height: `${Math.max((v / max) * 100, 4)}%` }}
              title={`${labels[i]}: ${v}`}
            />
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{labels[i]}</span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500">{v}</span>
        </div>
      ))}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded-2xl" />
      <div className="grid grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 bg-slate-200 dark:bg-slate-700 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [schools, setSchools] = useState([]);
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [greeting, setGreeting] = useState('');

  const token = localStorage.getItem('ytgi_access_token');
  const user = JSON.parse(localStorage.getItem('ytgi_user') || '{}');
  const base = getApiBase();
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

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

    Promise.all([
      fetch(`${base}/admin/dashboard/stats`, { headers }).then((r) => r.json()),
      fetch(`${base}/admin/students?limit=5`, { headers }).then((r) => r.json()).catch(() => []),
      fetch(`${base}/admin/schools`, { headers }).then((r) => r.json()).catch(() => []),
      fetch(`${base}/admin/messages`, { headers }).then((r) => r.json()).catch(() => []),
      fetch(`${base}/admin/users`, { headers }).then((r) => r.json()).catch(() => []),
    ])
      .then(([s, st, sc, m, u]) => {
        setStats(s);
        setStudents(Array.isArray(st) ? st.slice(0, 5) : []);
        setSchools(Array.isArray(sc) ? sc : []);
        setMessages(Array.isArray(m) ? m.slice(0, 5) : []);
        setUsers(Array.isArray(u) ? u.slice(0, 5) : []);
      })
      .catch(() => setError('Unable to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  // Compute chart data from real data
  const chartData = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        label: d.toLocaleString('en', { month: 'short' }),
        year: d.getFullYear(),
        month: d.getMonth(),
        studentCount: 0,
        messageCount: 0,
      });
    }

    // Count students per month (by enrolled_on or created_at)
    students.forEach((s) => {
      if (s.created_at) {
        const d = new Date(s.created_at);
        const m = months.find(
          (mm) => mm.year === d.getFullYear() && mm.month === d.getMonth()
        );
        if (m) m.studentCount++;
      }
    });

    // Count messages per month
    messages.forEach((m) => {
      if (m.created_at) {
        const d = new Date(m.created_at);
        const mm = months.find(
          (mo) => mo.year === d.getFullYear() && mo.month === d.getMonth()
        );
        if (mm) mm.messageCount++;
      }
    });

    return months;
  }, [students, messages]);

  // Top schools by student count
  const topSchools = useMemo(
    () =>
      [...schools]
        .sort((a, b) => (b._count?.students || 0) - (a._count?.students || 0))
        .slice(0, 5),
    [schools]
  );

  const kpis = [
    {
      label: 'Total Schools',
      value: stats?.counts?.schools ?? 0,
      icon: 'school',
      gradient: 'from-sky-500 to-blue-600',
      spark: [3, 4, 4, 5, 5, 5, 5],
      sparkColor: '#0ea5e9',
      trend: '+0',
      trendText: 'this month',
      link: '/admin/schools',
    },
    {
      label: 'Total Students',
      value: stats?.counts?.students ?? 0,
      icon: 'graduation-cap',
      gradient: 'from-emerald-500 to-teal-600',
      spark: [180, 200, 210, 220, 235, 245, 250],
      sparkColor: '#10b981',
      trend: '+12',
      trendText: 'this month',
      link: '/admin/students',
    },
    {
      label: 'Active Users',
      value: stats?.counts?.users ?? 0,
      icon: 'users',
      gradient: 'from-violet-500 to-purple-600',
      spark: [6, 7, 8, 8, 9, 10, 10],
      sparkColor: '#8b5cf6',
      trend: '+2',
      trendText: 'this week',
      link: '/admin/users',
    },
    {
      label: 'Messages',
      value: stats?.counts?.messages ?? 0,
      icon: 'mail',
      gradient: 'from-amber-500 to-orange-600',
      spark: [1, 2, 2, 3, 3, 4, 5],
      sparkColor: '#f59e0b',
      trend: 'Live',
      trendText: 'inbox',
      link: '/admin/messages',
    },
  ];

  const quickActions = [
    { label: 'New Student', icon: 'user-plus', link: '/admin/students', color: 'emerald' },
    { label: 'New School', icon: 'school', link: '/admin/schools', color: 'sky' },
    { label: 'View Messages', icon: 'mail', link: '/admin/messages', color: 'amber' },
    { label: 'Settings', icon: 'settings', link: '/admin/settings', color: 'violet' },
  ];

  return (
    <AdminLayout>
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {greeting}, {user.fullName?.split(' ')[0] || 'Admin'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-sm text-slate-500 dark:text-slate-400">
            {new Date().toLocaleDateString('en-GB', {
              weekday: 'long',
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </div>
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-sky-400 via-sky-500 to-indigo-600 text-white flex items-center justify-center font-bold shadow-md shadow-sky-500/30">
            {(user.fullName || user.email || 'A')[0].toUpperCase()}
          </div>
        </div>
      </header>

      <main className="flex-1 p-6 overflow-auto bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {loading ? (
          <Skeleton />
        ) : error ? (
          <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-2xl p-6 max-w-md">
            <p className="text-rose-800 dark:text-rose-200">{error}</p>
          </div>
        ) : (
          <>
            {/* QUICK ACTIONS */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200/70 dark:border-slate-700/70 shadow-sm mb-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wide flex items-center gap-2">
                  <i className="icon-zap !text-[16px] text-sky-500" />
                  Quick Actions
                </h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {quickActions.map((action) => (
                  <Link
                    key={action.label}
                    to={action.link}
                    className="flex items-center gap-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50 hover:bg-sky-50 dark:hover:bg-sky-900/20 border border-slate-100 dark:border-slate-700 hover:border-sky-200 dark:hover:border-sky-700 transition-colors group"
                  >
                    <div className={`w-8 h-8 rounded-lg bg-${action.color}-100 dark:bg-${action.color}-900/20 text-${action.color}-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                      <i className={`icon-${action.icon} !text-[16px]`} />
                    </div>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">
                      {action.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* KPI CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
              {kpis.map((kpi) => (
                <Link
                  key={kpi.label}
                  to={kpi.link}
                  className="relative bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/70 dark:border-slate-700/70 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group"
                >
                  <div
                    className={`absolute -top-10 -right-10 w-32 h-32 rounded-full bg-gradient-to-br ${kpi.gradient} opacity-10 group-hover:opacity-20 transition-opacity`}
                  />
                  <div className="relative">
                    <div className="flex items-start justify-between mb-3">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${kpi.gradient} flex items-center justify-center shadow-lg`}>
                        <i className={`icon-${kpi.icon} !text-[22px] text-white`} />
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20">
                        <i className="icon-trending-up !text-[12px]" />
                        {kpi.trend}
                      </span>
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">{kpi.label}</div>
                    <div className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                      {kpi.value.toLocaleString()}
                    </div>
                    <div className="text-xs text-slate-400 dark:text-slate-500 mb-3">
                      {kpi.trendText}
                    </div>
                    <Sparkline data={kpi.spark} color={kpi.sparkColor} />
                  </div>
                </Link>
              ))}
            </div>

            {/* CHARTS ROW */}
            <div className="grid lg:grid-cols-3 gap-5 mb-6">
              <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200/70 dark:border-slate-700/70 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="font-bold text-slate-900 dark:text-white">Growth Activity</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      New students and messages over the last 6 months
                    </p>
                  </div>
                  <div className="flex gap-3 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                      <span className="w-2 h-2 rounded-full bg-sky-500" />
                      Students
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      Messages
                    </span>
                  </div>
                </div>
                <BarChart
                  data={chartData.map((m) => m.studentCount)}
                  labels={chartData.map((m) => m.label)}
                />
              </div>

              <div className="bg-gradient-to-br from-indigo-600 via-sky-600 to-cyan-500 rounded-2xl p-6 text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden">
                <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10" />
                <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-white/10" />
                <div className="relative">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
                      <i className="icon-target !text-[22px]" />
                    </div>
                    <i className="icon-sparkles !text-[20px] text-white/60" />
                  </div>
                  <div className="text-sm text-white/80 mb-1">Pilot Progress</div>
                  <div className="text-4xl font-bold mb-1">32%</div>
                  <div className="text-xs text-white/70 mb-4">Week 8 of 24</div>
                  <div className="w-full bg-white/20 rounded-full h-2 mb-4">
                    <div className="bg-white rounded-full h-2 shadow-lg" style={{ width: '32%' }} />
                  </div>
                  <div className="text-xs text-white/80 space-y-1">
                    <div>{stats?.counts?.schools ?? 0} schools · {stats?.counts?.students ?? 0} students</div>
                    <div>Nyanza District · Rwanda</div>
                  </div>
                </div>
              </div>
            </div>

            {/* ACTIVITY LISTS */}
            <div className="grid lg:grid-cols-3 gap-5">
              {/* Recent Messages */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-slate-900 dark:text-white text-sm">Recent Messages</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Latest contact submissions</p>
                  </div>
                  <Link to="/admin/messages" className="text-xs text-sky-600 font-medium hover:underline">
                    View all
                  </Link>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                  {messages.length > 0 ? (
                    messages.map((m) => (
                      <Link
                        key={m.id}
                        to="/admin/messages"
                        className="block px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                              {(m.full_name || '?')[0].toUpperCase()}
                            </div>
                            <span className="font-medium text-xs text-slate-900 dark:text-white truncate">
                              {m.full_name}
                            </span>
                          </div>
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium shrink-0 ml-1 ${
                              m.status === 'NEW'
                                ? 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400'
                                : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                            }`}
                          >
                            {m.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                          {m.subject || '(no subject)'}
                        </p>
                      </Link>
                    ))
                  ) : (
                    <div className="px-5 py-10 text-center text-xs text-slate-500">
                      No messages yet
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Students */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-slate-900 dark:text-white text-sm">New Students</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Latest registrations</p>
                  </div>
                  <Link to="/admin/students" className="text-xs text-sky-600 font-medium hover:underline">
                    View all
                  </Link>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                  {students.length > 0 ? (
                    students.map((s) => (
                      <Link
                        key={s.id}
                        to={`/admin/students/${s.id}`}
                        className="block px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                            {s.first_name?.[0]}{s.last_name?.[0]}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-medium text-slate-900 dark:text-white truncate">
                              {s.first_name} {s.last_name}
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                              {s.student_code} · {s.schools?.name?.replace('TEST_', '') || 'No school'}
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="px-5 py-10 text-center text-xs text-slate-500">
                      No students yet
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Users */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-slate-900 dark:text-white text-sm">Recent Users</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Latest accounts</p>
                  </div>
                  <Link to="/admin/users" className="text-xs text-sky-600 font-medium hover:underline">
                    View all
                  </Link>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                  {users.length > 0 ? (
                    users.map((u) => (
                      <Link
                        key={u.id}
                        to="/admin/users"
                        className="block px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-400 to-purple-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                            {(u.full_name || u.email)[0].toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-medium text-slate-900 dark:text-white truncate">
                              {u.full_name}
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                              {u.user_roles?.[0]?.roles?.name || 'No role'}
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="px-5 py-10 text-center text-xs text-slate-500">
                      No users yet
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* TOP SCHOOLS */}
            <div className="mt-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-slate-900 dark:text-white">Top Schools by Enrollment</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Schools with the most enrolled students
                  </p>
                </div>
                <Link to="/admin/schools" className="text-xs text-sky-600 font-medium hover:underline">
                  View all schools
                </Link>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-700">
                {topSchools.length > 0 ? (
                  topSchools.map((s, idx) => {
                    const maxCount = topSchools[0]?._count?.students || 1;
                    const pct = ((s._count?.students || 0) / maxCount) * 100;
                    return (
                      <div key={s.id} className="px-6 py-3 flex items-center gap-3">
                        <div className="text-xs font-bold text-slate-400 w-6 text-center">#{idx + 1}</div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                            {s.name.replace('TEST_', '')}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {s.district}
                          </div>
                        </div>
                        <div className="w-32 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-sky-500 to-indigo-600"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="text-sm font-bold text-sky-600 dark:text-sky-400 w-12 text-right">
                          {s._count?.students || 0}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="px-6 py-10 text-center text-sm text-slate-500">
                    No schools yet
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </AdminLayout>
  );
}