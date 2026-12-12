import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const MENU_GROUPS = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', path: '/admin', icon: 'layout-dashboard' },
    ],
  },
  {
    label: 'Programs',
    items: [
      { label: 'Schools', path: '/admin/schools', icon: 'school' },
      { label: 'Students', path: '/admin/students', icon: 'users' },
      { label: 'Users', path: '/admin/users', icon: 'user-check' },
    ],
  },
  {
    label: 'Content',
    items: [
      { label: 'Messages', path: '/admin/messages', icon: 'mail' },
      { label: 'Newsletter', path: '/admin/newsletter', icon: 'at-sign' },
      { label: 'Social Media', path: '/admin/social-media', icon: 'share-2' },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Profile', path: '/admin/profile', icon: 'user-circle' },
      { label: 'Settings', path: '/admin/settings', icon: 'settings' },
    ],
  },
];

// Flat list for breadcrumb lookup
const ALL_ITEMS = MENU_GROUPS.flatMap((g) => g.items);

export default function AdminLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('ytgp_user') || '{}');

  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('ytgp_sidebar_collapsed') === 'true';
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const profileRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('ytgp_sidebar_collapsed', collapsed);
  }, [collapsed]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  const logout = () => {
    localStorage.removeItem('ytgp_access_token');
    localStorage.removeItem('ytgp_user');
    navigate('/login');
  };

  const currentPage = ALL_ITEMS.find((i) => i.path === location.pathname) || ALL_ITEMS[0];
  const isActive = (path) =>
    path === '/admin'
      ? location.pathname === '/admin'
      : location.pathname === path || location.pathname.startsWith(path + '/');

  const initial = (user.fullName || user.email || 'A')[0].toUpperCase();

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-slate-900">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          ${collapsed ? 'lg:w-[76px]' : 'lg:w-64'}
          w-64
          bg-white dark:bg-slate-800
          border-r border-gray-200 dark:border-slate-700
          flex flex-col shrink-0
          fixed lg:sticky top-0 h-screen z-50
          transition-all duration-200
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Brand */}
        <div className="h-16 border-b border-gray-200 dark:border-slate-700 flex items-center gap-3 px-4 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center text-white font-bold shrink-0">
            Y
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="font-bold text-sm text-gray-900 dark:text-white truncate">
                YTGP Admin
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                Management Portal
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2">
          {MENU_GROUPS.map((group) => (
            <div key={group.label} className="mb-4">
              {!collapsed && (
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                  {group.label}
                </div>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      title={collapsed ? item.label : undefined}
                      className={`
                        group relative flex items-center gap-3 px-3 py-2 rounded-lg text-sm
                        transition-all
                        ${
                          active
                            ? 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 font-semibold'
                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-white'
                        }
                        ${collapsed ? 'justify-center' : ''}
                      `}
                    >
                      {active && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-sky-500 rounded-r-full" />
                      )}
                      <i className={`lucide lucide-${item.icon} text-lg shrink-0`} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-gray-200 dark:border-slate-700 p-2">
          <Link
            to="/"
            title="Back to public site"
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors ${collapsed ? 'justify-center' : ''}`}
          >
            <i className="lucide lucide-arrow-left text-lg shrink-0" />
            {!collapsed && <span>Public Site</span>}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`hidden lg:flex w-full items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors ${collapsed ? 'justify-center' : ''}`}
          >
            <i className={`lucide lucide-${collapsed ? 'chevrons-right' : 'chevrons-left'} text-lg shrink-0`} />
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 w-full">
        {/* Top bar */}
        <header className="h-16 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-4 lg:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          {/* Left — menu + breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700"
              aria-label="Open menu"
            >
              <i className="lucide lucide-menu text-xl" />
            </button>
            <div className="hidden md:flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <span>Admin</span>
              <i className="lucide lucide-chevron-right text-xs" />
              <span className="font-medium text-gray-900 dark:text-white">
                {currentPage.label}
              </span>
            </div>
            <div className="md:hidden font-bold text-gray-900 dark:text-white truncate">
              {currentPage.label}
            </div>
          </div>

          {/* Right — search, notifications, profile */}
          <div className="flex items-center gap-2">
            {/* Search (placeholder — always visible on md+) */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-slate-700 text-sm text-gray-500 dark:text-gray-400 w-64">
              <i className="lucide lucide-search text-base" />
              <input
                type="text"
                placeholder="Search..."
                className="bg-transparent border-none outline-none text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 w-full"
              />
            </div>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                aria-label="Notifications"
              >
                <i className="lucide lucide-bell text-lg text-gray-600 dark:text-gray-400" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-700">
                    <div className="font-semibold text-sm text-gray-900 dark:text-white">Notifications</div>
                  </div>
                  <div className="max-h-64 overflow-y-auto p-2">
                    <div className="px-3 py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                      No new notifications
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Profile dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                aria-label="Profile menu"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 text-white flex items-center justify-center text-sm font-bold">
                  {initial}
                </div>
                <div className="hidden md:block text-left">
                  <div className="text-xs font-semibold text-gray-900 dark:text-white truncate max-w-[100px]">
                    {user.fullName || 'Admin'}
                  </div>
                  <div className="text-[10px] text-gray-500 dark:text-gray-400 truncate max-w-[100px]">
                    {user.roles?.[0] || 'SUPER_ADMIN'}
                  </div>
                </div>
                <i className="lucide lucide-chevron-down text-xs text-gray-400 hidden md:block" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-700">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {user.fullName || 'Admin'}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {user.email}
                    </div>
                  </div>
                  <div className="p-1">
                    <Link
                      to="/admin/profile"
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700"
                    >
                      <i className="lucide lucide-user-circle text-base" />
                      My Profile
                    </Link>
                    <Link
                      to="/admin/settings"
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700"
                    >
                      <i className="lucide lucide-settings text-base" />
                      Settings
                    </Link>
                    <Link
                      to="/"
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700"
                    >
                      <i className="lucide lucide-external-link text-base" />
                      Public Site
                    </Link>
                  </div>
                  <div className="p-1 border-t border-gray-100 dark:border-slate-700">
                    <button
                      onClick={logout}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <i className="lucide lucide-log-out text-base" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}