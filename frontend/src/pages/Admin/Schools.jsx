import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';

export default function AdminSchools() {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('ytgp_access_token');
  const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  useEffect(() => {
    fetch(`${base}/admin/schools`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setSchools).finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout>
      <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 py-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Schools ({schools.length})</h1>
      </header>
      <main className="flex-1 p-6 overflow-auto">
        {loading ? <div className="text-gray-500">Loading...</div> : (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-slate-900 border-b border-gray-200 dark:border-slate-700">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Code</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Name</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">District</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Students</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                {schools.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                    <td className="px-4 py-3 text-sm font-mono text-gray-600 dark:text-gray-400">{s.code}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{s.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{s.district}</td>
                    <td className="px-4 py-3 text-center text-sm font-semibold text-sky-600">{s._count?.students ?? 0}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-1 rounded-full ${s.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
                        {s.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
                {schools.length === 0 && <tr><td colSpan="5" className="px-4 py-8 text-center text-sm text-gray-500">No schools yet</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </AdminLayout>
  );
}