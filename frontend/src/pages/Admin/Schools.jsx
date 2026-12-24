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

export default function AdminSchools() {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sort, setSort] = useState('name_asc');
  const [view, setView] = useState('grid');
  const [selected, setSelected] = useState(new Set());
  const [detailId, setDetailId] = useState(null);
  const [editModal, setEditModal] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Geographic data for cascading dropdowns
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [cells, setCells] = useState([]);
  const [villages, setVillages] = useState([]);

  const token = localStorage.getItem('ytgi_access_token');
  const base = getApiBase();
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const load = () => {
    setLoading(true);
    fetch(`${base}/admin/schools`, { headers })
      .then((r) => r.json())
      .then((d) => setSchools(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Load provinces on mount (for filter and modal)
  useEffect(() => {
    fetch(`${base}/admin/geo/provinces`, { headers })
      .then((r) => r.json())
      .then((d) => setProvinces(Array.isArray(d) ? d : []))
      .catch(() => {});
  }, []);

  // Load districts when province changes in form
  useEffect(() => {
    if (!form.province_id) {
      setDistricts([]);
      setSectors([]);
      setCells([]);
      setVillages([]);
      return;
    }
    fetch(`${base}/admin/geo/districts?province_id=${form.province_id}`, { headers })
      .then((r) => r.json())
      .then((d) => setDistricts(Array.isArray(d) ? d : []))
      .catch(() => setDistricts([]));
  }, [form.province_id]);

  // Load sectors when district changes
  useEffect(() => {
    if (!form.district_id) {
      setSectors([]);
      setCells([]);
      setVillages([]);
      return;
    }
    fetch(`${base}/admin/geo/sectors?district_id=${form.district_id}`, { headers })
      .then((r) => r.json())
      .then((d) => setSectors(Array.isArray(d) ? d : []))
      .catch(() => setSectors([]));
  }, [form.district_id]);

  // Load cells when sector changes
  useEffect(() => {
    if (!form.sector_id) {
      setCells([]);
      setVillages([]);
      return;
    }
    fetch(`${base}/admin/geo/cells?sector_id=${form.sector_id}`, { headers })
      .then((r) => r.json())
      .then((d) => setCells(Array.isArray(d) ? d : []))
      .catch(() => setCells([]));
  }, [form.sector_id]);

  // Load villages when cell changes
  useEffect(() => {
    if (!form.cell_id) {
      setVillages([]);
      return;
    }
    fetch(`${base}/admin/geo/villages?cell_id=${form.cell_id}`, { headers })
      .then((r) => r.json())
      .then((d) => setVillages(Array.isArray(d) ? d : []))
      .catch(() => setVillages([]));
  }, [form.cell_id]);

  const uniqueDistricts = useMemo(
    () => [...new Set(schools.map((s) => s.district).filter(Boolean))].sort(),
    [schools]
  );

  const filtered = useMemo(() => {
    let list = schools.filter(
      (s) =>
        !search ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.code.toLowerCase().includes(search.toLowerCase()) ||
        s.district.toLowerCase().includes(search.toLowerCase())
    );
    if (districtFilter) list = list.filter((s) => s.district === districtFilter);
    if (statusFilter === 'active') list = list.filter((s) => s.is_active);
    if (statusFilter === 'inactive') list = list.filter((s) => !s.is_active);

    return [...list].sort((a, b) => {
      if (sort === 'name_asc') return a.name.localeCompare(b.name);
      if (sort === 'name_desc') return b.name.localeCompare(a.name);
      if (sort === 'code_asc') return a.code.localeCompare(b.code);
      if (sort === 'students_desc') return (b._count?.students || 0) - (a._count?.students || 0);
      return 0;
    });
  }, [schools, search, districtFilter, statusFilter, sort]);

  const stats = [
    { label: 'Total', value: schools.length },
    { label: 'Active', value: schools.filter((s) => s.is_active).length },
    { label: 'Students', value: schools.reduce((sum, s) => sum + (s._count?.students || 0), 0) },
  ];

  const tabs = [
    { key: 'all', label: 'All', count: schools.length },
    { key: 'active', label: 'Active', count: schools.filter((s) => s.is_active).length },
    { key: 'inactive', label: 'Inactive', count: schools.filter((s) => !s.is_active).length },
  ];

  const toggleSelect = (id) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const openNew = () => {
    setForm({
      name: '',
      code: '',
      district: '',
      province_id: '',
      district_id: '',
      sector_id: '',
      cell_id: '',
      village_id: '',
      address: '',
      phone: '',
      email: '',
    });
    setFormError('');
    setEditModal('new');
  };

  const openEdit = (school) => {
    setForm({
      id: school.id,
      name: school.name || '',
      code: school.code || '',
      district: school.district || '',
      province_id: school.province_id || '',
      district_id: school.district_id || '',
      sector_id: school.sector_id || '',
      cell_id: school.cell_id || '',
      village_id: school.village_id || '',
      address: school.address || '',
      phone: school.phone || '',
      email: school.email || '',
    });
    setFormError('');
    setEditModal({ school });
  };

  const saveSchool = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const isNew = editModal === 'new';
      const url = isNew
        ? `${base}/admin/schools`
        : `${base}/admin/schools/${form.id}`;
      const method = isNew ? 'POST' : 'PATCH';

      const body = {
        name: form.name,
        code: form.code,
        province_id: form.province_id || null,
        district_id: form.district_id || null,
        sector_id: form.sector_id || null,
        cell_id: form.cell_id || null,
        village_id: form.village_id || null,
        address: form.address || null,
        phone: form.phone || null,
        email: form.email || null,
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

  const toggleActive = async (school) => {
    await fetch(`${base}/admin/schools/${school.id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ is_active: !school.is_active }),
    });
    load();
  };

  const exportCSV = () => {
    const rows = filtered.map((s) => [
      s.code,
      s.name,
      s.district,
      s.provinces?.name || '',
      s.sectors?.name || '',
      s.cells?.name || '',
      s.villages?.name || '',
      s._count?.students || 0,
      s.is_active ? 'Active' : 'Inactive',
    ]);
    const csv = [
      ['Code', 'Name', 'District', 'Province', 'Sector', 'Cell', 'Village', 'Students', 'Status'],
      ...rows,
    ]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `YTGI-schools-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const detailSchool = schools.find((s) => s.id === detailId);

  return (
    <AdminLayout>
      <WorkspaceHeader
        title="Schools"
        description="Partner schools hosting YTGI programs"
        breadcrumb={[{ label: 'Admin', href: '/admin' }, { label: 'Schools' }]}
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
              New School
            </button>
          </>
        }
      />

      <CommandBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, code, or district..."
        filters={[
          {
            key: 'district',
            value: districtFilter,
            onChange: setDistrictFilter,
            options: [
              { value: '', label: 'All districts' },
              ...uniqueDistricts.map((d) => ({ value: d, label: d })),
            ],
          },
        ]}
        sortOptions={[
          { value: 'name_asc', label: 'Name A–Z' },
          { value: 'name_desc', label: 'Name Z–A' },
          { value: 'code_asc', label: 'Code ascending' },
          { value: 'students_desc', label: 'Most students' },
        ]}
        activeSort={sort}
        onSortChange={setSort}
        selectedCount={selected.size}
        rightActions={
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setView('grid')}
              className={`p-1.5 rounded ${view === 'grid' ? 'bg-white dark:bg-slate-800 text-sky-600 shadow-sm' : 'text-slate-500'}`}
            >
              <i className="icon-layout-grid !text-[16px]" />
            </button>
            <button
              onClick={() => setView('table')}
              className={`p-1.5 rounded ${view === 'table' ? 'bg-white dark:bg-slate-800 text-sky-600 shadow-sm' : 'text-slate-500'}`}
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
            <Skeleton rows={8} columns={4} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <EmptyState
              icon="school"
              title={search ? `No schools match "${search}"` : 'No schools yet'}
              description={
                search ? 'Try adjusting your search.' : 'Add your first partner school to get started.'
              }
              action={
                <button
                  onClick={openNew}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg transition"
                >
                  <i className="icon-plus !text-[16px]" />
                  Add School
                </button>
              }
            />
          </div>
        ) : view === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((s, idx) => {
              const gradients = [
                'from-sky-500 to-blue-600',
                'from-emerald-500 to-teal-600',
                'from-violet-500 to-purple-600',
                'from-amber-500 to-orange-600',
                'from-rose-500 to-pink-600',
                'from-cyan-500 to-blue-500',
              ];
              const gradient = gradients[idx % gradients.length];
              const locationParts = [
                s.villages?.name,
                s.cells?.name,
                s.sectors?.name,
                s.districts?.name || s.district,
                s.provinces?.name,
              ].filter(Boolean);
              return (
                <div
                  key={s.id}
                  onClick={() => setDetailId(s.id)}
                  className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm hover:shadow-xl transition-all overflow-hidden group cursor-pointer"
                >
                  <div className={`h-1.5 bg-gradient-to-r ${gradient}`} />
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div
                        className={`w-14 h-14 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-lg shadow-lg`}
                      >
                        {s.name
                          .replace('TEST_', '')
                          .split(' ')
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join('')}
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          s.is_active
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-700'
                        }`}
                      >
                        {s.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-slate-900 dark:text-white mb-0.5 truncate group-hover:text-sky-600 transition-colors">
                      {s.name.replace('TEST_', '')}
                    </h3>
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
                      {s.code}
                    </div>

                    <div className="text-xs text-slate-600 dark:text-slate-400 mb-3 flex items-center gap-1">
                      <i className="icon-map-pin !text-[12px] text-sky-500 shrink-0" />
                      <span className="truncate">{locationParts.join(' › ') || s.district}</span>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                      <div>
                        <div className="text-2xl font-bold text-slate-900 dark:text-white">
                          {s._count?.students ?? 0}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Students</div>
                      </div>
                      <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => openEdit(s)}
                          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors"
                          title="Edit"
                        >
                          <i className="icon-pencil !text-[16px]" />
                        </button>
                        <button
                          onClick={() => toggleActive(s)}
                          className={`p-2 rounded-lg transition-colors ${s.is_active ? 'hover:bg-amber-50 dark:hover:bg-amber-900/20 text-amber-600' : 'hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-emerald-600'}`}
                          title={s.is_active ? 'Deactivate' : 'Activate'}
                        >
                          <i className={`icon-${s.is_active ? 'pause-circle' : 'play-circle'} !text-[16px]`} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase w-10"></th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">School</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Code</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Location</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Students</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {filtered.map((s) => {
                    const locationParts = [
                      s.sectors?.name,
                      s.districts?.name || s.district,
                      s.provinces?.name,
                    ].filter(Boolean);
                    return (
                      <tr
                        key={s.id}
                        className={`hover:bg-sky-50/50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer ${selected.has(s.id) ? 'bg-sky-50/70 dark:bg-sky-900/20' : ''}`}
                        onClick={() => setDetailId(s.id)}
                      >
                        <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selected.has(s.id)}
                            onChange={() => toggleSelect(s.id)}
                            className="rounded"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-sm text-slate-900 dark:text-white">
                            {s.name.replace('TEST_', '')}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm font-mono text-slate-600 dark:text-slate-400">
                          {s.code}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                          {locationParts.join(' › ') || s.district}
                        </td>
                        <td className="px-4 py-3 text-center text-sm font-semibold text-sky-600">
                          {s._count?.students ?? 0}
                        </td>
                        <td className="px-4 py-3 text-center">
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
                        <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => openEdit(s)}
                            className="text-sky-600 text-sm font-medium hover:underline mr-3"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => toggleActive(s)}
                            className="text-slate-600 dark:text-slate-400 text-sm font-medium hover:underline"
                          >
                            {s.is_active ? 'Deactivate' : 'Activate'}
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

      <SlideOver
        open={!!detailId}
        onClose={() => setDetailId(null)}
        title={detailSchool?.name.replace('TEST_', '') || ''}
        width="lg"
      >
        {detailSchool && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-700">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-600 text-white flex items-center justify-center text-xl font-bold">
                {detailSchool.name
                  .replace('TEST_', '')
                  .split(' ')
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('')}
              </div>
              <div>
                <div className="font-bold text-lg text-slate-900 dark:text-white">
                  {detailSchool.name.replace('TEST_', '')}
                </div>
                <div className="text-sm text-slate-500 dark:text-slate-400 font-mono">
                  {detailSchool.code}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase mb-2 flex items-center gap-1">
                <i className="icon-map-pin !text-[12px]" />
                Location
              </div>
              <div className="space-y-1 text-sm">
                {detailSchool.provinces?.name && (
                  <div className="flex justify-between"><span className="text-slate-500">Province</span><span className="font-medium text-slate-900 dark:text-white">{detailSchool.provinces.name}</span></div>
                )}
                {(detailSchool.districts?.name || detailSchool.district) && (
                  <div className="flex justify-between"><span className="text-slate-500">District</span><span className="font-medium text-slate-900 dark:text-white">{detailSchool.districts?.name || detailSchool.district}</span></div>
                )}
                {detailSchool.sectors?.name && (
                  <div className="flex justify-between"><span className="text-slate-500">Sector</span><span className="font-medium text-slate-900 dark:text-white">{detailSchool.sectors.name}</span></div>
                )}
                {detailSchool.cells?.name && (
                  <div className="flex justify-between"><span className="text-slate-500">Cell</span><span className="font-medium text-slate-900 dark:text-white">{detailSchool.cells.name}</span></div>
                )}
                {detailSchool.villages?.name && (
                  <div className="flex justify-between"><span className="text-slate-500">Village</span><span className="font-medium text-slate-900 dark:text-white">{detailSchool.villages.name}</span></div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3">
                <div className="text-xs text-slate-500">Students</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">
                  {detailSchool._count?.students ?? 0}
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3">
                <div className="text-xs text-slate-500">Phone</div>
                <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                  {detailSchool.phone || '—'}
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                openEdit(detailSchool);
                setDetailId(null);
              }}
              className="w-full px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg transition"
            >
              Edit school
            </button>
          </div>
        )}
      </SlideOver>

      {/* Modal with cascading geographic dropdowns */}
      {editModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setEditModal(null)}
        >
          <form
            onSubmit={saveSchool}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-lg w-full border border-slate-200 dark:border-slate-700 max-h-[90vh] overflow-y-auto"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between sticky top-0 bg-white dark:bg-slate-800 z-10">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {editModal === 'new' ? 'New School' : 'Edit School'}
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
              <Field label="School name" required>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                />
              </Field>

              <Field label="Code" required>
                <input
                  type="text"
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm font-mono"
                  placeholder="TEST-NY-A"
                />
              </Field>

              {/* Geographic hierarchy */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                <div className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-1">
                  <i className="icon-map-pin !text-[12px]" />
                  Location
                </div>

                <div className="space-y-3">
                  <Field label="Province">
                    <select
                      value={form.province_id || ''}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          province_id: e.target.value,
                          district_id: '',
                          sector_id: '',
                          cell_id: '',
                          village_id: '',
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                    >
                      <option value="">Select province...</option>
                      {provinces.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="District">
                    <select
                      value={form.district_id || ''}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          district_id: e.target.value,
                          sector_id: '',
                          cell_id: '',
                          village_id: '',
                        })
                      }
                      disabled={!form.province_id}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="">{form.province_id ? 'Select district...' : 'Pick province first'}</option>
                      {districts.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Sector">
                    <select
                      value={form.sector_id || ''}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          sector_id: e.target.value,
                          cell_id: '',
                          village_id: '',
                        })
                      }
                      disabled={!form.district_id}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="">{form.district_id ? 'Select sector...' : 'Pick district first'}</option>
                      {sectors.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Cell">
                    <select
                      value={form.cell_id || ''}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          cell_id: e.target.value,
                          village_id: '',
                        })
                      }
                      disabled={!form.sector_id}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="">{form.sector_id ? 'Select cell...' : 'Pick sector first'}</option>
                      {cells.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Village">
                    <select
                      value={form.village_id || ''}
                      onChange={(e) => setForm({ ...form, village_id: e.target.value })}
                      disabled={!form.cell_id}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="">{form.cell_id ? 'Select village...' : 'Pick cell first'}</option>
                      {villages.map((v) => (
                        <option key={v.id} value={v.id}>{v.name}</option>
                      ))}
                    </select>
                  </Field>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-700 grid grid-cols-2 gap-3">
                <Field label="Phone">
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                  />
                </Field>
                <Field label="Email">
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                  />
                </Field>
              </div>

              <Field label="Address">
                <textarea
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm resize-none"
                />
              </Field>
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
                className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-sky-500 to-indigo-600 rounded-lg hover:shadow-lg disabled:opacity-50"
              >
                {saving ? 'Saving...' : editModal === 'new' ? 'Create school' : 'Save changes'}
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