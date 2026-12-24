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

export default function AdminGroups() {
  const [groups, setGroups] = useState([]);
  const [schools, setSchools] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sort, setSort] = useState('school_asc');
  const [view, setView] = useState('grid');
  const [detailId, setDetailId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [editModal, setEditModal] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const token = localStorage.getItem('ytgi_access_token');
  const base = getApiBase();
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const load = () => {
    setLoading(true);
    Promise.all([
      fetch(`${base}/admin/groups`, { headers }).then((r) => r.json()),
      fetch(`${base}/admin/schools`, { headers }).then((r) => r.json()),
      fetch(`${base}/admin/mentors`, { headers }).then((r) => r.json()),
    ])
      .then(([g, s, m]) => {
        setGroups(Array.isArray(g) ? g : []);
        setSchools(Array.isArray(s) ? s : []);
        setMentors(Array.isArray(m) ? m : []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Detail drawer
  useEffect(() => {
    if (!detailId) {
      setDetail(null);
      return;
    }
    setDetailLoading(true);
    fetch(`${base}/admin/groups/${detailId}`, { headers })
      .then((r) => r.json())
      .then(setDetail)
      .finally(() => setDetailLoading(false));
  }, [detailId]);

  const filtered = useMemo(() => {
    let list = groups.filter(
      (g) =>
        !search ||
        g.name.toLowerCase().includes(search.toLowerCase()) ||
        g.schools?.name?.toLowerCase().includes(search.toLowerCase())
    );

    if (schoolFilter) list = list.filter((g) => g.school_id === schoolFilter);

    if (statusFilter === 'full') {
      list = list.filter((g) => (g._count?.group_members || 0) >= g.capacity);
    } else if (statusFilter === 'available') {
      list = list.filter((g) => (g._count?.group_members || 0) < g.capacity);
    }

    return [...list].sort((a, b) => {
      if (sort === 'name_asc') return a.name.localeCompare(b.name);
      if (sort === 'name_desc') return b.name.localeCompare(a.name);
      if (sort === 'school_asc') return (a.schools?.name || '').localeCompare(b.schools?.name || '');
      if (sort === 'students_desc') return (b._count?.group_members || 0) - (a._count?.group_members || 0);
      return 0;
    });
  }, [groups, search, schoolFilter, statusFilter, sort]);

  const stats = [
    { label: 'Total Groups', value: groups.length },
    { label: 'Total Students', value: groups.reduce((s, g) => s + (g._count?.group_members || 0), 0) },
    {
      label: 'Avg Fill',
      value:
        groups.length > 0
          ? Math.round(
              groups.reduce((s, g) => s + ((g._count?.group_members || 0) / g.capacity) * 100, 0) /
                groups.length
            ) + '%'
          : '0%',
    },
  ];

  const tabs = [
    { key: 'all', label: 'All', count: groups.length },
    { key: 'full', label: 'Full', count: groups.filter((g) => (g._count?.group_members || 0) >= g.capacity).length },
    { key: 'available', label: 'Available', count: groups.filter((g) => (g._count?.group_members || 0) < g.capacity).length },
  ];

  const openNew = () => {
    setForm({
      name: '',
      school_id: schools[0]?.id || '',
      mentor_id: '',
      capacity: 25,
    });
    setFormError('');
    setEditModal('new');
  };

  const openEdit = (group) => {
    setForm({
      id: group.id,
      name: group.name || '',
      school_id: group.school_id || '',
      mentor_id: group.mentor_id || '',
      capacity: group.capacity || 25,
    });
    setFormError('');
    setEditModal({ group });
  };

  const saveGroup = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const isNew = editModal === 'new';
      const url = isNew ? `${base}/admin/groups` : `${base}/admin/groups/${form.id}`;
      const method = isNew ? 'POST' : 'PATCH';
      const body = isNew
        ? {
            name: form.name,
            school_id: form.school_id,
            mentor_id: form.mentor_id || null,
            capacity: Number(form.capacity) || 25,
          }
        : {
            name: form.name,
            mentor_id: form.mentor_id || null,
            capacity: Number(form.capacity) || 25,
          };

      const res = await fetch(url, { method, headers, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) {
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

  const deleteGroup = async (group) => {
    if (!confirm(`Delete group "${group.name}"? This cannot be undone.`)) return;
    const res = await fetch(`${base}/admin/groups/${group.id}`, { method: 'DELETE', headers });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || 'Delete failed');
      return;
    }
    setDetailId(null);
    load();
  };

  const removeStudent = async (studentId) => {
    if (!confirm('Remove this student from the group?')) return;
    await fetch(`${base}/admin/groups/${detailId}/members/${studentId}`, {
      method: 'DELETE',
      headers,
    });
    fetch(`${base}/admin/groups/${detailId}`, { headers })
      .then((r) => r.json())
      .then(setDetail);
    load();
  };

  const exportCSV = () => {
    const rows = filtered.map((g) => [
      g.name,
      g.schools?.name?.replace('TEST_', '') || '',
      g._count?.group_members || 0,
      g.capacity,
      Math.round(((g._count?.group_members || 0) / g.capacity) * 100) + '%',
    ]);
    const csv = [['Group', 'School', 'Students', 'Capacity', 'Fill %'], ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `YTGI-groups-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const detailGroup = detail;

  return (
    <AdminLayout>
      <WorkspaceHeader
        title="Student Groups"
        description="Manage student groups across partner schools"
        breadcrumb={[{ label: 'Admin', href: '/admin' }, { label: 'Groups' }]}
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
              <i className="icon-plus !text-[16px]" />
              New Group
            </button>
          </>
        }
      />

      <CommandBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search groups or schools..."
        filters={[
          {
            key: 'school',
            value: schoolFilter,
            onChange: setSchoolFilter,
            options: [
              { value: '', label: 'All schools' },
              ...schools.map((s) => ({ value: s.id, label: s.name.replace('TEST_', '') })),
            ],
          },
        ]}
        sortOptions={[
          { value: 'school_asc', label: 'By school' },
          { value: 'name_asc', label: 'Name A–Z' },
          { value: 'name_desc', label: 'Name Z–A' },
          { value: 'students_desc', label: 'Most students' },
        ]}
        activeSort={sort}
        onSortChange={setSort}
        selectedCount={0}
        rightActions={
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setView('grid')}
              className={`p-1.5 rounded ${view === 'grid' ? 'bg-white dark:bg-slate-800 text-sky-600 shadow-sm' : 'text-slate-500'}`}
              title="Grid view"
            >
              <i className="icon-layout-grid !text-[16px]" />
            </button>
            <button
              onClick={() => setView('table')}
              className={`p-1.5 rounded ${view === 'table' ? 'bg-white dark:bg-slate-800 text-sky-600 shadow-sm' : 'text-slate-500'}`}
              title="Table view"
            >
              <i className="icon-list !text-[16px]" />
            </button>
          </div>
        }
      />

      <Tabs tabs={tabs} activeTab={statusFilter} onChange={setStatusFilter} />

      <main className="flex-1 p-6 overflow-auto bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {loading ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <Skeleton rows={6} columns={3} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <EmptyState
              icon="users-round"
              title={search ? `No groups match "${search}"` : 'No groups yet'}
              description={
                search
                  ? 'Try adjusting your search or filters.'
                  : 'Create your first student group to organize participants.'
              }
              action={
                <button
                  onClick={openNew}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg transition"
                >
                  <i className="icon-plus !text-[16px]" />
                  Create group
                </button>
              }
            />
          </div>
        ) : view === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((g) => {
              const fill = Math.round(((g._count?.group_members || 0) / g.capacity) * 100);
              const isFull = fill >= 100;
              const fillColor = isFull
                ? 'from-rose-500 to-red-600'
                : fill >= 80
                ? 'from-amber-500 to-orange-600'
                : 'from-sky-500 to-indigo-600';
              return (
                <div
                  key={g.id}
                  onClick={() => setDetailId(g.id)}
                  className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm hover:shadow-xl transition-all overflow-hidden cursor-pointer group"
                >
                  <div className={`h-1.5 bg-gradient-to-r ${fillColor}`} />
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${fillColor} flex items-center justify-center shadow-lg`}>
                        <i className="icon-users-round !text-[22px] text-white" />
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          isFull
                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-900/20'
                            : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20'
                        }`}
                      >
                        {isFull ? 'Full' : `${g.capacity - (g._count?.group_members || 0)} seats`}
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-slate-900 dark:text-white mb-0.5 group-hover:text-sky-600 transition-colors truncate">
                      {g.name}
                    </h3>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mb-3 truncate">
                      {g.schools?.name?.replace('TEST_', '') || 'No school'}
                    </div>

                    <div className="mb-3">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-500 dark:text-slate-400">Enrollment</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {g._count?.group_members || 0} / {g.capacity}
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full bg-gradient-to-r ${fillColor} transition-all`}
                          style={{ width: `${Math.min(fill, 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex gap-1 pt-3 border-t border-slate-100 dark:border-slate-700">
                      <button
                        onClick={(e) => { e.stopPropagation(); openEdit(g); }}
                        className="flex-1 text-xs py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 font-medium transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setDetailId(g.id); }}
                        className="flex-1 text-xs py-1.5 rounded-lg bg-sky-500 text-white hover:bg-sky-600 font-medium transition"
                      >
                        View
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Group</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">School</th>
                    <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Students</th>
                    <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Capacity</th>
                    <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Fill</th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {filtered.map((g) => {
                    const fill = Math.round(((g._count?.group_members || 0) / g.capacity) * 100);
                    return (
                      <tr
                        key={g.id}
                        className="hover:bg-sky-50/50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer"
                        onClick={() => setDetailId(g.id)}
                      >
                        <td className="px-6 py-3 font-medium text-sm text-slate-900 dark:text-white">
                          {g.name}
                        </td>
                        <td className="px-6 py-3 text-sm text-slate-600 dark:text-slate-400">
                          {g.schools?.name?.replace('TEST_', '') || '—'}
                        </td>
                        <td className="px-6 py-3 text-center text-sm font-semibold text-sky-600">
                          {g._count?.group_members || 0}
                        </td>
                        <td className="px-6 py-3 text-center text-sm text-slate-600 dark:text-slate-400">
                          {g.capacity}
                        </td>
                        <td className="px-6 py-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                              <div
                                className={`h-full ${
                                  fill >= 100 ? 'bg-rose-500' : fill >= 80 ? 'bg-amber-500' : 'bg-sky-500'
                                }`}
                                style={{ width: `${Math.min(fill, 100)}%` }}
                              />
                            </div>
                            <span className="text-xs text-slate-500">{fill}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => openEdit(g)}
                            className="text-sky-600 text-sm font-medium hover:underline mr-3"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteGroup(g)}
                            className="text-rose-600 text-sm font-medium hover:underline"
                          >
                            Delete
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

      {/* Detail drawer */}
      <SlideOver
        open={!!detailId}
        onClose={() => setDetailId(null)}
        title={detailGroup?.name || 'Loading...'}
        width="lg"
      >
        {detailLoading ? (
          <Skeleton rows={6} columns={2} />
        ) : detailGroup ? (
          <div className="space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-700">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-600 text-white flex items-center justify-center shadow-lg">
                <i className="icon-users-round !text-[28px]" />
              </div>
              <div>
                <div className="font-bold text-lg text-slate-900 dark:text-white">
                  {detailGroup.name}
                </div>
                <div className="text-sm text-slate-500 dark:text-slate-400">
                  {detailGroup.schools?.name?.replace('TEST_', '')}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {detailGroup._count?.group_members || detailGroup.group_members?.length || 0} /{' '}
                  {detailGroup.capacity} students
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Students ({detailGroup.group_members?.length || 0})
                </div>
              </div>
              {detailGroup.group_members?.length === 0 ? (
                <div className="text-center py-6 text-sm text-slate-500">
                  No students in this group yet
                </div>
              ) : (
                <div className="space-y-1 max-h-80 overflow-y-auto">
                  {detailGroup.group_members.map((gm) => (
                    <div
                      key={gm.students?.id}
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/30"
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                        {gm.students?.first_name?.[0]}{gm.students?.last_name?.[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                          {gm.students?.first_name} {gm.students?.last_name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {gm.students?.student_code} · {gm.students?.class_level || '—'}
                        </div>
                      </div>
                      <button
                        onClick={() => removeStudent(gm.students?.id)}
                        className="text-xs text-rose-500 hover:text-rose-700 px-2 py-1 rounded hover:bg-rose-50 dark:hover:bg-rose-900/20"
                        title="Remove from group"
                      >
                        <i className="icon-x !text-[14px]" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => {
                  openEdit(detailGroup);
                  setDetailId(null);
                }}
                className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg transition"
              >
                Edit group
              </button>
              <button
                onClick={() => deleteGroup(detailGroup)}
                className="px-4 py-2 rounded-lg border border-rose-300 dark:border-rose-700 text-rose-600 dark:text-rose-400 text-sm font-semibold hover:bg-rose-50 dark:hover:bg-rose-900/20 transition"
              >
                Delete
              </button>
            </div>
          </div>
        ) : null}
      </SlideOver>

      {/* Create/Edit modal */}
      {editModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setEditModal(null)}
        >
          <form
            onSubmit={saveGroup}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 dark:border-slate-700"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {editModal === 'new' ? 'New Group' : 'Edit Group'}
              </h3>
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
              {editModal === 'new' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    School <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={form.school_id}
                    onChange={(e) => setForm({ ...form, school_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                  >
                    <option value="">Select school...</option>
                    {schools.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name.replace('TEST_', '')} ({s.code})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Group name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Group A"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Mentor
                </label>
                <select
                  value={form.mentor_id}
                  onChange={(e) => setForm({ ...form, mentor_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                >
                  <option value="">No mentor assigned</option>
                  {mentors.map((m) => (
                    <option key={m.id} value={m.id}>{m.full_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Capacity
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Maximum number of students in this group.
                </p>
              </div>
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
                {saving ? 'Saving...' : editModal === 'new' ? 'Create group' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}