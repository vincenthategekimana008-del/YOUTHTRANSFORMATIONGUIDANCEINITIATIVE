import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Globe, GraduationCap, Briefcase, Award, Star } from 'lucide-react';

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

export default function CoFounderDetail() {
  const { slug } = useParams();
  const [co, setCo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  useEffect(() => {
    fetch(`${base}/co-founders/${slug}`)
      .then((r) => {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then(setCo)
      .catch(() => setError('Profile not found'))
      .finally(() => setLoading(false));
  }, [slug]);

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
          <Link to="/co-founders" className="text-amber-600 font-semibold">
            ← Back to Co-Founders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <section className="bg-gradient-to-br from-amber-500 via-orange-600 to-orange-700 text-white">
        <div className="max-w-5xl mx-auto px-4 py-12">
          <Link
            to="/co-founders"
            className="inline-flex items-center gap-1 text-sm text-amber-100 hover:text-white mb-8"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Co-Founders
          </Link>

          <div className="flex flex-col md:flex-row items-start md:items-end gap-8">
            <div className="w-40 h-40 rounded-2xl overflow-hidden bg-white/20 shrink-0 shadow-2xl">
              {co.profile_photo ? (
                <img
                  src={co.profile_photo}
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
                  <Star className="w-3 h-3 fill-white" /> Featured Co-Founder
                </span>
              )}
              <h1 className="text-3xl md:text-5xl font-bold mb-2">
                {co.display_name || co.full_name}
              </h1>
              {co.current_position && (
                <p className="text-xl text-amber-100 mb-2">{co.current_position}</p>
              )}
              {co.professional_headline && (
                <p className="text-lg text-white/90">{co.professional_headline}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 py-12 space-y-8">
        {(co.short_bio || co.full_bio) && (
          <section className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm border">
            <h2 className="text-2xl font-bold text-amber-600 mb-4">Biography</h2>
            {co.short_bio && (
              <p className="text-lg text-slate-700 dark:text-slate-300 mb-4 font-medium">
                {co.short_bio}
              </p>
            )}
            {co.full_bio && (
              <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line">
                {co.full_bio}
              </p>
            )}
          </section>
        )}

        {(co.vision || co.personal_statement) && (
          <section className="bg-amber-50 dark:bg-amber-900/20 rounded-2xl p-8 border border-amber-200 dark:border-amber-800">
            {co.vision && (
              <div className="mb-4">
                <h3 className="text-sm font-bold text-amber-700 dark:text-amber-400 uppercase mb-2">
                  Personal Vision
                </h3>
                <p className="text-slate-700 dark:text-slate-300 italic">{co.vision}</p>
              </div>
            )}
            {co.personal_statement && (
              <div>
                <h3 className="text-sm font-bold text-amber-700 dark:text-amber-400 uppercase mb-2">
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
            <h2 className="text-2xl font-bold text-amber-600 mb-4 flex items-center gap-2">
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
            <h2 className="text-2xl font-bold text-amber-600 mb-4 flex items-center gap-2">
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
                <h3 className="text-lg font-bold text-amber-600 mb-3">Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {co.skills.map((s) => (
                    <span
                      key={s.id}
                      className="px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 text-sm"
                    >
                      {s.name}
                    </span>
                  ))}
                </div>
              </section>
            )}
            {co.achievements?.length > 0 && (
              <section className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border">
                <h3 className="text-lg font-bold text-amber-600 mb-3 flex items-center gap-2">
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
            <h2 className="text-2xl font-bold text-amber-600 mb-4">Gallery</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {co.gallery.map((g) => (
                <div key={g.id} className="rounded-lg overflow-hidden">
                  {g.media_type === 'VIDEO' ? (
                    <video src={g.media_url} controls className="w-full" />
                  ) : (
                    <img
                      src={g.media_url}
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

        <section className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm border">
          <h2 className="text-2xl font-bold text-amber-600 mb-4">Connect</h2>
          <div className="flex flex-wrap gap-3 mb-4">
            {co.social_links?.map((link) => (
              <a
                key={link.id}
                href={link.profile_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500 text-white font-semibold hover:bg-amber-600 transition"
              >
                <i className={`icon-${SOCIAL_ICONS[link.platform] || 'link'} !text-[16px]`} />
                {link.label || link.platform}
              </a>
            ))}
          </div>
          {co.show_contact_publicly && (
            <div className="space-y-2 pt-4 border-t">
              {co.contact_email && (
                <a
                  href={`mailto:${co.contact_email}`}
                  className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-amber-600"
                >
                  <Mail className="w-4 h-4" /> {co.contact_email}
                </a>
              )}
              {co.contact_phone && (
                <a
                  href={`tel:${co.contact_phone}`}
                  className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-amber-600"
                >
                  <Phone className="w-4 h-4" /> {co.contact_phone}
                </a>
              )}
              {co.personal_website && (
                <a
                  href={co.personal_website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-amber-600"
                >
                  <Globe className="w-4 h-4" /> {co.personal_website}
                </a>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}