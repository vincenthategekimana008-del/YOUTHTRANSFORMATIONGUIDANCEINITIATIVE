import { getApiBase } from '../../services/apiConfig.js';
import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, Tag, ArrowLeft, Newspaper, User } from 'lucide-react';

export default function NewsDetail() {
  const { i18n } = useTranslation();
  const lang = (i18n.language || 'en').slice(0, 2);
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    const base = getApiBase();
    fetch(`${base}/news/${encodeURIComponent(slug)}`)
      .then(async (r) => {
        const data = await r.json().catch(() => null);
        if (!r.ok) throw new Error(data?.error || 'Article not found');
        return data;
      })
      .then((data) => active && data && setArticle(data))
      .catch((e) => active && setError(e.message || 'Unable to load article'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [slug]);

  const formatDate = (d) => {
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center text-gray-500 dark:text-gray-400">
        Loading article...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24">
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl p-8 text-center">
          <h1 className="text-xl font-bold text-red-800 dark:text-red-200 mb-2">
            {error}
          </h1>
          <p className="text-red-700 dark:text-red-300 mb-6">
            The article you are looking for may have been moved or unpublished.
          </p>
          <Link
            to="/news"
            className="inline-flex items-center gap-2 bg-sky-500 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-sky-600 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to News
          </Link>
        </div>
      </div>
    );
  }

  if (!article) return null;

  const body = article[`body_${lang}`] || article.body_en || '';
  const paragraphs = String(body)
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="pb-20">
      <div className="bg-gradient-to-br from-sky-600 to-sky-800 text-white">
        <div className="max-w-3xl mx-auto px-4 py-16 md:py-20">
          <Link
            to="/news"
            className="inline-flex items-center gap-2 text-sky-100 hover:text-white text-sm font-semibold mb-6 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            All news & stories
          </Link>
          <div className="flex flex-wrap items-center gap-3 text-xs mb-4">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 font-semibold">
              <Tag className="w-3 h-3" />
              {article.category}
            </span>
            {article.published_at && (
              <span className="inline-flex items-center gap-1 text-sky-100">
                <Calendar className="w-3 h-3" />
                {formatDate(article.published_at)}
              </span>
            )}
          </div>
          <h1 className="text-3xl md:text-5xl font-bold leading-tight">
            {article[`title_${lang}`] || article.title_en}
          </h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 -mt-8">
        {article.cover_image ? (
          <div className="rounded-2xl overflow-hidden shadow-xl bg-gray-100 dark:bg-slate-800">
            <img
              src={article.cover_image}
              alt={article.title_en || 'Article cover'}
              className="w-full max-h-[420px] object-cover"
            />
          </div>
        ) : (
          <div className="rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 shadow-xl h-40 flex items-center justify-center">
            <Newspaper className="w-16 h-16 text-white/30" />
          </div>
        )}
      </div>

      <div className="max-w-3xl mx-auto px-4 mt-10">
        <div className="prose prose-lg dark:prose-invert max-w-none">
          {paragraphs.length > 0 ? (
            paragraphs.map((p, i) => (
              <p
                key={i}
                className="text-gray-700 dark:text-gray-300 leading-relaxed mb-5"
              >
                {p}
              </p>
            ))
          ) : (
            <p className="text-gray-500 dark:text-gray-400">
              The full story will be available soon.
            </p>
          )}
        </div>

        <div className="mt-12 pt-6 border-t border-gray-200 dark:border-slate-700 flex items-center justify-between flex-wrap gap-4">
          <span className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <User className="w-4 h-4" />
            YTGI Communications
          </span>
          <Link
            to="/news"
            className="inline-flex items-center gap-2 text-sky-600 font-semibold text-sm hover:gap-3 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to News
          </Link>
        </div>
      </div>
    </article>
  );
}
