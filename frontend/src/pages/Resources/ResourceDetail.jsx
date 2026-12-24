import { getApiBase } from '../../services/apiConfig.js';
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, FileText, Calendar } from 'lucide-react';

export default function ResourceDetail() {
  const { slug } = useParams();
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const base = getApiBase();

  useEffect(() => {
    fetch(`${base}/resources/${slug}`)
      .then((r) => {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then(setResource)
      .catch(() => setError('Resource not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading...</div>;
  if (error) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">{error}</h2>
        <Link to="/resources" className="text-sky-600 font-semibold">← Back to Resources</Link>
      </div>
    </div>
  );

  return (
    <article className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Link to="/resources" className="inline-flex items-center gap-1 text-sm text-slate-600 dark:text-slate-400 hover:text-amber-600 mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Resources
        </Link>

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border overflow-hidden">
          {resource.cover_image && (
            <img src={resource.cover_image} alt={resource.title_en} className="w-full h-72 object-cover" />
          )}

          <div className="p-8 md:p-10">
            {/* Orange title */}
            <div className="text-xs text-amber-600 font-semibold uppercase tracking-wide mb-2">
              {resource.category?.replace(/_/g, ' ')}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-amber-600 mb-4 leading-tight">
              {resource.title_en}
            </h1>

            <div className="flex flex-wrap gap-4 text-xs text-slate-500 mb-8 pb-8 border-b">
              {resource.published_at && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(resource.published_at).toLocaleDateString()}</span>}
              <span className="flex items-center gap-1"><FileText className="w-3 h-3" />{resource.attachments?.length || 0} attachments</span>
            </div>

            {/* Plain-text description from the live resources table */}
            {resource.description_en && (
              <div className="prose prose-slate dark:prose-invert max-w-none mb-8 whitespace-pre-wrap">
                {resource.description_en}
              </div>
            )}

            {/* Attachments */}
            {resource.attachments?.length > 0 && (
              <div className="mt-8 pt-8 border-t">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Downloads</h3>
                <div className="space-y-2">
                  {resource.attachments.map((att) => (
                    <a key={att.id} href={att.gofile_page_url || '#'} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-lg border bg-slate-50 dark:bg-slate-900 hover:border-amber-300 transition group">
                      <FileText className="w-5 h-5 text-amber-600 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{att.file_title}</div>
                        <div className="text-xs text-slate-500">
                          {att.file_size ? `${(Number(att.file_size) / 1024).toFixed(0)} KB` : ''}
                          {att.file_type ? ` · ${att.file_type}` : ''}
                        </div>
                      </div>
                      <Download className="w-4 h-4 text-slate-400 group-hover:text-amber-600" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}