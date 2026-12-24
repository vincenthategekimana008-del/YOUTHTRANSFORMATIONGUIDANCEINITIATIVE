import { getApiBase } from '../services/apiConfig.js';
import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AdminHeader from './admin/AdminHeader';
import AdminFooter from './admin/AdminFooter';
import { getBrandingSettings, resolveAssetUrl } from '../services/branding';

const MENU_GROUPS = [
  {
    id: 'overview',
    label: 'Overview',
    items: [{ label: 'Dashboard', path: '/admin', icon: 'layout-dashboard' }],
  },
  {
    id: 'geographic',
    label: 'Geographic',
    items: [
      { label: 'Provinces', path: '/admin/geo/provinces', icon: 'map' },
      { label: 'Districts', path: '/admin/geo/districts', icon: 'map-pin' },
      { label: 'Sectors', path: '/admin/geo/sectors', icon: 'map-pin' },
      { label: 'Cells', path: '/admin/geo/cells', icon: 'grid-3x3' },
      { label: 'Villages', path: '/admin/geo/villages', icon: 'home' },
    ],
  },
  {
    id: 'programs',
    label: 'Programs',
    items: [
      { label: 'Schools', path: '/admin/schools', icon: 'school' },
      { label: 'Students', path: '/admin/students', icon: 'graduation-cap' },
      { label: 'Groups', path: '/admin/groups', icon: 'users-round' },
      { label: 'Mentors', path: '/admin/mentors', icon: 'user-check' },
    ],
  },
  {
    id: 'content',
    label: 'Content',
    items: [
      { label: 'Messages', path: '/admin/messages', icon: 'mail', badgeKey: 'messages' },
      { label: 'Newsletter', path: '/admin/newsletter', icon: 'at-sign', badgeKey: 'newsletter' },
      { label: 'News & Stories', path: '/admin/news', icon: 'newspaper' },
      { label: 'Events', path: '/admin/events', icon: 'calendar-days' },
      { label: 'Social Media', path: '/admin/social-media', icon: 'share-2' },
      { label: 'Resources', path: '/admin/resources', icon: 'book-open' },
      { label: 'Co-Founders', path: '/admin/co-founders', icon: 'users-round', superAdminOnly: true },
    ],
  },
  {
    id: 'accounts',
    label: 'Accounts',
    items: [{ label: 'Users', path: '/admin/users', icon: 'users' }],
  },
  {
    id: 'system',
    label: 'System',
    items: [
      { label: 'Profile', path: '/admin/profile', icon: 'circle-user-round' },
      { label: 'Settings', path: '/admin/settings', icon: 'settings' },
    ],
  },
];

const ALL_ITEMS = MENU_GROUPS.flatMap((g) => g.items);

export default function AdminLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('ytgi_user') || '{}');
  const isSuperAdmin = !!user.roles?.includes('SUPER_ADMIN');
  const visibleGroups = MENU_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((item) => !item.superAdminOnly || isSuperAdmin),
  })).filter((g) => g.items.length > 0);

  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem('ytgi_sidebar_collapsed') === 'true'
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ytgi_favorites') || '[]');
    } catch {
      return [];
    }
  });
  const [collapsedGroups, setCollapsedGroups] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ytgi_collapsed_groups') || '[]');
    } catch {
      return [];
    }
  });
  const [recent, setRecent] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ytgi_sidebar_recent') || '[]');
    } catch {
      return [];
    }
  });
  const [badges, setBadges] = useState({ messages: 0, newsletter: 0 });
  const [backendOnline, setBackendOnline] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [branding, setBranding] = useState({});

  const userMenuRef = useRef(null);
  const token = localStorage.getItem('ytgi_access_token');
  const base = getApiBase();
  const logoUrl = resolveAssetUrl(branding['branding.logo_url']);

  useEffect(() => {
    let active = true;
    getBrandingSettings()
      .then((data) => active && setBranding(data || {}))
      .catch(() => {});
    const refresh = () =>
      getBrandingSettings()
        .then((data) => active && setBranding(data || {}))
        .catch(() => {});
    window.addEventListener('ytgi-branding-updated', refresh);
    return () => {
      active = false;
      window.removeEventListener('ytgi-branding-updated', refresh);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('ytgi_sidebar_collapsed', collapsed);
  }, [collapsed]);
  useEffect(() => {
    localStorage.setItem('ytgi_favorites', JSON.stringify(favorites));
  }, [favorites]);
  useEffect(() => {
    localStorage.setItem('ytgi_collapsed_groups', JSON.stringify(collapsedGroups));
  }, [collapsedGroups]);
  useEffect(() => {
    localStorage.setItem('ytgi_sidebar_recent', JSON.stringify(recent));
  }, [recent]);

  useEffect(() => {
    const item = ALL_ITEMS.find((i) => i.path === location.pathname);
    if (item) {
      setRecent((prev) => {
        const filtered = prev.filter((p) => p.path !== item.path);
        return [item, ...filtered].slice(0, 3);
      });
    }
  }, [location.pathname]);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handler = () => setMobileOpen((v) => !v);
    window.addEventListener('toggle-mobile-sidebar', handler);
    return () => window.removeEventListener('toggle-mobile-sidebar', handler);
  }, []);

  useEffect(() => {
    const handle = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  useEffect(() => {
    if (!token) return;
    const fetchBadges = async () => {
      try {
        const [mRes, nRes] = await Promise.all([
          fetch(`${base}/admin/messages`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${base}/admin/newsletter`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        const mData = await mRes.json();
        const nData = await nRes.json();
        setBadges({
          messages: Array.isArray(mData) ? mData.filter((m) => m.status === 'NEW').length : 0,
          newsletter: Array.isArray(nData) ? nData.filter((n) => n.is_active).length : 0,
        });
        setBackendOnline(true);
      } catch {
        setBackendOnline(false);
      }
    };
    fetchBadges();
    const interval = setInterval(fetchBadges, 60000);
    return () => clearInterval(interval);
  }, []);

  const toggleFavorite = (path, e) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) => (prev.includes(path) ? prev.filter((p) => p !== path) : [...prev, path]));
  };

  const toggleGroup = (groupId) => {
    setCollapsedGroups((prev) =>
      prev.includes(groupId) ? prev.filter((g) => g !== groupId) : [...prev, groupId]
    );
  };

  const logout = () => {
    localStorage.removeItem('ytgi_access_token');
    localStorage.removeItem('ytgi_user');
    navigate('/login');
  };

  const isActive = (path) =>
    path === '/admin'
      ? location.pathname === '/admin'
      : location.pathname === path || location.pathname.startsWith(path + '/');

  const initial = (user.fullName || user.email || 'A')[0].toUpperCase();

  const matchesSearch = (item) =>
    !searchQuery || item.label.toLowerCase().includes(searchQuery.toLowerCase());

  const renderItem = (item) => {
    if (!matchesSearch(item)) return null;
    const active = isActive(item.path);
    const isPinned = favorites.includes(item.path);
    const badge = item.badgeKey ? badges[item.badgeKey] : 0;

    return (
      <div key={item.path} className="relative group">
        <Link
          to={item.path}
          title={collapsed ? item.label : undefined}
          className={`
            relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
            transition-all duration-150
            ${
              active
                ? 'bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 text-white font-semibold shadow-lg shadow-sky-500/30'
                : 'text-slate-400 hover:bg-indigo-950/50 hover:text-white'
            }
            ${collapsed ? 'justify-center' : ''}
          `}
        >
          {active && !collapsed && (
            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-7 bg-white rounded-r-full shadow-lg shadow-white/50" />
          )}
          <i className={`icon-${item.icon} !text-[20px] shrink-0`} aria-hidden="true" />
          {!collapsed && (
            <>
              <span className="truncate flex-1">{item.label}</span>
              {badge > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold min-w-[18px] text-center">
                  {badge > 99 ? '99+' : badge}
                </span>
              )}
            </>
          )}
          {collapsed && badge > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-slate-900" />
          )}
        </Link>

        {!collapsed && (
          <button
            onClick={(e) => toggleFavorite(item.path, e)}
            className={`absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded transition-opacity ${
              isPinned ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            } ${active ? 'text-white hover:bg-white/20' : 'text-slate-500 hover:bg-slate-800 hover:text-amber-400'}`}
            aria-label={isPinned ? 'Remove favorite' : 'Add favorite'}
            title={isPinned ? 'Unpin' : 'Pin to favorites'}
          >
            <i className={`icon-${isPinned ? 'star-off' : 'star'} !text-[14px]`} />
          </button>
        )}
      </div>
    );
  };

  const renderGroup = (group) => {
    const visibleItems = group.items.filter(matchesSearch);
    if (visibleItems.length === 0) return null;
    const isCollapsed = collapsedGroups.includes(group.id);

    return (
      <div key={group.id} className="mb-3">
        {!collapsed && (
          <button
            onClick={() => toggleGroup(group.id)}
            className="w-full flex items-center justify-between px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-indigo-400/70 hover:text-indigo-300 transition-colors"
          >
            <span>{group.label}</span>
            <i className={`icon-chevron-${isCollapsed ? 'right' : 'down'} !text-[12px]`} />
          </button>
        )}
        {!isCollapsed && <div className="space-y-0.5">{visibleItems.map(renderItem)}</div>}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`
          ${collapsed ? 'lg:w-[88px]' : 'lg:w-[280px]'}
          w-[280px]
          bg-gradient-to-b from-[#0f172a] via-[#131c31] to-[#0a1120]
          text-slate-300
          border-r border-indigo-900/40
          shadow-2xl shadow-indigo-950/50
          flex flex-col shrink-0
          fixed lg:sticky top-0 h-screen z-50
          transition-all duration-200
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="h-16 border-b border-indigo-900/40 flex items-center gap-3 px-3 shrink-0">
          {logoUrl ? (
            <div className="w-11 h-11 rounded-xl bg-white p-1.5 shadow-lg shadow-indigo-500/30 ring-1 ring-sky-300/60 flex items-center justify-center shrink-0">
              <img src={logoUrl} alt="Website logo" className="w-full h-full object-contain" />
            </div>
          ) : (
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-indigo-500/40 shrink-0">
              Y
            </div>
          )}
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="font-bold text-sm text-white truncate">YTGI Admin</div>
              <div className="text-[11px] text-indigo-300/70 truncate">Management Portal</div>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg hover:bg-indigo-950/50 text-slate-400 hover:text-white transition-colors shrink-0"
            title={collapsed ? 'Expand' : 'Collapse'}
          >
            <i className={`icon-${collapsed ? 'chevrons-right' : 'chevrons-left'} !text-[16px]`} />
          </button>
        </div>

        {!collapsed && (
          <div className="px-3 py-2">
            <div className="relative">
              <i className="icon-search !text-[14px] absolute left-2.5 top-1/2 -translate-y-1/2 text-indigo-400/60" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter menu..."
                className="w-full pl-8 pr-2 py-1.5 rounded-md bg-indigo-950/50 border border-indigo-900/40 text-xs text-slate-200 placeholder-indigo-400/50 focus:outline-none focus:ring-1 focus:ring-sky-500"
              />
            </div>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto py-2 px-2">
          {favorites.length > 0 && !collapsed && (
            <div className="mb-3">
              <div className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-400/80 flex items-center gap-1">
                <i className="icon-star !text-[10px]" />
                Pinned
              </div>
              <div className="space-y-0.5">
                {favorites.map((path) => {
                  const item = ALL_ITEMS.find((i) => i.path === path);
                  return item ? renderItem(item) : null;
                })}
              </div>
            </div>
          )}

          {recent.length > 0 && !collapsed && !searchQuery && (
            <div className="mb-3 pb-2 border-b border-indigo-900/40">
              <div className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-indigo-400/70 flex items-center gap-1">
                <i className="icon-history !text-[10px]" />
                Recent
              </div>
              <div className="space-y-0.5">
                {recent
                  .filter((r) => !favorites.includes(r.path))
                  .slice(0, 2)
                  .map(renderItem)}
              </div>
            </div>
          )}

          {visibleGroups.map(renderGroup)}

          {searchQuery && visibleGroups.every((g) => g.items.filter(matchesSearch).length === 0) && (
            <div className="px-4 py-8 text-center text-xs text-indigo-400/70">
              No items match "{searchQuery}"
            </div>
          )}
        </nav>

        <div className="border-t border-indigo-900/40">
          {!collapsed && (
            <div className="px-3 py-2 flex items-center justify-between text-[10px] text-indigo-400/70 border-b border-indigo-900/40">
              <span className="flex items-center gap-1.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${backendOnline ? 'bg-emerald-500 shadow shadow-emerald-500/50' : 'bg-rose-500'}`}
                />
                {backendOnline ? 'Connected' : 'Offline'}
              </span>
              <button
                onClick={() => navigate('/')}
                className="flex items-center gap-1 hover:text-sky-400 transition-colors"
                title="Back to public site"
              >
                <i className="icon-external-link !text-[10px]" />
                Public
              </button>
            </div>
          )}

          <div className="p-2 relative" ref={userMenuRef}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className={`w-full flex items-center gap-2 p-2 rounded-lg hover:bg-indigo-950/50 transition-colors ${collapsed ? 'justify-center' : ''}`}
            >
              <div className="relative shrink-0">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 via-sky-500 to-indigo-600 text-white flex items-center justify-center text-sm font-bold shadow-md shadow-sky-500/30">
                  {initial}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-[#0f172a]" />
              </div>
              {!collapsed && (
                <div className="flex-1 min-w-0 text-left">
                  <div className="text-xs font-semibold text-white truncate">
                    {user.fullName || 'Admin'}
                  </div>
                  <div className="text-[10px] text-indigo-300/70 truncate">
                    {user.roles?.[0] || 'SUPER_ADMIN'}
                  </div>
                </div>
              )}
              {!collapsed && <i className="icon-chevron-up !text-[14px] text-slate-400" />}
            </button>

            {userMenuOpen && (
              <div
                className={`absolute ${collapsed ? 'left-full ml-2 bottom-0' : 'bottom-full mb-2 left-0 right-0'} bg-[#131c31] border border-indigo-900/60 rounded-xl shadow-2xl overflow-hidden z-50 w-56`}
              >
                <div className="px-4 py-3 border-b border-indigo-900/40">
                  <div className="text-sm font-semibold text-white truncate">
                    {user.fullName || 'Admin'}
                  </div>
                  <div className="text-xs text-indigo-300/70 truncate">{user.email}</div>
                </div>
                <div className="p-1">
                  <Link to="/admin/profile" className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-indigo-950/50 hover:text-white transition-colors">
                    <i className="icon-circle-user-round !text-[16px]" />
                    My Profile
                  </Link>
                  <Link to="/admin/settings" className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-indigo-950/50 hover:text-white transition-colors">
                    <i className="icon-settings !text-[16px]" />
                    Settings
                  </Link>
                  <Link to="/" className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-indigo-950/50 hover:text-white transition-colors">
                    <i className="icon-external-link !text-[16px]" />
                    Public Site
                  </Link>
                </div>
                <div className="p-1 border-t border-indigo-900/40">
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-rose-400 hover:bg-rose-900/20 transition-colors"
                  >
                    <i className="icon-log-out !text-[16px]" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 w-full">
        <AdminHeader currentPage={ALL_ITEMS.find((i) => i.path === location.pathname) || ALL_ITEMS[0]} />
        <main className="flex-1 overflow-auto">{children}</main>
        <AdminFooter />
      </div>
    </div>
  );
}