import { getApiBase } from '../../services/apiConfig.js';
import { resolveAssetUrl } from '../../services/branding.js';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Briefcase, Users, AlertCircle, RefreshCw, ExternalLink, Globe } from 'lucide-react';

function initials(name) {
  return (name || 'YT')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

const SOCIAL_LABELS = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  x: 'X',
  twitter: 'X',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  whatsapp: 'WhatsApp',
  telegram: 'Telegram',
  website: 'Website',
  other: 'Link',
};

function SocialLink({ link }) {
  const label = link.label || SOCIAL_LABELS[String(link.platform || '').toLowerCase()] || link.platform || 'Website';
  return (
    <a
      href={link.profile_url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/50 text-xs font-semibold transition"
    >
      {link.platform === 'website' ? <Globe className="w-3.5 h-3.5" /> : <ExternalLink className="w-3.5 h-3.5" />}
      <span>{label}</span>
    </a>
  );
}

export default function CoFounders() {
  const [coFounders, setCoFounders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  const base = getApiBase();

  useEffect(() => {
    let active = true;
    fetch(`${base}/co-founders`, { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`Could not load the team (HTTP ${res.status})`);
        return res.json();
      })
      .then((data) => {
        if (active) setCoFounders(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) {
          setError(err?.message || 'Could not load the team. Please try again.');
          setCoFounders([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [base, retryKey]);

  return (
    <>
      <section className="bg-gradient-to-br from-sky-900 via-sky-800 to-indigo-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20 md:py-24">
          <div className="max-w-3xl">
            <div className="text-xs font-bold text-sky-200 tracking-widest mb-3 uppercase">
              Our People
            </div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">
              Meet the YTGI Team
            </h1>
            <p className="text-lg text-sky-100">
              The co-founders who share the vision, leadership, and commitment behind Youth
              Transformation Global Pathways.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true" aria-label="Loading team">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden animate-pulse">
                <div className="h-64 bg-slate-200 dark:bg-slate-700" />
                <div className="p-6 space-y-3">
                  <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-12 w-full rounded bg-slate-200 dark:bg-slate-700" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="max-w-xl mx-auto text-center bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-2xl p-8">
            <AlertCircle className="w-10 h-10 text-rose-600 dark:text-rose-400 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Unable to load team profiles</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError('');
                setRetryKey((k) => k + 1);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 text-white font-semibold hover:bg-sky-700 transition"
            >
              <RefreshCw className="w-4 h-4" /> Try again
            </button>
          </div>
        ) : coFounders.length === 0 ? (
          <div className="max-w-xl mx-auto text-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-12">
            <Users className="w-10 h-10 text-sky-500 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No team profiles published yet</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Team member profiles will appear here as soon as they are published.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coFounders.map((c) => {
              const photoUrl = resolveAssetUrl(c.profile_photo);
              const position = c.current_position || c.professional_title || '';
              const bio = c.short_bio || c.full_bio || '';
              const responsibilities = c.current_responsibilities || '';
              const links = (c.social_links || []).filter(
                (link) => link.profile_url && String(link.profile_url).trim() !== ''
              );

              return (
                <article
                  key={c.id}
                  className="group flex flex-col bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 hover:shadow-xl hover:-translate-y-1 transition-all"
                >
                  <Link to={`/team/${c.slug}`} className="block relative h-64 bg-gradient-to-br from-sky-500 to-indigo-600">
                    {photoUrl ? (
                      <img
                        src={photoUrl}
                        alt={c.full_name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-white text-6xl font-bold opacity-40">{initials(c.full_name)}</span>
                      </div>
                    )}
                    {c.is_featured && (
                      <span className="absolute top-4 right-4 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-sky-700 text-xs font-bold shadow">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> Featured
                      </span>
                    )}
                  </Link>

                  <div className="p-6 flex flex-col flex-1">
                    <Link to={`/team/${c.slug}`}>
                      <h2 className="font-bold text-xl text-slate-900 dark:text-white mb-1 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                        {c.full_name}
                      </h2>
                      {c.display_name && c.display_name !== c.full_name && (
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">{c.display_name}</p>
                      )}
                    </Link>
                    {position && (
                      <p className="text-sm font-semibold text-sky-600 dark:text-sky-400 mb-2 flex items-center gap-1.5">
                        <Briefcase className="w-4 h-4 shrink-0" /> {position}
                      </p>
                    )}
                    {c.professional_headline && (
                      <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">{c.professional_headline}</p>
                    )}
                    {bio && (
                      <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-4 mb-4 whitespace-pre-line">
                        {bio}
                      </p>
                    )}
                    {responsibilities && (
                      <div className="mb-4">
                        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1">
                          Responsibilities
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 whitespace-pre-line">
                          {responsibilities}
                        </p>
                      </div>
                    )}

                    {links.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {links.slice(0, 6).map((link) => (
                          <SocialLink key={link.id || link.profile_url} link={link} />
                        ))}
                      </div>
                    )}

                    <Link
                      to={`/team/${c.slug}`}
                      className="mt-auto inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-semibold text-sm hover:gap-2 transition-all"
                    >
                      View full profile <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
