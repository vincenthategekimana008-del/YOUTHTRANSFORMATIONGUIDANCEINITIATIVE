import { getApiBase } from '../../services/apiConfig.js';
import { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { WorkspaceHeader, CommandBar, EmptyState, Skeleton } from '../../components/admin/Workspace';

const CATEGORIES = [
  'LEARNING_MATERIALS', 'TRAINING_GUIDES', 'EDUCATIONAL_DOCUMENTS',
  'PRESENTATIONS', 'REPORTS', 'VIDEOS', 'AUDIO', 'PUBLICATIONS', 'OTHER',
];

export default function AdminResources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editModal, setEditModal] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [uploadingFiles, setUploadingFiles] = useState([]);

  const token = localStorage.getItem('ytgi_access_token');
  const base = getApiBase();
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (statusFilter) params.set('status', statusFilter);

    fetch(`${base}/admin/resources?${params}`, { headers })
      .then((r) => r.json())
      .then((d) => setResources(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  };

  useEffect(load, [search, statusFilter]);

  const openNew = () => {
    setForm({
      title_en: '', title_rw: '', title_fr: '',
      description_en: '', category: 'LEARNING_MATERIALS',
      language: 'en', status: 'DRAFT', cover_image: '', display_order: 0,
    });
    setFormError('');
    setEditModal('new');
    setUploadingFiles([]);
  };

  const openEdit = async (resource) => {
    const res = await fetch(`${base}/admin/resources/${resource.id}`, { headers });
    const full = await res.json();
    setForm({ ...full });
    setEditModal({ resource });
    setUploadingFiles(full.attachments || []);
  };

  const saveResource = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const isNew = editModal === 'new';
      const url = isNew ? `${base}/admin/resources` : `${base}/admin/resources/${form.id}`;
      const method = isNew ? 'POST' : 'PATCH';
      const res = await fetch(url, { method, headers, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Save failed');
        return;
      }
      if (isNew) {
        setForm(data);
        setEditModal({ resource: data });
      } else {
        setEditModal(null);
        load();
      }
    } catch {
      setFormError('Network error');
    } finally {
      setSaving(false);
    }
  };

  const uploadFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !form.id) return;

    const fd = new FormData();
    fd.append('file', file);
    fd.append('fileTitle', file.name);
    fd.append('category', `RESOURCES/${form.category || 'OTHER_RESOURCES'}`);

    try {
      const res = await fetch(`${base}/admin/resources/${form.id}/attachments`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Upload failed');
        return;
      }
      setUploadingFiles([...uploadingFiles, data]);
    } catch {
      alert('Upload failed');
    }
  };

  const removeAttachment = async (attachmentId) => {
    if (!confirm('Remove this attachment?')) return;
    await fetch(`${base}/admin/resources/${form.id}/attachments/${attachmentId}`, {
      method: 'DELETE',
      headers,
    });
    setUploadingFiles(uploadingFiles.filter((f) => f.id !== attachmentId));
  };

  const deleteResource = async (resource) => {
    if (!confirm(`Delete "${resource.title_en}"? This cannot be undone.`)) return;
    const res = await fetch(`${base}/admin/resources/${resource.id}`, {
      method: 'DELETE',
      headers,
    });
    if (!res.ok) {
      alert('Delete failed');
      return;
    }
    load();
  };

  const togglePublish = async (resource) => {
    await fetch(`${base}/admin/resources/${resource.id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({
        status: resource.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED',
      }),
    });
    load();
  };

  return (
    <AdminLayout>
      <WorkspaceHeader
        title="Resources"
        description="Manage public learning materials and educational resources"
        breadcrumb={[{ label: 'Admin', href: '/admin' }, { label: 'Resources' }]}
        actions={
          <button
            onClick={openNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg transition"
          >
            <i className="icon-plus !text-[16px]" />
            New Resource
          </button>
        }
      />

      <CommandBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search resources..."
        filters={[
          {
            key: 'status',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: '', label: 'All statuses' },
              { value: 'DRAFT', label: 'Drafts' },
              { value: 'PUBLISHED', label: 'Published' },
              { value: 'ARCHIVED', label: 'Archived' },
            ],
          },
        ]}
      />

      <main className="flex-1 p-6 overflow-auto bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {loading ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border overflow-hidden">
            <Skeleton rows={6} columns={3} />
          </div>
        ) : resources.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border">
            <EmptyState
              icon="book-open"
              title={search ? 'No resources match' : 'No resources yet'}
              description="Create your first resource to start building the public library."
              action={
                <button
                  onClick={openNew}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white text-sm font-semibold"
                >
                  <i className="icon-plus !text-[16px]" />
                  Create Resource
                </button>
              }
            />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {resources.map((r) => (
              <div key={r.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition overflow-hidden">
                {r.cover_image ? (
                  <img src={r.cover_image} alt={r.title_en} className="w-full h-40 object-cover" />
                ) : (
                  <div className="w-full h-40 bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                    <i className="icon-book-open !text-[48px] text-white/40" />
                  </div>
                )}
                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400 font-medium">
                      {r.category?.replace(/_/g, ' ')}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      r.status === 'PUBLISHED' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                    }`}>{r.status}</span>
                  </div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white mb-1 line-clamp-2">
                    {r.title_en}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
                    {r.description_en || '—'}
                  </p>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
                    <span className="text-xs text-slate-500">{r._count?.attachments || 0} files</span>
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(r)} className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600" title="Edit">
                        <i className="icon-pencil !text-[16px]" />
                      </button>
                      <button onClick={() => togglePublish(r)} className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700" title={r.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}>
                        <i className={`icon-${r.status === 'PUBLISHED' ? 'eye-off' : 'eye'} !text-[16px]`} />
                      </button>
                      <button onClick={() => deleteResource(r)} className="p-2 rounded hover:bg-rose-50 text-rose-500" title="Delete">
                        <i className="icon-trash-2 !text-[16px]" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Edit Modal */}
      {editModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => editModal !== 'new' && setEditModal(null)}>
          <div onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-700">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between sticky top-0 bg-white dark:bg-slate-800 z-10">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {editModal === 'new' ? 'New Resource' : 'Edit Resource'}
              </h3>
              <button onClick={() => setEditModal(null)} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                <i className="icon-x !text-[18px]" />
              </button>
            </div>

            {formError && (
              <div className="mx-6 mt-4 p-3 rounded-lg bg-rose-50 text-sm text-rose-700">{formError}</div>
            )}

            <form onSubmit={saveResource} className="p-6 space-y-4">
              <div className="grid md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Title (English) *</label>
                  <input type="text" required value={form.title_en || ''} onChange={(e) => setForm({ ...form, title_en: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Category *</label>
                  <select required value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-sm">
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description (English)</label>
                <textarea rows={5} value={form.description_en || ''} onChange={(e) => setForm({ ...form, description_en: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-sm" />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Cover Image URL</label>
                <input type="text" value={form.cover_image || ''} onChange={(e) => setForm({ ...form, cover_image: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-sm" />
              </div>

              <div className="grid md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Status</label>
                  <select value={form.status || 'DRAFT'} onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-sm">
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Language</label>
                  <select value={form.language || 'en'} onChange={(e) => setForm({ ...form, language: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-sm">
                    <option value="en">English</option>
                    <option value="rw">Kinyarwanda</option>
                    <option value="fr">Français</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Display Order</label>
                  <input type="number" value={form.display_order ?? 0} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-sm" />
                </div>
              </div>

              <button type="submit" disabled={saving}
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-semibold text-sm disabled:opacity-50">
                {saving ? 'Saving...' : editModal === 'new' ? 'Create Resource' : 'Save Changes'}
              </button>

              {/* Attachments section — only if resource exists */}
              {form.id && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-bold text-sm">File Attachments ({uploadingFiles.length})</h4>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500 text-white text-xs font-semibold cursor-pointer">
                      <i className="icon-upload !text-[14px]" />
                      Upload
                      <input type="file" className="hidden" onChange={uploadFile} />
                    </label>
                  </div>
                  {uploadingFiles.map((att) => (
                    <div key={att.id} className="flex items-center gap-2 py-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
                      <i className="icon-file-text !text-[18px] text-sky-500" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{att.file_title}</div>
                        <div className="text-xs text-slate-500">
                          {att.file_size ? `${(Number(att.file_size) / 1024).toFixed(0)} KB` : ''}
                          {att.file_type ? ` · ${att.file_type}` : ''}
                        </div>
                      </div>
                      {att.gofile_page_url && (
                        <a href={att.gofile_page_url} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-sky-600 hover:underline">View</a>
                      )}
                      <button type="button" onClick={() => removeAttachment(att.id)} className="text-rose-500 p-1">
                        <i className="icon-trash-2 !text-[14px]" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}