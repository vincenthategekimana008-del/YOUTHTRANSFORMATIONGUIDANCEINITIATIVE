import { getApiBase } from '../../services/apiConfig.js';
import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  MapPin,
  Users,
  Tag,
  CalendarX,
} from 'lucide-react';

function formatFullDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatTime(d) {
  if (!d) return '';
  return new Date(d).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function EventDetail() {
  const { i18n } = useTranslation();
  const lang = (i18n.language || 'en').slice(0, 2);
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    const base = getApiBase();
    fetch(`${base}/events/${encodeURIComponent(slug)}`)
      .then(async (r) => {
        const data = await r.json().catch(() => null);
        if (!r.ok) throw new Error(data?.error || 'Event not found');
        return data;
      })
      .then((data) => active && data && setEvent(data))
      .catch((e) => active && setError(e.message || 'Unable to load event'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center text-gray-500 dark:text-gray-400">
        Loading event...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24">
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl p-8 text-center">
          <CalendarX className="w-10 h-10 text-red-500 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-red-800 dark:text-red-200 mb-2">
            {error}
          </h1>
          <p className="text-red-700 dark:text-red-300 mb-6">
            This event may have ended, been unpublished, or the link is incorrect.
          </p>
          <Link
            to="/events"
            className="inline-flex items-center gap-2 bg-sky-500 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-sky-600 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            All events
          </Link>
        </div>
      </div>
    );
  }

  if (!event) return null;

  const isPast = event.starts_at && new Date(event.starts_at) < new Date();
  const paragraphs = String(event[`description_${lang}`] || event.description_en || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="pb-20">
      <div className="bg-gradient-to-br from-indigo-700 via-sky-700 to-sky-600 text-white">
        <div className="max-w-5xl mx-auto px-4 py-16 md:py-20">
          <Link
            to="/events"
            className="inline-flex items-center gap-2 text-sky-100 hover:text-white text-sm font-semibold mb-6 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            All events
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-4 text-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 font-semibold">
              <Tag className="w-3 h-3" />
              {event.category}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 font-semibold">
              {isPast ? 'Past event' : 'Upcoming event'}
            </span>
          </div>

          <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-4">
            {event[`title_${lang}`] || event.title_en}
          </h1>

          <div className="flex flex-wrap items-center gap-5 text-sky-100 text-sm">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="w-4 h-4" />
              {formatFullDate(event.starts_at)}
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock className="w-4 h-4" />
              {formatTime(event.starts_at)}
              {event.ends_at ? ` – ${formatTime(event.ends_at)}` : ''}
            </span>
            {event.location && (
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {event.location}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 -mt-8">
        {event.cover_image ? (
          <div className="rounded-2xl overflow-hidden shadow-xl bg-gray-100 dark:bg-slate-800">
            <img
              src={event.cover_image}
              alt={event.title_en || 'Event cover'}
              className="w-full max-h-[460px] object-cover"
            />
          </div>
        ) : (
          <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-sky-500 shadow-xl h-40 flex items-center justify-center">
            <CalendarDays className="w-16 h-16 text-white/30" />
          </div>
        )}
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-10 grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            About this event
          </h2>
          {paragraphs.length > 0 ? (
            paragraphs.map((p, i) => (
              <p
                key={i}
                className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4"
              >
                {p}
              </p>
            ))
          ) : (
            <p className="text-gray-500 dark:text-gray-400">
              More details about this event will be shared soon.
            </p>
          )}
        </div>

        <aside className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-700 rounded-2xl p-6 h-fit">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">
            Event details
          </h3>
          <ul className="space-y-4 text-sm">
            <li className="flex gap-3">
              <CalendarDays className="w-5 h-5 text-sky-500 shrink-0" />
              <div>
                <div className="font-semibold text-gray-900 dark:text-white">Date</div>
                <div className="text-gray-600 dark:text-gray-400">
                  {formatFullDate(event.starts_at)}
                </div>
              </div>
            </li>
            <li className="flex gap-3">
              <Clock className="w-5 h-5 text-sky-500 shrink-0" />
              <div>
                <div className="font-semibold text-gray-900 dark:text-white">Time</div>
                <div className="text-gray-600 dark:text-gray-400">
                  {formatTime(event.starts_at)}
                  {event.ends_at ? ` – ${formatTime(event.ends_at)}` : ''}
                </div>
              </div>
            </li>
            {event.location && (
              <li className="flex gap-3">
                <MapPin className="w-5 h-5 text-sky-500 shrink-0" />
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white">
                    Location
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">
                    {event.location}
                  </div>
                </div>
              </li>
            )}
            {event.capacity && (
              <li className="flex gap-3">
                <Users className="w-5 h-5 text-sky-500 shrink-0" />
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white">
                    Capacity
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">
                    {event.capacity} participants
                  </div>
                </div>
              </li>
            )}
          </ul>

          {!isPast && (
            <Link
              to="/contact"
              className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-sky-500 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-sky-600 transition"
            >
              Ask about attending
            </Link>
          )}

          <Link
            to="/events"
            className="mt-3 w-full inline-flex items-center justify-center gap-2 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-300 px-5 py-2.5 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-slate-800 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to events
          </Link>
        </aside>
      </div>
    </article>
  );
}
