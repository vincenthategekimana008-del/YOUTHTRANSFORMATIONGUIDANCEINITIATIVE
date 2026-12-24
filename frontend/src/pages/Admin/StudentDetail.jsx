import { getApiBase } from '../../services/apiConfig.js';
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';

export default function AdminStudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const token = localStorage.getItem('ytgi_access_token');
  const base = getApiBase();

  useEffect(() => {
    fetch(`${base}/admin/students/${id}/full`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then(setStudent)
      .catch(() => setError('Unable to load student'))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <AdminLayout>
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/admin/students')}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Back"
          >
            <i className="lucide lucide-arrow-left !text-[20px]" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Student Profile</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Full record & PLDP</p>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6 overflow-auto bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {loading ? (
          <div className="text-slate-500">Loading...</div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-800 max-w-md">{error}</div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6 max-w-6xl">
            {/* Left column */}
            <div className="lg:col-span-1 space-y-4">
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm p-6 text-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 text-white flex items-center justify-center text-3xl font-bold mx-auto mb-4 shadow-lg">
                  {student.first_name[0]}{student.last_name[0]}
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {student.first_name} {student.last_name}
                </h2>
                <div className="text-sm font-mono text-slate-500 mt-1">{student.student_code}</div>
                <span className="inline-block mt-3 text-xs px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                  {student.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm p-5">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wide mb-3">Details</h3>
                <div className="space-y-2 text-sm">
                  <Row label="Class" value={student.class_level || '—'} />
                  <Row label="Gender" value={student.gender || '—'} />
                  <Row label="School" value={student.schools?.name || '—'} />
                  <Row label="Guardian" value={student.guardian_name || '—'} />
                  <Row label="Guardian Phone" value={student.guardian_phone || '—'} />
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm p-5">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wide mb-3">
                  Groups ({student.group_members?.length || 0})
                </h3>
                {student.group_members?.length === 0 ? (
                  <p className="text-sm text-slate-500">Not in any group</p>
                ) : (
                  <div className="space-y-2">
                    {student.group_members.map((gm) => (
                      <div key={gm.student_groups.id} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900/50">
                        <div className="font-medium text-sm">{gm.student_groups.name}</div>
                        <div className="text-xs text-slate-500">{gm.student_groups.schools?.name}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right column */}
            <div className="lg:col-span-2 space-y-4">
              {/* PLDP */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm p-6">
                <div className="flex items-center gap-2 mb-4">
                  <i className="lucide lucide-target !text-[20px] text-sky-500" />
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">Personal Life Development Plan</h3>
                </div>
                {student.student_plans?.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4">No PLDP created yet for this student.</p>
                ) : (
                  (() => {
                    const plan = student.student_plans[0];
                    return (
                      <>
                        <div className="grid md:grid-cols-2 gap-3 mb-4">
                          <PldpField label="Vision" value={plan.vision} />
                          <PldpField label="Strengths" value={plan.strengths} />
                          <PldpField label="Talents" value={plan.talents} />
                          <PldpField label="Values" value={plan.values_text} />
                          <PldpField label="Challenges" value={plan.challenges} />
                          <PldpField label="Support Needed" value={plan.support_needed} />
                        </div>
                        {plan.student_goals?.length > 0 && (
                          <div className="mt-4">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Goals</div>
                            <div className="space-y-2">
                              {plan.student_goals.map((g) => (
                                <div key={g.id} className="p-3 rounded-lg bg-sky-50 dark:bg-sky-900/20 border border-sky-100 dark:border-sky-800">
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="font-medium text-sm text-slate-900 dark:text-white">{g.title}</span>
                                    <span className="text-xs px-2 py-0.5 rounded bg-white dark:bg-slate-700 font-medium">{g.status}</span>
                                  </div>
                                  <p className="text-xs text-slate-600 dark:text-slate-400">{g.description}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()
                )}
              </div>

              {/* Reflections */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/70 dark:border-slate-700/70 shadow-sm p-6">
                <div className="flex items-center gap-2 mb-4">
                  <i className="lucide lucide-message-square !text-[20px] text-violet-500" />
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">Personal Reflections</h3>
                </div>
                {student.personal_reflections?.length === 0 ? (
                  <p className="text-sm text-slate-500">No reflections yet.</p>
                ) : (
                  <div className="space-y-3">
                    {student.personal_reflections.map((r) => (
                      <div key={r.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50">
                        <div className="text-xs text-slate-500 mb-1">{new Date(r.created_at).toLocaleString()}</div>
                        <p className="text-sm text-slate-700 dark:text-slate-300">{r.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </AdminLayout>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-slate-500 shrink-0">{label}</span>
      <span className="text-slate-900 dark:text-white text-right truncate">{value}</span>
    </div>
  );
}

function PldpField({ label, value }) {
  return (
    <div>
      <div className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">{label}</div>
      <div className="text-sm text-slate-700 dark:text-slate-300">{value || '—'}</div>
    </div>
  );
}