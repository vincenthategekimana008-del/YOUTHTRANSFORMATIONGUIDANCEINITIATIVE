import { getApiBase } from '../../services/apiConfig.js';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, Tag, ArrowRight, Newspaper } from 'lucide-react';
import PageHero from '../../components/PageHero';

const CATEGORIES = ['ALL', 'NEWS', 'STORY', 'ANNOUNCEMENT', 'EVENT'];

export default function News() {
  const { i18n } = useTranslation();
  const lang = (i18n.language || 'en').slice(0, 2);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('ALL');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    const base = getApiBase();
    fetch(`${base}/news?lang=${lang}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data)) {
          setArticles(data);
        } else {
          setError('Unable to load news');
        }
      })
      .catch(() => active && setError('Unable to load news'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [lang]);

  const filtered = activeCategory === 'ALL'
    ? articles
    : articles.filter((a) => a.category === activeCategory);

  const formatDate = (d) => {
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  return (
    <>
      {/* HERO */}
      <PageHero
        eyebrow="News & Stories"
        title="Latest News and Stories"
        description="Announcements, updates, and stories from the YTGI journey - as transformation happens."
        backgroundImage="https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1600&q=80&auto=format&fit=crop"
        overlayClass="bg-gradient-to-br from-sky-900/80 via-slate-900/70 to-sky-800/75"
        actions={[
          { label: 'Browse Stories', href: '#news-list', trailingIcon: ArrowRight },
          { label: 'Contact YTGI', to: '/contact', variant: 'secondary' },
        ]}
        rightImage="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=900&q=80&auto=format&fit=crop"
        rightImageAlt="Students and community stories"
        rightBadge="Stay updated"
        rightTitle="Stories of growth and impact"
        rightDescription="Read the latest updates, announcements, and transformation stories from YTGI."
        rightCtaLabel="Read stories"
        rightCtaHref="#news-list"
      />

      {/* CATEGORY FILTER */}
      <section className="max-w-7xl mx-auto px-4 pt-12">
        <div className="flex flex-wrap gap-2 justify-center">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat
                  ? 'bg-sky-500 text-white'
                  : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat === 'ALL' ? 'All' : cat.charAt(0) + cat.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </section>

      {/* ARTICLES GRID */}
      <section id="news-list" className="max-w-7xl mx-auto px-4 py-12">
        {loading && (
          <div className="text-center py-16 text-gray-500 dark:text-gray-400">
            Loading news...
          </div>
        )}

        {error && (
          <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center">
            <p className="text-red-800 dark:text-red-200">{error}</p>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-700 p-12 text-center max-w-2xl mx-auto">
            <div className="w-16 h-16 rounded-full bg-sky-100 dark:bg-sky-900/50 text-sky-600 flex items-center justify-center mx-auto mb-4">
              <Newspaper className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              No news yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {activeCategory === 'ALL'
                ? 'No articles published yet. Check back soon.'
                : `No ${activeCategory.toLowerCase()} articles yet. Try another category.`}
            </p>
            <Link to="/contact" className="inline-flex items-center gap-2 bg-sky-500 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-sky-600 transition">
              Contact YTGI
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((article) => (
              <Link
                key={article.id}
                to={`/news/${article.slug}`}
                className="group bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-slate-700 hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                {article.cover_image ? (
                  <div className="h-48 overflow-hidden bg-gray-100 dark:bg-slate-800">
                    <img
                      src={article.cover_image}
                      alt={article.title_en}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="h-48 bg-gradient-to-br from-sky-500 to-sky-700 flex items-center justify-center">
                    <Newspaper className="w-16 h-16 text-white/30" />
                  </div>
                )}

                <div className="p-6">
                  <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mb-3">
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-sky-50 dark:bg-sky-900/30 text-sky-600 font-medium">
                      <Tag className="w-3 h-3" />
                      {article.category}
                    </span>
                    {article.published_at && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(article.published_at)}
                      </span>
                    )}
                  </div>

                  <h2 className="font-bold text-lg text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-sky-600 transition-colors">
                    {article[`title_${lang}`] || article.title_en}
                  </h2>

                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                    {article.excerpt}
                  </p>

                  <span className="inline-flex items-center gap-1 text-sky-600 font-semibold text-sm group-hover:gap-2 transition-all">
                    Read More
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}