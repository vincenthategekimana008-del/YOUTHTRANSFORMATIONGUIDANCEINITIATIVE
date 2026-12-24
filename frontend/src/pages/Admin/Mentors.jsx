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

export default function AdminMentors() {
  const [mentors, setMentors] = useState([]);
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sort, setSort] = useState('name_asc');
  const [detailId, setDetailId] = useState(null);
  const [newModal, setNewModal] = useState(false);
  const [editModal, setEditModal] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [assigning, setAssigning] = useState({});

  const token = localStorage.getItem('ytgi_access_token');
  const base = getApiBase();
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const load = () => {
    setLoading(true);
    Promise.all([
      fetch(`${base}/admin/mentors`, { headers }).then((r) => r.json()),
      fetch(`${base}/admin/schools`, { headers }).then((r) => r.json()),
    ])
      .then(([m, s]) => {
        setMentors(Array.isArray(m) ? m : []);
        setSchools(Array.isArray(s) ? s : []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = useMemo(() => {
    let list = mentors.filter(
      (m) =>
        !search ||
        m.full_name.toLowerCase().includes(search.toLowerCase()) ||
        m.email.toLowerCase().includes(search.toLowerCase())
    );

    if (statusFilter === 'assigned') list = list.filter((m) => m.assignments?.length > 0);
    if (statusFilter === 'unassigned') list = list.filter((m) => !m.assignments?.length);

    return [...list].sort((a, b) => {
      if (sort === 'name_asc') return a.full_name.localeCompare(b.full_name);
      if (sort === 'name_desc') return b.full_name.localeCompare(a.full_name);
      if (sort === 'schools_desc') return (b.assignments?.length || 0) - (a.assignments?.length || 0);
      return 0;
    });
  }, [mentors, search, statusFilter, sort]);

  const stats = [
    { label: 'Total', value: mentors.length },
    { label: 'Assigned', value: mentors.filter((m) => m.assignments?.length > 0).length },
    { label: 'Unassigned', value: mentors.filter((m) => !m.assignments?.length).length },
  ];

  const tabs = [
    { key: 'all', label: 'All', count: mentors.length },
    { key: 'assigned', label: 'Assigned', count: mentors.filter((m) => m.assignments?.length > 0).length },
    { key: 'unassigned', label: 'Unassigned', count: mentors.filter((m) => !m.assignments?.length).length },
  ];

  const openNew = () => {
    setForm({ full_name: '', email: '', phone: '', password: '' });
    setFormError('');
    setNewModal(true);
  };

  const openEdit = (mentor) => {
    setForm({
      id: mentor.id,
      full_name: mentor.full_name || '',
      phone: mentor.phone || '',
    });
    setFormError('');
    setEditModal(mentor);
  };

  const createMentor = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const res = await fetch(`${base}/admin/mentors`, {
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
      const res = await fetch(`${base}/admin/mentors/${form.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ full_name: form.full_name, phone: form.phone }),
      });
      if (!res.ok) {
        const data = await res.json();
        setFormError(data.error || 'Save failed');
        return;
      }
      setEditModal(null);
      load();
    } catch {
      setFormError('Network error');
    } finally {
      setSaving(false);
    }
  };

  const assign = async (mentorId, schoolId) => {
    if (!schoolId) return;
    setAssigning({ ...assigning, [mentorId]: true });
    try {
      const res = await fetch(`${base}/admin/mentors/assign`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ user_id: mentorId, school_id: schoolId }),
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error || 'Assign failed');
        return;
      }
      load();
    } finally {
      setAssigning({ ...assigning, [mentorId]: false });
    }
  };

  const unassign = async (assignmentId) => {
    if (!confirm('Remove this school assignment?')) return;
    await fetch(`${base}/admin/mentors/assignments/${assignmentId}`, {
      method: 'DELETE',
      headers,
    });
    load();
  };

  const exportCSV = () => {
    const rows = filtered.map((m) => [
      m.full_name,
      m.email,
      m.phone || '',
      (m.assignments || []).map((a) => a.schools?.name?.replace('TEST_', '')).join('; '),
    ]);
    const csv = [['Name', 'Email', 'Phone', 'Assigned schools'], ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `YTGI-mentors-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const detailMentor = mentors.find((m) => m.id === detailId);

  return (
    <AdminLayout>
      <WorkspaceHeader
        title="Mentors"
        description="Manage YTGI mentors and their school assignments"
        breadcrumb={[{ label: 'Admin', href: '/admin' }, { label: 'Mentors' }]}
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
              New Mentor
            </button>
          </>
        }
      />

      <CommandBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name or email..."
        sortOptions={[
          { value: 'name_asc', label: 'Name A–Z' },
          { value: 'name_desc', label: 'Name Z–A' },
          { value: 'schools_desc', label: 'Most schools' },
        ]}
        activeSort={sort}
        onSortChange={setSort}
      />

      <Tabs tabs={tabs} activeTab={statusFilter} onChange={setStatusFilter} />

      <main className="flex-1 p-6 overflow-auto bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {loading ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <Skeleton rows={6} columns={4} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <EmptyState
              icon="user-check"
              title={search ? `No mentors match "${search}"` : 'No mentors yet'}
              description={
                search ? 'Try adjusting your search.' : 'Invite your first mentor to start managing programs.'
              }
              action={
                <button
                  onClick={openNew}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg transition"
                >
                  <i className="icon-user-plus !text-[16px]" />
                  Add Mentor
                </button>
              }
            />
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((m) => {
              const initials = (m.full_name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('');
              const isAssigning = assigning[m.id];
              const unassignedSchools = schools.filter(
                (s) => !(m.assignments || []).some((a) => a.schools?.id === s.id)
              );
              return (
                <div
                  key={m.id}
                  className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm p-5 hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 text-white flex items-center justify-center text-lg font-bold shadow-md shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-base text-slate-900 dark:text-white truncate">
                          {m.full_name}
                        </div>
                        <div className="text-sm text-slate-500 dark:text-slate-400 truncate">
                          {m.email}
                        </div>
                        {m.phone && (
                          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1">
                            <i className="icon-phone !text-[12px]" />
                            {m.phone}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          (m.assignments?.length || 0) > 0
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20'
                            : 'bg-amber-50 text-amber-600 dark:bg-amber-900/20'
                        }`}
                      >
                        {m.assignments?.length || 0}{' '}
                        {(m.assignments?.length || 0) === 1 ? 'school' : 'schools'}
                      </span>
                      <button
                        onClick={() => openEdit(m)}
                        className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition"
                        title="Edit"
                      >
                        <i className="icon-pencil !text-[16px]" />
                      </button>
                      <button
                        onClick={() => setDetailId(m.id)}
                        className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition"
                        title="View details"
                      >
                        <i className="icon-eye !text-[16px]" />
                      </button>
                    </div>
                  </div>

                  {/* Assignments + quick assign */}
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-slate-500 uppercase mb-2">
                        Assigned schools
                      </div>
                      {(m.assignments || []).length === 0 ? (
                        <p className="text-sm text-slate-500">Not assigned to any school yet</p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {m.assignments.map((a) => (
                            <span
                              key={a.id}
                              className="inline-flex items-center gap-1.5 bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 text-sm px-3 py-1 rounded-full"
                            >
                              <i className="icon-school !text-[12px]" />
                              {a.schools?.name?.replace('TEST_', '') || 'Unknown'}
                              <button
                                onClick={() => unassign(a.id)}
                                className="text-sky-600 hover:text-rose-600 transition-colors ml-0.5"
                                title="Unassign"
                              >
                                <i className="icon-x !text-[12px]" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {unassignedSchools.length > 0 && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <select
                          id={`assign-${m.id}`}
                          className="text-sm px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
                        >
                          <option value="">Assign to...</option>
                          {unassignedSchools.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name.replace('TEST_', '')}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => {
                            const sel = document.getElementById(`assign-${m.id}`);
                            assign(m.id, sel.value);
                          }}
                          disabled={isAssigning}
                          className="px-3 py-1.5 rounded-lg bg-sky-500 text-white text-sm font-semibold hover:bg-sky-600 disabled:opacity-50 transition"
                        >
                          {isAssigning ? '...' : 'Assign'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Detail drawer */}
      <SlideOver
        open={!!detailId}
        onClose={() => setDetailId(null)}
        title={detailMentor?.full_name || ''}
        width="md"
      >
        {detailMentor && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-700">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-600 text-white flex items-center justify-center text-xl font-bold">
                {(detailMentor.full_name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('')}
              </div>
              <div>
                <div className="font-bold text-lg text-slate-900 dark:text-white">
                  {detailMentor.full_name}
                </div>
                <div className="text-sm text-slate-500 dark:text-slate-400">
                  {detailMentor.email}
                </div>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              {detailMentor.phone && (
                <div className="flex items-center gap-2">
                  <i className="icon-phone !text-[14px] text-sky-500" />
                  {detailMentor.phone}
                </div>
              )}
              <div className="flex items-center gap-2">
                <i className="icon-school !text-[14px] text-sky-500" />
                {detailMentor.assignments?.length || 0}{' '}
                {(detailMentor.assignments?.length || 0) === 1 ? 'school assignment' : 'school assignments'}
              </div>
            </div>

            {detailMentor.assignments?.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase mb-2">
                  Assigned schools
                </div>
                <div className="space-y-2">
                  {detailMentor.assignments.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-900/50"
                    >
                      <div className="flex items-center gap-2">
                        <i className="icon-school !text-[14px] text-sky-500" />
                        <span className="text-sm text-slate-900 dark:text-white">
                          {a.schools?.name?.replace('TEST_', '')}
                        </span>
                      </div>
                      <button
                        onClick={() => unassign(a.id)}
                        className="text-xs text-rose-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => {
                openEdit(detailMentor);
                setDetailId(null);
              }}
              className="w-full px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg transition"
            >
              Edit mentor
            </button>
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
            onSubmit={createMentor}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 dark:border-slate-700"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">New Mentor</h3>
              <button
                type="button"
                onClick={() => setNewModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <i className="icon-x !text-[18px]" />
              </button>
            </div>

            {formError && (
              <div className="mx-6 mt-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300 flex items-start gap-2">
                <i className="icon-alert-circle !text-[16px] shrink-0 mt-0.5" />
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
                  placeholder="Jean Claude Nkurunziza"
                />
              </Field>
              <Field label="Email" required>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                  placeholder="jean@YTGI.test"
                />
              </Field>
              <Field label="Phone">
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                  placeholder="+250..."
                />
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
                <p className="text-xs text-slate-500 mt-1">
                  The mentor will use this password to log in. They should change it after first login.
                </p>
              </Field>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2">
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
                {saving ? 'Creating...' : 'Create mentor'}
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
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Edit Mentor</h3>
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