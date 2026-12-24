import { getApiBase } from '../../services/apiConfig.js';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CalendarDays, MapPin, Users, ArrowRight, Clock, Tag } from 'lucide-react';
import PageHero from '../../components/PageHero';

const CATEGORIES = ['ALL', 'WORKSHOP', 'TRAINING', 'COMMUNITY', 'CEREMONY', 'OTHER'];

function formatDate(d) {
  if (!d) return { day: '--', month: '---', full: '' };
  const date = new Date(d);
  return {
    day: date.toLocaleDateString('en-GB', { day: '2-digit' }),
    month: date.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase(),
    full: date.toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
  };
}

function formatTime(d) {
  if (!d) return '';
  return new Date(d).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Events() {
  const { i18n } = useTranslation();
  const lang = (i18n.language || 'en').slice(0, 2);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [scope, setScope] = useState('upcoming');
  const [category, setCategory] = useState('ALL');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    const base = getApiBase();
    const params = new URLSearchParams({ scope, limit: '60' });
    if (category !== 'ALL') params.set('category', category);
    fetch(`${base}/events?${params}`)
      .then(async (r) => {
        const data = await r.json().catch(() => null);
        if (!r.ok) throw new Error(data?.error || 'Unable to load events');
        return data;
      })
      .then((data) => active && setEvents(Array.isArray(data?.items) ? data.items : []))
      .catch((e) => active && setError(e.message || 'Unable to load events'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [scope, category]);

  return (
    <>
      <PageHero
        eyebrow="News & Events"
        title="Gather. Learn. Transform."
        description="Workshops, trainings and community moments where the YTGI journey comes to life across Rwanda."
        backgroundImage="https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=1600&q=80&auto=format&fit=crop"
        overlayClass="bg-gradient-to-br from-indigo-900/80 via-sky-900/70 to-slate-900/80"
        actions={[
          { label: 'See Upcoming Events', href: '#events-list', trailingIcon: ArrowRight },
          { label: 'Contact Us', to: '/contact', variant: 'secondary' },
        ]}
        rightImage="https://images.unsplash.com/photo-1511578314322-379afb476865?w=900&q=80&auto=format&fit=crop"
        rightImageAlt="Community gathering and event"
        rightBadge="Join us"
        rightTitle="Be part of the next moment"
        rightDescription="Find workshops, trainings, and community events you can attend or support."
        rightCtaLabel="View events"
        rightCtaHref="#events-list"
      />

      <section className="max-w-7xl mx-auto px-4 pt-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="inline-flex rounded-xl bg-gray-100 dark:bg-slate-800 p-1 self-start">
            {[
              { key: 'upcoming', label: 'Upcoming' },
              { key: 'past', label: 'Past' },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setScope(t.key)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  scope === t.key
                    ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-300 shadow-sm'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'bg-sky-500 text-white'
                    : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat === 'ALL' ? 'All' : cat.charAt(0) + cat.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section id="events-list" className="max-w-7xl mx-auto px-4 py-10 pb-20">
        {loading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-64 rounded-2xl bg-gray-100 dark:bg-slate-800 animate-pulse"
              />
            ))}
          </div>
        )}

        {error && (
          <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center">
            <p className="text-red-800 dark:text-red-200">{error}</p>
          </div>
        )}

        {!loading && !error && events.length === 0 && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-700 p-12 text-center max-w-2xl mx-auto">
            <div className="w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
              <CalendarDays className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              {scope === 'upcoming' ? 'No upcoming events' : 'No past events'}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {scope === 'upcoming'
                ? 'New events will be published here. Check back soon or follow our news.'
                : 'Past event highlights will appear here as the programme grows.'}
            </p>
            <Link
              to="/news"
              className="inline-flex items-center gap-2 bg-sky-500 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-sky-600 transition"
            >
              Read the latest news
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {!loading && !error && events.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => {
              const date = formatDate(event.starts_at);
              return (
                <Link
                  key={event.id}
                  to={`/events/${event.slug}`}
                  className="group bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-slate-700 hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col"
                >
                  <div className="relative h-44 bg-gradient-to-br from-indigo-600 to-sky-600 overflow-hidden">
                    {event.cover_image ? (
                      <img
                        src={event.cover_image}
                        alt={event.title_en}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <CalendarDays className="w-16 h-16 text-white/30" />
                      </div>
                    )}
                    <div className="absolute top-4 left-4 bg-white dark:bg-slate-900 rounded-xl px-3 py-2 text-center shadow-lg">
                      <div className="text-2xl font-bold text-sky-600 leading-none">
                        {date.day}
                      </div>
                      <div className="text-[10px] font-bold tracking-widest text-gray-500 dark:text-gray-400 mt-1">
                        {date.month}
                      </div>
                    </div>
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-3">
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-300 font-semibold">
                        <Tag className="w-3 h-3" />
                        {event.category}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatTime(event.starts_at)}
                      </span>
                    </div>

                    <h2 className="font-bold text-lg text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-sky-600 transition-colors">
                      {event[`title_${lang}`] || event.title_en}
                    </h2>

                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                      {event[`description_${lang}`] ||
                        event.description_en ||
                        'Join us for this YTGI event.'}
                    </p>

                    <div className="mt-auto flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                      {event.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {event.location}
                        </span>
                      )}
                      {event.capacity && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {event.capacity} places
                        </span>
                      )}
                    </div>

                    <span className="mt-4 inline-flex items-center gap-1 text-sky-600 font-semibold text-sm group-hover:gap-2 transition-all">
                      View event
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
