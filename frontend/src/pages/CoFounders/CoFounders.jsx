import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';

const SOCIAL_ICONS = {
  facebook: 'facebook',
  instagram: 'instagram',
  linkedin: 'linkedin',
  x: 'twitter',
  youtube: 'youtube',
  tiktok: 'music-2',
  whatsapp: 'message-circle',
  telegram: 'send',
  website: 'globe',
  other: 'link',
};

export default function CoFounders() {
  const [coFounders, setCoFounders] = useState([]);
  const [loading, setLoading] = useState(true);

  const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  useEffect(() => {
    fetch(`${base}/co-founders`)
      .then((r) => r.json())
      .then((d) => setCoFounders(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="bg-gradient-to-br from-amber-500 via-orange-600 to-orange-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20 md:py-24">
          <div className="max-w-3xl">
            <div className="text-xs font-bold text-amber-100 tracking-widest mb-3 uppercase">
              Our People
            </div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">
              The co-founders behind YTGI
            </h1>
            <p className="text-lg text-amber-50">
              Meet the people who dedicated their time and vision to build the Youth
              Transformation and Guidance Program.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        {loading ? (
          <div className="text-center py-16 text-slate-500">Loading...</div>
        ) : coFounders.length === 0 ? (
          <div className="text-center py-16 text-slate-500">No profiles available yet.</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coFounders.map((c) => (
              <Link
                key={c.id}
                to={`/co-founders/${c.slug}`}
                className="group bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 hover:shadow-xl hover:-translate-y-1 transition-all"
              >
                <div className="relative h-64 bg-gradient-to-br from-amber-400 to-orange-600">
                  {c.profile_photo ? (
                    <img
                      src={c.profile_photo}
                      alt={c.full_name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-white text-6xl font-bold opacity-40">
                        {c.full_name?.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                      </span>
                    </div>
                  )}
                  {c.is_featured && (
                    <span className="absolute top-4 right-4 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/90 text-amber-700 text-xs font-bold">
                      <Star className="w-3 h-3 fill-amber-500" /> Featured
                    </span>
                  )}
                </div>
                <div className="p-6">
                  <h2 className="font-bold text-lg text-slate-900 dark:text-white mb-1 group-hover:text-amber-600 transition-colors">
                    {c.display_name || c.full_name}
                  </h2>
                  {c.current_position && (
                    <p className="text-sm text-slate-500 mb-2">{c.current_position}</p>
                  )}
                  {c.professional_headline && (
                    <p className="text-sm text-amber-600 dark:text-amber-400 font-medium mb-3">
                      {c.professional_headline}
                    </p>
                  )}
                  {c.short_bio && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 mb-4">
                      {c.short_bio}
                    </p>
                  )}
                  {c.social_links?.length > 0 && (
                    <div className="flex gap-2 mb-4">
                      {c.social_links.slice(0, 5).map((link) => (
                        <span
                          key={link.id}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            window.open(link.profile_url, '_blank', 'noopener,noreferrer');
                          }}
                          className="w-8 h-8 rounded-full bg-amber-50 dark:bg-amber-900/20 text-amber-600 flex items-center justify-center hover:bg-amber-100 cursor-pointer transition"
                        >
                          <i className={`icon-${SOCIAL_ICONS[link.platform] || 'link'} !text-[14px]`} />
                        </span>
                      ))}
                    </div>
                  )}
                  <span className="inline-flex items-center gap-1 text-amber-600 font-semibold text-sm group-hover:gap-2 transition">
                    Read profile <ArrowRight className="w-4 h-4" />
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