import { getApiBase } from '../../services/apiConfig.js';
import { resolveAssetUrl } from '../../services/branding.js';
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Globe, GraduationCap, Briefcase, Award, Star, ExternalLink } from 'lucide-react';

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

export default function CoFounderDetail() {
  const { slug } = useParams();
  const [co, setCo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const base = getApiBase();

  useEffect(() => {
    fetch(`${base}/co-founders/${slug}`)
      .then((r) => {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then(setCo)
      .catch(() => setError('Profile not found'))
      .finally(() => setLoading(false));
  }, [slug, base]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center">
        <div>
          <h2 className="text-2xl font-bold mb-2">{error}</h2>
          <Link to="/team" className="text-sky-600 font-semibold">
            ← Back to Team
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <section className="bg-gradient-to-br from-sky-900 via-sky-800 to-indigo-900 text-white">
        <div className="max-w-5xl mx-auto px-4 py-12">
          <Link
            to="/team"
            className="inline-flex items-center gap-1 text-sm text-sky-200 hover:text-white mb-8"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Team
          </Link>

          <div className="flex flex-col md:flex-row items-start md:items-end gap-8">
            <div className="w-40 h-40 rounded-2xl overflow-hidden bg-white/20 shrink-0 shadow-2xl">
              {resolveAssetUrl(co.profile_photo) ? (
                <img
                  src={resolveAssetUrl(co.profile_photo)}
                  alt={co.full_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white text-5xl font-bold">
                  {co.full_name?.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                </div>
              )}
            </div>
            <div className="flex-1">
              {co.is_featured && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold mb-3">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> Featured Team Member
                </span>
              )}
              <h1 className="text-3xl md:text-5xl font-bold mb-2">{co.full_name}</h1>
              {co.display_name && co.display_name !== co.full_name && (
                <p className="text-sm text-sky-200 mb-2">{co.display_name}</p>
              )}
              {(co.current_position || co.professional_title) && (
                <p className="text-xl text-sky-100 mb-2">
                  {co.current_position || co.professional_title}
                </p>
              )}
              {co.professional_headline && (
                <p className="text-lg text-white/90">{co.professional_headline}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-12 space-y-8">
        {(co.short_bio || co.full_bio || co.current_responsibilities) && (
          <section className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm border">
            <h2 className="text-2xl font-bold text-sky-600 dark:text-sky-400 mb-4">Biography</h2>
            {co.short_bio && (
              <p className="text-lg text-slate-700 dark:text-slate-300 mb-4 font-medium">
                {co.short_bio}
              </p>
            )}
            {co.full_bio && (
              <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line mb-4">
                {co.full_bio}
              </p>
            )}
            {co.current_responsibilities && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
                <h3 className="text-sm font-bold text-sky-700 dark:text-sky-300 uppercase tracking-wide mb-2">
                  Responsibilities at YTGI
                </h3>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line">
                  {co.current_responsibilities}
                </p>
              </div>
            )}
          </section>
        )}

        {(co.vision || co.personal_statement) && (
          <section className="bg-sky-50 dark:bg-sky-900/20 rounded-2xl p-8 border border-sky-200 dark:border-sky-800">
            {co.vision && (
              <div className="mb-4">
                <h3 className="text-sm font-bold text-sky-700 dark:text-sky-400 uppercase mb-2">
                  Personal Vision
                </h3>
                <p className="text-slate-700 dark:text-slate-300 italic">{co.vision}</p>
              </div>
            )}
            {co.personal_statement && (
              <div>
                <h3 className="text-sm font-bold text-sky-700 dark:text-sky-400 uppercase mb-2">
                  Personal Statement
                </h3>
                <p className="text-slate-700 dark:text-slate-300">
                  {co.personal_statement}
                </p>
              </div>
            )}
          </section>
        )}

        {co.education?.length > 0 && (
          <section className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm border">
            <h2 className="text-2xl font-bold text-sky-600 mb-4 flex items-center gap-2">
              <GraduationCap className="w-6 h-6" /> Education
            </h2>
            <div className="space-y-4">
              {co.education.map((e) => (
                <div
                  key={e.id}
                  className="pb-4 border-b border-slate-100 dark:border-slate-700 last:border-0"
                >
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                    {e.institution}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {[e.qualification, e.field_of_study, e.education_level]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  {e.start_year && (
                    <p className="text-xs text-slate-500 mt-1">
                      {e.start_year}
                      {e.completion_year ? ` – ${e.completion_year}` : ''}
                    </p>
                  )}
                  {e.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                      {e.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {co.experience?.length > 0 && (
          <section className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm border">
            <h2 className="text-2xl font-bold text-sky-600 mb-4 flex items-center gap-2">
              <Briefcase className="w-6 h-6" /> Professional Experience
            </h2>
            <div className="space-y-4">
              {co.experience.map((e) => (
                <div
                  key={e.id}
                  className="pb-4 border-b border-slate-100 dark:border-slate-700 last:border-0"
                >
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                    {e.position}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {e.organization}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {e.start_date ? new Date(e.start_date).getFullYear() : '?'}
                    {e.is_current
                      ? ' – Present'
                      : e.end_date
                      ? ` – ${new Date(e.end_date).getFullYear()}`
                      : ''}
                  </p>
                  {e.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                      {e.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {(co.skills?.length > 0 || co.achievements?.length > 0) && (
          <div className="grid md:grid-cols-2 gap-6">
            {co.skills?.length > 0 && (
              <section className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border">
                <h3 className="text-lg font-bold text-sky-600 mb-3">Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {co.skills.map((s) => (
                    <span
                      key={s.id}
                      className="px-3 py-1 rounded-full bg-sky-50 dark:bg-sky-900/20 text-sky-700 dark:text-sky-400 text-sm"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </section>
            )}
            {co.achievements?.length > 0 && (
              <section className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border">
                <h3 className="text-lg font-bold text-sky-600 mb-3 flex items-center gap-2">
                  <Award className="w-5 h-5" /> Achievements
                </h3>
                <div className="space-y-2">
                  {co.achievements.map((a) => (
                    <div key={a.id}>
                      <div className="font-medium text-sm">{a.title}</div>
                      {a.year && (
                        <div className="text-xs text-slate-500">{a.year}</div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {co.gallery?.length > 0 && (
          <section className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm border">
            <h2 className="text-2xl font-bold text-sky-600 mb-4">Gallery</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {co.gallery.map((g) => (
                <div key={g.id} className="rounded-lg overflow-hidden">
                  {g.media_type === 'VIDEO' ? (
                    <video src={resolveAssetUrl(g.media_url)} controls className="w-full" />
                  ) : (
                    <img
                      src={resolveAssetUrl(g.media_url)}
                      alt={g.caption || ''}
                      className="w-full h-40 object-cover"
                      loading="lazy"
                    />
                  )}
                  {g.caption && (
                    <p className="text-xs text-slate-500 mt-1">{g.caption}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {(() => {
          const links = (co.social_links || []).filter(
            (link) => link.profile_url && String(link.profile_url).trim() !== ''
          );
          const hasContact =
            co.show_contact_publicly &&
            (co.contact_email || co.contact_phone || co.personal_website);
          if (!links.length && !hasContact) return null;
          return (
            <section className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm border">
              <h2 className="text-2xl font-bold text-sky-600 dark:text-sky-400 mb-4">Connect</h2>
              {links.length > 0 && (
                <div className="flex flex-wrap gap-3 mb-4">
                  {links.map((link) => (
                    <a
                      key={link.id || link.profile_url}
                      href={link.profile_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sky-600 text-white font-semibold hover:bg-sky-700 transition"
                    >
                      <ExternalLink className="w-4 h-4" />
                      {link.label || SOCIAL_LABELS[String(link.platform || '').toLowerCase()] || link.platform || 'Website'}
                    </a>
                  ))}
                </div>
              )}
              {hasContact && (
                <div className={`space-y-2 ${links.length ? 'pt-4 border-t border-slate-100 dark:border-slate-700' : ''}`}>
                  {co.contact_email && (
                    <a
                      href={`mailto:${co.contact_email}`}
                      className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-sky-600"
                    >
                      <Mail className="w-4 h-4" /> {co.contact_email}
                    </a>
                  )}
                  {co.contact_phone && (
                    <a
                      href={`tel:${co.contact_phone}`}
                      className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-sky-600"
                    >
                      <Phone className="w-4 h-4" /> {co.contact_phone}
                    </a>
                  )}
                  {co.personal_website && (
                    <a
                      href={co.personal_website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-sky-600"
                    >
                      <Globe className="w-4 h-4" /> {co.personal_website}
                    </a>
                  )}
                </div>
              )}
            </section>
          );
        })()}
      </div>
    </div>
  );
}