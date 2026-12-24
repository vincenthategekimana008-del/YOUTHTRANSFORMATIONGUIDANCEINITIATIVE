import { getApiBase } from '../../services/apiConfig.js';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FileText, Search, ArrowRight, Star } from 'lucide-react';
import PageHero from '../../components/PageHero';

const CATEGORIES = [
  { key: 'ALL', label: 'All Resources' },
  { key: 'LEARNING_MATERIALS', label: 'Learning Materials' },
  { key: 'TRAINING_GUIDES', label: 'Training Guides' },
  { key: 'EDUCATIONAL_DOCUMENTS', label: 'Educational Documents' },
  { key: 'PRESENTATIONS', label: 'Presentations' },
  { key: 'REPORTS', label: 'Reports' },
  { key: 'VIDEOS', label: 'Videos' },
  { key: 'AUDIO', label: 'Audio' },
];

export default function Resources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');

  const base = getApiBase();

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category !== 'ALL') params.set('category', category);

    fetch(`${base}/resources?${params}`)
      .then((r) => r.json())
      .then((d) => setResources(d.items || []))
      .finally(() => setLoading(false));
  }, [search, category]);

  return (
    <>
      <PageHero
        eyebrow="Resources"
        title="Learning materials and educational resources"
        description="Freely accessible resources for students, mentors, and partners to support personal growth and guided transformation."
        backgroundImage="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=1600&q=80&auto=format&fit=crop"
        overlayClass="bg-gradient-to-br from-amber-900/70 via-sky-900/75 to-slate-900/80"
        actions={[
          { label: 'Browse Resources', href: '#resources-list', trailingIcon: ArrowRight },
          { label: 'Contact Us', to: '/contact', variant: 'secondary' },
        ]}
        rightImage="https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=900&q=80&auto=format&fit=crop"
        rightImageAlt="Books and learning materials"
        rightBadge="Learn & grow"
        rightTitle="Tools for every step of the journey"
        rightDescription="Find guides, documents, and materials you can use right away."
        rightCtaLabel="Browse resources"
        rightCtaHref="#resources-list"
      />

      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button key={c.key} onClick={() => setCategory(c.key)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  category === c.key ? 'bg-sky-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}>{c.label}</button>
            ))}
          </div>
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search resources..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-sm" />
          </div>
        </div>
      </section>

      <section id="resources-list" className="max-w-7xl mx-auto px-4 pb-20">
        {loading ? (
          <div className="text-center py-16 text-slate-500">Loading...</div>
        ) : resources.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl border">
            <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold mb-2">No resources yet</h3>
            <p className="text-sm text-slate-500">Resources will appear here once published.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map((r) => (
              <Link key={r.id} to={`/resources/${r.slug}`}
                className="group bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border hover:shadow-xl hover:-translate-y-1 transition-all">
                {r.cover_image ? (
                  <div className="h-44 overflow-hidden">
                    <img src={r.cover_image} alt={r.title_en} className="w-full h-full object-cover group-hover:scale-105 transition" loading="lazy" />
                  </div>
                ) : (
                  <div className="h-44 bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                    <FileText className="w-16 h-16 text-white/40" />
                  </div>
                )}
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="text-xs text-amber-600 font-semibold uppercase">{r.category?.replace(/_/g, ' ')}</div>
                    {r.is_featured && <Star className="w-3 h-3 fill-amber-500 text-amber-500" />}
                  </div>
                  <h2 className="font-bold text-lg text-slate-900 dark:text-white mb-2 line-clamp-2 group-hover:text-amber-600 transition-colors">
                    {r.title_en}
                  </h2>
                  {r.description_en && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 mb-4">{r.description_en}</p>
                  )}
                  <span className="inline-flex items-center gap-1 text-amber-600 font-semibold text-sm group-hover:gap-2 transition">
                    Read more <ArrowRight className="w-4 h-4" />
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