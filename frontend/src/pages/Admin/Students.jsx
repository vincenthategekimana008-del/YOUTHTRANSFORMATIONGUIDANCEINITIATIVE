import { getApiBase } from '../../services/apiConfig.js';
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import {
  WorkspaceHeader,
  CommandBar,
  Tabs,
  EmptyState,
  Skeleton,
  SlideOver,
} from '../../components/admin/Workspace';

export default function AdminStudents() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sort, setSort] = useState('name_asc');
  const [selected, setSelected] = useState(new Set());
  const [detailId, setDetailId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Modal state
  const [editModal, setEditModal] = useState(null); // null | 'new' | { student }
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const token = localStorage.getItem('ytgi_access_token');
  const base = getApiBase();
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const loadStudents = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    fetch(`${base}/admin/students?${params}`, { headers })
      .then((r) => r.json())
      .then((d) => setStudents(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStudents();
  }, [search]);

  useEffect(() => {
    fetch(`${base}/admin/schools`, { headers })
      .then((r) => r.json())
      .then((d) => setSchools(Array.isArray(d) ? d : []));
  }, []);

  // Load detail for slide-over
  useEffect(() => {
    if (!detailId) {
      setDetail(null);
      return;
    }
    setDetailLoading(true);
    fetch(`${base}/admin/students/${detailId}/full`, { headers })
      .then((r) => r.json())
      .then(setDetail)
      .finally(() => setDetailLoading(false));
  }, [detailId]);

  // Open modal for new student
  const openNew = () => {
    setForm({
      first_name: '',
      last_name: '',
      school_id: schools[0]?.id || '',
      class_level: '',
      gender: '',
      date_of_birth: '',
      guardian_name: '',
      guardian_phone: '',
      student_code: '',
    });
    setFormError('');
    setEditModal('new');
  };

  // Open modal for editing
  const openEdit = (student) => {
    setForm({
      id: student.id,
      first_name: student.first_name || '',
      last_name: student.last_name || '',
      school_id: student.school_id || '',
      class_level: student.class_level || '',
      gender: student.gender || '',
      date_of_birth: student.date_of_birth
        ? new Date(student.date_of_birth).toISOString().slice(0, 10)
        : '',
      guardian_name: student.guardian_name || '',
      guardian_phone: student.guardian_phone || '',
      student_code: student.student_code || '',
    });
    setFormError('');
    setEditModal({ student });
  };

  const saveStudent = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const isNew = editModal === 'new';
      const url = isNew
        ? `${base}/admin/students`
        : `${base}/admin/students/${form.id}`;
      const method = isNew ? 'POST' : 'PATCH';

      const body = isNew
        ? {
            first_name: form.first_name,
            last_name: form.last_name,
            school_id: form.school_id,
            class_level: form.class_level || null,
            gender: form.gender || null,
            date_of_birth: form.date_of_birth || null,
            guardian_name: form.guardian_name || null,
            guardian_phone: form.guardian_phone || null,
            student_code: form.student_code || null,
          }
        : {
            first_name: form.first_name,
            last_name: form.last_name,
            school_id: form.school_id,
            class_level: form.class_level || null,
            gender: form.gender || null,
            date_of_birth: form.date_of_birth || null,
            guardian_name: form.guardian_name || null,
            guardian_phone: form.guardian_phone || null,
          };

      const res = await fetch(url, { method, headers, body: JSON.stringify(body) });
      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error || 'Save failed');
        return;
      }

      setEditModal(null);
      loadStudents();
    } catch (err) {
      setFormError('Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const deactivateStudent = async (student) => {
    if (!confirm(`Deactivate ${student.first_name} ${student.last_name}?`)) return;
    await fetch(`${base}/admin/students/${student.id}`, { method: 'DELETE', headers });
    setDetailId(null);
    loadStudents();
  };

  // Filter + sort
  const filtered = useMemo(() => {
    let list = students;
    if (schoolFilter) list = list.filter((s) => s.school_id === schoolFilter);
    if (statusFilter === 'active') list = list.filter((s) => s.is_active);
    if (statusFilter === 'inactive') list = list.filter((s) => !s.is_active);

    return [...list].sort((a, b) => {
      if (sort === 'name_asc') return (a.first_name || '').localeCompare(b.first_name || '');
      if (sort === 'name_desc') return (b.first_name || '').localeCompare(a.first_name || '');
      if (sort === 'code_asc') return (a.student_code || '').localeCompare(b.student_code || '');
      if (sort === 'code_desc') return (b.student_code || '').localeCompare(a.student_code || '');
      return 0;
    });
  }, [students, schoolFilter, statusFilter, sort]);

  const stats = [
    { label: 'Total', value: students.length },
    { label: 'Active', value: students.filter((s) => s.is_active).length },
    { label: 'Inactive', value: students.filter((s) => !s.is_active).length },
  ];

  const tabs = [
    { key: 'all', label: 'All', count: students.length },
    { key: 'active', label: 'Active', count: students.filter((s) => s.is_active).length },
    { key: 'inactive', label: 'Inactive', count: students.filter((s) => !s.is_active).length },
  ];

  const toggleSelect = (id) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const exportCSV = () => {
    const rows = filtered.map((s) => [
      s.student_code,
      `${s.first_name} ${s.last_name}`,
      s.class_level || '',
      s.schools?.name || '',
      s.guardian_name || '',
      s.guardian_phone || '',
      s.is_active ? 'Active' : 'Inactive',
    ]);
    const csv = [['Code', 'Name', 'Class', 'School', 'Guardian', 'Guardian phone', 'Status'], ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `YTGI-students-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout>
      <WorkspaceHeader
        title="Students"
        description="Manage all students enrolled in YTGI programs"
        breadcrumb={[{ label: 'Admin', href: '/admin' }, { label: 'Students' }]}
        stats={stats}
        actions={
          <>
            <button
              onClick={exportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              <i className="icon-download !text-[16px]" />
              Export CSV
            </button>
            <button
              onClick={openNew}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg shadow-sky-500/20 transition"
            >
              <i className="icon-plus !text-[16px]" />
              New Student
            </button>
          </>
        }
      />

      <CommandBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, code, or school..."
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
          { value: 'name_asc', label: 'Name A–Z' },
          { value: 'name_desc', label: 'Name Z–A' },
          { value: 'code_asc', label: 'Code ascending' },
          { value: 'code_desc', label: 'Code descending' },
        ]}
        activeSort={sort}
        onSortChange={setSort}
        selectedCount={selected.size}
        bulkActions={[
          { label: 'Export', onClick: exportCSV },
        ]}
      />

      <Tabs tabs={tabs} activeTab={statusFilter} onChange={setStatusFilter} />

      <main className="flex-1 p-6 overflow-auto bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {loading ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <Skeleton rows={8} columns={5} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <EmptyState
              icon="graduation-cap"
              title={search ? `No students match "${search}"` : 'No students yet'}
              description={
                search
                  ? 'Try adjusting your search or filters.'
                  : 'Add your first student to begin managing YTGI participants.'
              }
              action={
                <button
                  onClick={openNew}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg transition"
                >
                  <i className="icon-plus !text-[16px]" />
                  Add Student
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
                    <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase w-10"></th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Student</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Code</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Class</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase">School</th>
                    <th className="text-center px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-slate-500 uppercase">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {filtered.map((s) => (
                    <tr
                      key={s.id}
                      className={`hover:bg-sky-50/50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer ${selected.has(s.id) ? 'bg-sky-50/70 dark:bg-sky-900/20' : ''}`}
                      onClick={() => setDetailId(s.id)}
                    >
                      <td className="px-6 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selected.has(s.id)}
                          onChange={() => toggleSelect(s.id)}
                          className="rounded"
                        />
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                            {s.first_name?.[0]}{s.last_name?.[0]}
                          </div>
                          <div className="font-medium text-sm text-slate-900 dark:text-white truncate">
                            {s.first_name} {s.last_name}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-sm font-mono text-slate-600 dark:text-slate-400">
                        {s.student_code}
                      </td>
                      <td className="px-6 py-3 text-sm text-slate-600 dark:text-slate-400">
                        {s.class_level || '—'}
                      </td>
                      <td className="px-6 py-3 text-sm text-slate-600 dark:text-slate-400">
                        {s.schools?.name?.replace('TEST_', '') || '—'}
                      </td>
                      <td className="px-6 py-3 text-center">
                        <span
                          className={`text-xs px-2 py-1 rounded-full font-medium ${
                            s.is_active
                              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-700'
                          }`}
                        >
                          {s.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => openEdit(s)}
                          className="text-sky-600 text-sm font-medium hover:underline mr-3"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => navigate(`/admin/students/${s.id}`)}
                          className="text-slate-600 dark:text-slate-400 text-sm font-medium hover:underline"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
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
        title={detail ? `${detail.first_name} ${detail.last_name}` : 'Loading...'}
        width="lg"
      >
        {detailLoading ? (
          <Skeleton rows={6} columns={2} />
        ) : detail ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-700">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-600 text-white flex items-center justify-center text-xl font-bold">
                {detail.first_name?.[0]}{detail.last_name?.[0]}
              </div>
              <div>
                <div className="font-bold text-lg text-slate-900 dark:text-white">
                  {detail.first_name} {detail.last_name}
                </div>
                <div className="text-sm text-slate-500 dark:text-slate-400 font-mono">
                  {detail.student_code}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {detail.schools?.name}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <InfoRow label="Class" value={detail.class_level || '—'} />
              <InfoRow label="Gender" value={detail.gender || '—'} />
              <InfoRow label="Guardian" value={detail.guardian_name || '—'} />
              <InfoRow label="Guardian phone" value={detail.guardian_phone || '—'} />
            </div>

            {detail.student_plans?.length > 0 && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
                <div className="text-xs font-semibold text-slate-500 uppercase mb-2">
                  Personal Development Plan
                </div>
                <div className="bg-sky-50 dark:bg-sky-900/20 rounded-lg p-3">
                  <div className="text-sm text-slate-700 dark:text-slate-300 mb-2">
                    <strong>Vision:</strong> {detail.student_plans[0].vision || '—'}
                  </div>
                  <div className="text-xs text-slate-500">
                    {detail.student_plans[0].student_goals?.length || 0} goals · Version{' '}
                    {detail.student_plans[0].version}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => {
                  openEdit(detail);
                  setDetailId(null);
                }}
                className="w-full px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg transition"
              >
                Edit student
              </button>
              <button
                onClick={() => navigate(`/admin/students/${detail.id}`)}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition"
              >
                Open full profile
              </button>
              {detail.is_active && (
                <button
                  onClick={() => deactivateStudent(detail)}
                  className="w-full px-4 py-2 rounded-lg text-rose-600 text-sm font-semibold hover:bg-rose-50 dark:hover:bg-rose-900/20 transition"
                >
                  Deactivate student
                </button>
              )}
            </div>
          </div>
        ) : null}
      </SlideOver>

      {/* Add/Edit student modal */}
      {editModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setEditModal(null)}
        >
          <form
            onSubmit={saveStudent}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 dark:border-slate-700 max-h-[90vh] overflow-y-auto"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between sticky top-0 bg-white dark:bg-slate-800 z-10">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {editModal === 'new' ? 'New Student' : 'Edit Student'}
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
              <div className="mx-6 mt-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300 flex items-start gap-2">
                <i className="icon-alert-circle !text-[16px] shrink-0 mt-0.5" />
                {formError}
              </div>
            )}

            <div className="p-6 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Field label="First name" required>
                  <input
                    type="text"
                    required
                    value={form.first_name}
                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                    placeholder="Aline"
                  />
                </Field>
                <Field label="Last name" required>
                  <input
                    type="text"
                    required
                    value={form.last_name}
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                    placeholder="Uwase"
                  />
                </Field>
              </div>

              <Field label="School" required>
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
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Class level">
                  <select
                    value={form.class_level}
                    onChange={(e) => setForm({ ...form, class_level: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                  >
                    <option value="">Select...</option>
                    {['S1', 'S2', 'S3', 'S4', 'S5', 'S6'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Gender">
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                  >
                    <option value="">Select...</option>
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                    <option value="O">Other</option>
                  </select>
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Date of birth">
                  <input
                    type="date"
                    value={form.date_of_birth}
                    onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                  />
                </Field>
                {editModal === 'new' && (
                  <Field label="Student code">
                    <input
                      type="text"
                      value={form.student_code}
                      onChange={(e) => setForm({ ...form, student_code: e.target.value })}
                      placeholder="Auto-generated if blank"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm font-mono"
                    />
                  </Field>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                <div className="text-xs font-semibold text-slate-500 uppercase mb-2">
                  Guardian information
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Guardian name">
                    <input
                      type="text"
                      value={form.guardian_name}
                      onChange={(e) => setForm({ ...form, guardian_name: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                    />
                  </Field>
                  <Field label="Guardian phone">
                    <input
                      type="tel"
                      value={form.guardian_phone}
                      onChange={(e) => setForm({ ...form, guardian_phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                      placeholder="+250..."
                    />
                  </Field>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2 sticky bottom-0 bg-white dark:bg-slate-800">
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
                className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-sky-500 to-indigo-600 rounded-lg hover:shadow-lg disabled:opacity-50 inline-flex items-center gap-2"
              >
                {saving ? (
                  <>
                    <i className="icon-loader-circle !text-[14px] animate-spin" />
                    Saving...
                  </>
                ) : editModal === 'new' ? (
                  'Create student'
                ) : (
                  'Save changes'
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}

function InfoRow({ label, value }) {
  return (
    <div>
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
      <div className="text-sm text-slate-900 dark:text-white truncate">{value}</div>
    </div>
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