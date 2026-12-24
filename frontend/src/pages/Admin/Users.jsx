import { getApiBase } from '../../services/apiConfig.js';
import { useState, useEffect, useMemo } from 'react';
import AdminLayout from '../../components/AdminLayout';
import {
  WorkspaceHeader,
  CommandBar,
  Tabs,
  EmptyState,
  Skeleton,
  SlideOver,
} from '../../components/admin/Workspace';

const ROLE_COLORS = {
  SUPER_ADMIN: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
  SYSTEM_ADMIN: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300',
  ADMIN: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',
  PROGRAM_MANAGER: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
  STAFF: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  COUNSELLOR: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  MENTOR: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300',
  SCHOOL_FOCAL_PERSON: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sort, setSort] = useState('created_desc');
  const [detailId, setDetailId] = useState(null);
  const [newModal, setNewModal] = useState(false);
  const [editModal, setEditModal] = useState(null);
  const [resetModal, setResetModal] = useState(null);
  const [form, setForm] = useState({});
  const [resetPw, setResetPw] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const token = localStorage.getItem('ytgi_access_token');
  const base = getApiBase();
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const load = () => {
    setLoading(true);
    Promise.all([
      fetch(`${base}/admin/users`, { headers }).then((r) => r.json()),
      fetch(`${base}/admin/roles`, { headers }).then((r) => r.json()),
    ])
      .then(([u, r]) => {
        setUsers(Array.isArray(u) ? u : []);
        setRoles(Array.isArray(r) ? r : []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = useMemo(() => {
    let list = users.filter(
      (u) =>
        !search ||
        u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase())
    );

    if (roleFilter) {
      list = list.filter((u) =>
        u.user_roles?.some((ur) => ur.roles?.name === roleFilter)
      );
    }
    if (statusFilter === 'active') list = list.filter((u) => u.is_active);
    if (statusFilter === 'inactive') list = list.filter((u) => !u.is_active);

    return [...list].sort((a, b) => {
      if (sort === 'name_asc') return (a.full_name || '').localeCompare(b.full_name || '');
      if (sort === 'name_desc') return (b.full_name || '').localeCompare(a.full_name || '');
      if (sort === 'created_desc') return new Date(b.created_at) - new Date(a.created_at);
      if (sort === 'created_asc') return new Date(a.created_at) - new Date(b.created_at);
      return 0;
    });
  }, [users, search, roleFilter, statusFilter, sort]);

  const stats = [
    { label: 'Total', value: users.length },
    { label: 'Active', value: users.filter((u) => u.is_active).length },
    { label: 'Inactive', value: users.filter((u) => !u.is_active).length },
  ];

  const tabs = [
    { key: 'all', label: 'All', count: users.length },
    { key: 'active', label: 'Active', count: users.filter((u) => u.is_active).length },
    { key: 'inactive', label: 'Inactive', count: users.filter((u) => !u.is_active).length },
  ];

  const openNew = () => {
    setForm({ full_name: '', email: '', phone: '', password: '', role_name: '' });
    setFormError('');
    setNewModal(true);
  };

  const openEdit = (user) => {
    setForm({
      id: user.id,
      full_name: user.full_name || '',
      phone: user.phone || '',
      role_name: user.user_roles?.[0]?.roles?.name || '',
    });
    setFormError('');
    setEditModal(user);
  };

  const createUser = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const res = await fetch(`${base}/admin/users`, {
        method: 'POST',
        headers,
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Creation failed');
        return;
      }
      setNewModal(false);
      load();
    } catch {
      setFormError('Network error');
    } finally {
      setSaving(false);
    }
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      // Update basic info
      const res1 = await fetch(`${base}/admin/users/${form.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ full_name: form.full_name, phone: form.phone }),
      });
      if (!res1.ok) {
        const data = await res1.json();
        setFormError(data.error || 'Save failed');
        return;
      }

      // Update role if changed
      const currentRole = editModal.user_roles?.[0]?.roles?.name;
      if (form.role_name && form.role_name !== currentRole) {
        const res2 = await fetch(`${base}/admin/users/${form.id}/roles`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ role_name: form.role_name }),
        });
        if (!res2.ok) {
          const data = await res2.json();
          setFormError(data.error || 'Role update failed');
          return;
        }
      }

      setEditModal(null);
      load();
    } catch {
      setFormError('Network error');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (user) => {
    await fetch(`${base}/admin/users/${user.id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ is_active: !user.is_active }),
    });
    load();
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${base}/admin/users/${resetModal.id}/reset-password`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ new_password: resetPw }),
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error || 'Reset failed');
        return;
      }
      setResetModal(null);
      setResetPw('');
      alert('Password reset successfully');
    } finally {
      setSaving(false);
    }
  };

  const exportCSV = () => {
    const rows = filtered.map((u) => [
      u.full_name,
      u.email,
      u.phone || '',
      u.user_roles?.map((ur) => ur.roles?.name).join('; ') || '',
      u.is_active ? 'Active' : 'Inactive',
      u.last_login_at ? new Date(u.last_login_at).toISOString() : 'Never',
    ]);
    const csv = [['Name', 'Email', 'Phone', 'Role', 'Status', 'Last login'], ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `YTGI-users-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const detailUser = users.find((u) => u.id === detailId);

  return (
    <AdminLayout>
      <WorkspaceHeader
        title="Users"
        description="Manage all system users and their roles"
        breadcrumb={[{ label: 'Admin', href: '/admin' }, { label: 'Users' }]}
        stats={stats}
        actions={
          <>
            <button
              onClick={exportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              <i className="icon-download !text-[16px]" />
              Export
            </button>
            <button
              onClick={openNew}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg shadow-sky-500/20 transition"
            >
              <i className="icon-user-plus !text-[16px]" />
              New User
            </button>
          </>
        }
      />

      <CommandBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name or email..."
        filters={[
          {
            key: 'role',
            value: roleFilter,
            onChange: setRoleFilter,
            options: [
              { value: '', label: 'All roles' },
              ...roles.map((r) => ({ value: r.name, label: r.name })),
            ],
          },
        ]}
        sortOptions={[
          { value: 'created_desc', label: 'Newest first' },
          { value: 'created_asc', label: 'Oldest first' },
          { value: 'name_asc', label: 'Name A–Z' },
          { value: 'name_desc', label: 'Name Z–A' },
        ]}
        activeSort={sort}
        onSortChange={setSort}
      />

      <Tabs tabs={tabs} activeTab={statusFilter} onChange={setStatusFilter} />

      <main className="flex-1 p-6 overflow-auto bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {loading ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <Skeleton rows={8} columns={4} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <EmptyState
              icon="users"
              title={search ? `No users match "${search}"` : 'No users yet'}
              description={
                search ? 'Try adjusting your search or filters.' : 'Add your first user to get started.'
              }
              action={
                <button
                  onClick={openNew}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg transition"
                >
                  <i className="icon-user-plus !text-[16px]" />
                  Add User
                </button>
              }
            />
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">User</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Role</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Last login</th>
                    <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {filtered.map((u) => {
                    const roleName = u.user_roles?.[0]?.roles?.name;
                    const roleClass = ROLE_COLORS[roleName] || 'bg-slate-100 text-slate-700';
                    const initials = (u.full_name || u.email || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
                    return (
                      <tr
                        key={u.id}
                        className="hover:bg-sky-50/50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer"
                        onClick={() => setDetailId(u.id)}
                      >
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <div className="font-medium text-sm text-slate-900 dark:text-white truncate">
                                {u.full_name}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {u.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-3">
                          <div className="flex flex-wrap gap-1">
                            {u.user_roles?.map((ur) => (
                              <span
                                key={ur.roles?.name}
                                className={`text-xs px-2 py-0.5 rounded-full font-medium ${ROLE_COLORS[ur.roles?.name] || 'bg-slate-100 text-slate-700'}`}
                              >
                                {ur.roles?.name}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-3 text-sm text-slate-600 dark:text-slate-400">
                          {u.last_login_at
                            ? new Date(u.last_login_at).toLocaleDateString()
                            : 'Never'}
                        </td>
                        <td className="px-6 py-3 text-center">
                          <span
                            className={`text-xs px-2 py-1 rounded-full font-medium ${
                              u.is_active
                                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20'
                                : 'bg-slate-100 text-slate-600 dark:bg-slate-700'
                            }`}
                          >
                            {u.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => openEdit(u)}
                            className="text-sky-600 text-sm font-medium hover:underline mr-3"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => toggleActive(u)}
                            className="text-slate-600 dark:text-slate-400 text-sm font-medium hover:underline"
                          >
                            {u.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Detail slide-over */}
      <SlideOver
        open={!!detailId}
        onClose={() => setDetailId(null)}
        title={detailUser?.full_name || ''}
        width="md"
      >
        {detailUser && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-700">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-600 text-white flex items-center justify-center text-xl font-bold">
                {(detailUser.full_name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('')}
              </div>
              <div>
                <div className="font-bold text-lg text-slate-900 dark:text-white">
                  {detailUser.full_name}
                </div>
                <div className="text-sm text-slate-500 dark:text-slate-400">
                  {detailUser.email}
                </div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {detailUser.user_roles?.map((ur) => (
                    <span
                      key={ur.roles?.name}
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${ROLE_COLORS[ur.roles?.name] || 'bg-slate-100 text-slate-700'}`}
                    >
                      {ur.roles?.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Phone</div>
                <div className="text-sm text-slate-900 dark:text-white">{detailUser.phone || '—'}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Status</div>
                <div className="text-sm text-slate-900 dark:text-white">
                  {detailUser.is_active ? 'Active' : 'Inactive'}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Created</div>
                <div className="text-sm text-slate-900 dark:text-white">
                  {new Date(detailUser.created_at).toLocaleDateString()}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Last login</div>
                <div className="text-sm text-slate-900 dark:text-white">
                  {detailUser.last_login_at
                    ? new Date(detailUser.last_login_at).toLocaleString()
                    : 'Never'}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => {
                  openEdit(detailUser);
                  setDetailId(null);
                }}
                className="w-full px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg transition"
              >
                Edit user
              </button>
              <button
                onClick={() => {
                  setResetModal(detailUser);
                  setResetPw('');
                  setDetailId(null);
                }}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition"
              >
                Reset password
              </button>
              <button
                onClick={() => {
                  toggleActive(detailUser);
                  setDetailId(null);
                }}
                className={`w-full px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  detailUser.is_active
                    ? 'text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20'
                    : 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
                }`}
              >
                {detailUser.is_active ? 'Deactivate account' : 'Activate account'}
              </button>
            </div>
          </div>
        )}
      </SlideOver>

      {/* Create modal */}
      {newModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setNewModal(false)}
        >
          <form
            onSubmit={createUser}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 dark:border-slate-700 max-h-[90vh] overflow-y-auto"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between sticky top-0 bg-white dark:bg-slate-800 z-10">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">New User</h3>
              <button
                type="button"
                onClick={() => setNewModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <i className="icon-x !text-[18px]" />
              </button>
            </div>

            {formError && (
              <div className="mx-6 mt-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-900/20 border border-rose-200 text-sm text-rose-700">
                {formError}
              </div>
            )}

            <div className="p-6 space-y-3">
              <Field label="Full name" required>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                />
              </Field>
              <Field label="Email" required>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                />
              </Field>
              <Field label="Phone">
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                />
              </Field>
              <Field label="Role" required>
                <select
                  required
                  value={form.role_name}
                  onChange={(e) => setForm({ ...form, role_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                >
                  <option value="">Select role...</option>
                  {roles.map((r) => (
                    <option key={r.name} value={r.name}>{r.name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Initial password" required>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                  placeholder="Min 8 characters"
                />
              </Field>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2 sticky bottom-0 bg-white dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setNewModal(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-sky-500 to-indigo-600 rounded-lg hover:shadow-lg disabled:opacity-50"
              >
                {saving ? 'Creating...' : 'Create user'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit modal */}
      {editModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setEditModal(null)}
        >
          <form
            onSubmit={saveEdit}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 dark:border-slate-700"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Edit User</h3>
              <button
                type="button"
                onClick={() => setEditModal(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <i className="icon-x !text-[18px]" />
              </button>
            </div>

            {formError && (
              <div className="mx-6 mt-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-900/20 text-sm text-rose-700">
                {formError}
              </div>
            )}

            <div className="p-6 space-y-3">
              <Field label="Full name">
                <input
                  type="text"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                />
              </Field>
              <Field label="Email (read-only)">
                <input
                  type="email"
                  value={editModal.email}
                  readOnly
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-500 text-sm"
                />
              </Field>
              <Field label="Phone">
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                />
              </Field>
              <Field label="Role">
                <select
                  value={form.role_name}
                  onChange={(e) => setForm({ ...form, role_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                >
                  {roles.map((r) => (
                    <option key={r.name} value={r.name}>{r.name}</option>
                  ))}
                </select>
                <p className="text-xs text-slate-500 mt-1">
                  Changing role will replace the user's current role.
                </p>
              </Field>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditModal(null)}
                className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-sky-500 to-indigo-600 rounded-lg hover:shadow-lg disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reset password modal */}
      {resetModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setResetModal(null)}
        >
          <form
            onSubmit={resetPassword}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-sm w-full border border-slate-200 dark:border-slate-700"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Reset Password</h3>
              <button
                type="button"
                onClick={() => setResetModal(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <i className="icon-x !text-[18px]" />
              </button>
            </div>

            <div className="p-6 space-y-3">
              <div className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg text-sm text-amber-800 dark:text-amber-200">
                <i className="icon-alert-triangle !text-[16px] mr-1" />
                You're resetting the password for <strong>{resetModal.email}</strong>
              </div>
              <Field label="New password" required>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={resetPw}
                  onChange={(e) => setResetPw(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                  placeholder="Min 8 characters"
                />
              </Field>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetModal(null)}
                className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm font-semibold text-white bg-rose-500 rounded-lg hover:bg-rose-600 disabled:opacity-50"
              >
                {saving ? 'Resetting...' : 'Reset password'}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
        {label}
        {required && <span className="text-rose-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}