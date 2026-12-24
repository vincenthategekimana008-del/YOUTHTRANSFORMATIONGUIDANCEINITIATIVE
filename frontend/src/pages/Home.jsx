import { getApiBase } from '../services/apiConfig.js';
import { resolveAssetUrl } from '../services/branding.js';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { ArrowRight, Compass, Lightbulb, RefreshCw, Award, Users, Heart, Calendar, MapPin, BookOpen, FolderKanban, Newspaper, Clock } from 'lucide-react';

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=800&q=80&auto=format&fit=crop',
];

const STAGE_KEYS = [
  { n: 1, key: 'stage1', icon: Compass },
  { n: 2, key: 'stage2', icon: Lightbulb },
  { n: 3, key: 'stage3', icon: RefreshCw },
  { n: 4, key: 'stage4', icon: Award },
  { n: 5, key: 'stage5', icon: Users },
];

function fmtDate(d) {
  if (!d) return '';
  const dt = new Date(d);
  return Number.isNaN(dt.getTime()) ? '' : dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function Home() {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language || 'en').slice(0, 2);
  const [rightIndex, setRightIndex] = useState(0);
  const [news, setNews] = useState([]);
  const [events, setEvents] = useState([]);
  const [resources, setResources] = useState([]);
  const [projects, setProjects] = useState([]);
  const [coFounders, setCoFounders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setRightIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const base = getApiBase();
    setLoading(true);
    setLoadError('');
    Promise.allSettled([
      fetch(`${base}/news?lang=${lang}`).then((r) => r.json()),
      fetch(`${base}/events?scope=upcoming&limit=3`).then((r) => r.json()),
      fetch(`${base}/resources?limit=3`).then((r) => r.json()),
      fetch(`${base}/projects`).then((r) => r.json()),
      fetch(`${base}/co-founders`).then((r) => r.json()),
    ]).then((results) => {
      if (!active) return;
      const [newsR, eventsR, resourcesR, projectsR, coR] = results;
      const newsItems = newsR.status === 'fulfilled' && Array.isArray(newsR.value) ? newsR.value : [];
      const eventItems = eventsR.status === 'fulfilled' && Array.isArray(eventsR.value?.items) ? eventsR.value.items : [];
      const resourceItems = resourcesR.status === 'fulfilled' && Array.isArray(resourcesR.value?.items) ? resourcesR.value.items : [];
      const projectItems = projectsR.status === 'fulfilled' && Array.isArray(projectsR.value) ? projectsR.value : [];
      const coItems = coR.status === 'fulfilled' && Array.isArray(coR.value) ? coR.value : [];
      setNews(newsItems.slice(0, 3));
      setEvents(eventItems.slice(0, 3));
      setResources(resourceItems.slice(0, 3));
      setProjects(projectItems.slice(0, 3));
      setCoFounders(coItems.slice(0, 3));
      const anyOk = [newsR, eventsR, resourcesR, projectsR, coR].some((r) => r.status === 'fulfilled');
      if (!anyOk) setLoadError('Unable to load latest content right now.');
    }).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [lang]);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-600 via-sky-700 to-sky-900" />

        {HERO_IMAGES.map((img, i) => (
          <div
            key={`bg-${i}`}
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-[1500ms] ease-in-out ${
              i === rightIndex ? 'opacity-60' : 'opacity-0'
            }`}
            style={{ backgroundImage: `url('${img}')` }}
          />
        ))}

        <div className="absolute inset-0 bg-gradient-to-br from-sky-600/75 via-sky-700/75 to-sky-900/85" />

        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28">
          <div className="grid lg:grid-cols-2 gap-10 items-stretch">
            {/* LEFT — text directly on the hero background */}
            <div className="relative p-2 md:p-4 lg:p-6">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-6 text-white drop-shadow-lg">
                {t('hero.headline1')}<br />
                {t('hero.headline2')}<br />
                {t('hero.headline3')}<br />
                {t('hero.headline4')}
              </h1>
              <p className="text-base md:text-lg text-sky-50 mb-8 drop-shadow-md">
                {t('hero.subtitle')}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/programs" className="inline-flex items-center gap-2 bg-white text-sky-600 px-5 py-2.5 rounded-lg font-semibold hover:bg-sky-50 transition shadow-lg">
                  {t('hero.ctaPrimary')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/about" className="inline-flex items-center gap-2 border-2 border-white text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-white hover:text-sky-600 transition shadow-lg">
                  {t('hero.ctaSecondary')}
                </Link>
                <Link to="/contact" className="inline-flex items-center gap-2 bg-emerald-500 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-emerald-600 transition shadow-lg">
                  <Heart className="w-4 h-4" />
                  {t('hero.ctaDonate')}
                </Link>
              </div>
            </div>

            {/* RIGHT — image carousel with tint overlay + donation card */}
            <div className="relative h-[400px] lg:h-auto min-h-[400px] rounded-2xl overflow-hidden shadow-2xl border border-white/20">
              <div className="relative w-full h-full">
                {HERO_IMAGES.map((img, i) => (
                  <img
                    key={`fg-${i}`}
                    src={img}
                    alt="Youth transformation"
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                      i === rightIndex ? 'opacity-100' : 'opacity-0'
                    }`}
                    loading={i === 0 ? 'eager' : 'lazy'}
                  />
                ))}
              </div>

              {/* Tint overlay — darkens image and adds blue wash */}
              <div className="absolute inset-0 bg-gradient-to-br from-sky-900/60 via-slate-900/50 to-slate-900/70" />

              {/* Donation card overlay */}
              <div className="absolute inset-0 flex items-center justify-center p-4 md:p-6 z-20">
                <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl p-6 md:p-8 shadow-2xl max-w-sm w-full border border-white/40">
                  <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center mb-4 mx-auto">
                    <Heart className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white text-center mb-2">
                    {t('donate.heading')}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-6">
                    {t('donate.subtitle')}
                  </p>
                  <Link
                    to="/contact"
                    className="inline-flex items-center justify-center gap-2 w-full bg-emerald-500 text-white px-5 py-3 rounded-lg font-semibold hover:bg-emerald-600 transition"
                  >
                    {t('donate.cta')}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <p className="text-xs text-center text-gray-500 dark:text-gray-500 mt-3">
                    Every contribution fuels a young person's transformation.
                  </p>
                </div>
              </div>

              {/* Indicator dots */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-30">
                {HERO_IMAGES.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setRightIndex(i)}
                    className={`h-2 rounded-full transition-all ${
                      i === rightIndex ? 'bg-white w-8' : 'bg-white/50 w-2'
                    }`}
                    aria-label={`Show image ${i + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {t('intro.heading')}
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
              {t('intro.body')}
            </p>
            <Link to="/about" className="inline-flex items-center gap-2 text-sky-600 font-semibold hover:gap-3 transition-all">
              {t('intro.cta')}
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
          <div className="bg-sky-50 dark:bg-slate-800 p-8 rounded-2xl">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl text-center">
                <div className="text-2xl font-bold text-sky-600">5</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Schools</div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl text-center">
                <div className="text-2xl font-bold text-sky-600">250</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Students</div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl text-center">
                <div className="text-2xl font-bold text-sky-600">12</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Modules</div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl text-center">
                <div className="text-2xl font-bold text-sky-600">6</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Months</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PHILOSOPHY */}
      <section className="bg-gray-50 dark:bg-slate-800/50 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
              {t('philosophy.heading')}
            </h2>
            <blockquote className="text-lg md:text-xl text-gray-700 dark:text-gray-300 max-w-3xl mx-auto italic border-l-4 border-sky-500 pl-6 py-2 text-left">
              "{t('philosophy.quote')}"
            </blockquote>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-sky-50 dark:bg-slate-900 p-6 rounded-xl">
              <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{t('philosophy.p1Title')}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">{t('philosophy.p1Body')}</p>
            </div>
            <div className="bg-emerald-50 dark:bg-slate-900 p-6 rounded-xl">
              <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{t('philosophy.p2Title')}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">{t('philosophy.p2Body')}</p>
            </div>
            <div className="bg-blue-50 dark:bg-slate-900 p-6 rounded-xl">
              <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{t('philosophy.p3Title')}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">{t('philosophy.p3Body')}</p>
            </div>
          </div>
          <div className="text-center mt-10">
            <Link to="/journey" className="inline-flex items-center gap-2 text-sky-600 font-semibold hover:gap-3 transition-all">
              {t('philosophy.cta')}
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* TRANSFORMATION JOURNEY */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            {t('journey.heading')}
          </h2>
          <p className="text-gray-600 dark:text-gray-400">{t('journey.subtitle')}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {STAGE_KEYS.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.n} className="bg-white dark:bg-slate-900 p-6 rounded-xl text-center shadow-sm hover:shadow-md transition border border-gray-100 dark:border-slate-700">
                <div className="w-12 h-12 rounded-full bg-sky-100 dark:bg-sky-900/50 text-sky-600 flex items-center justify-center mx-auto mb-3">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="text-xs font-bold text-sky-600 mb-1">STAGE {s.n}</div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">{t('journey.' + s.key)}</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">{t('journey.' + s.key + 'Desc')}</p>
              </div>
            );
          })}
        </div>
        <div className="text-center mt-10">
          <Link to="/journey" className="inline-flex items-center gap-2 text-sky-600 font-semibold hover:gap-3 transition-all">
            {t('journey.cta')}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* PROGRAMS */}
      <section className="bg-gray-50 dark:bg-slate-800/50 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
              {t('programs.heading')}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">{t('programs.subtitle')}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map((n) => (
              <div key={n} className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-gray-100 dark:border-slate-700">
                <div className="text-xs font-bold text-sky-600 mb-1">MODULE {n}</div>
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                  {['Self-Discovery and Personal Identity','Personal Values, Integrity, and Character','Mindset, Attitudes, and Personal Responsibility','Emotional Intelligence and Self-Management','Behaviour Change, Habits, and Self-Discipline','Responsible Decision-Making and Peer Pressure'][n-1]}
                </h3>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/programs" className="inline-flex items-center gap-2 bg-sky-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-sky-600 transition">
              {t('programs.cta')}
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* PROJECTS */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="flex items-end justify-between gap-4 mb-8 flex-wrap">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">{t('projects.heading')}</h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl">{t('projects.subtitle')}</p>
          </div>
          <Link to="/projects" className="inline-flex items-center gap-2 text-sky-600 font-semibold hover:gap-3 transition-all">
            {t('projects.cta')} <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
        {loading ? (
          <div className="grid md:grid-cols-3 gap-4">{[1,2,3].map((i)=><div key={i} className="h-44 rounded-xl bg-gray-100 dark:bg-slate-800 animate-pulse" />)}</div>
        ) : projects.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-400 py-10 bg-gray-50 dark:bg-slate-800/40 rounded-xl">No published projects yet.</div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {projects.map((p) => (
              <Link key={p.id} to="/projects" className="bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-700 overflow-hidden hover:shadow-md transition block">
                {p.cover_image ? <img src={p.cover_image} alt={p.title_en} className="w-full h-40 object-cover" loading="lazy" /> : <div className="w-full h-40 bg-gradient-to-br from-sky-500 to-sky-700 flex items-center justify-center"><FolderKanban className="w-10 h-10 text-white/60" /></div>}
                <div className="p-5">
                  <div className="text-xs font-bold text-sky-600 mb-2">{p.status || 'PROJECT'}</div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">{p.title_en}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{p.summary_en || 'Project details coming soon.'}</p>
                  {p.location && <div className="mt-3 text-xs text-gray-500 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{p.location}</div>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* PARTNERS */}
      <section className="bg-sky-50 dark:bg-slate-800/50 py-20">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {t('partners.heading')}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-8">{t('partners.subtitle')}</p>
          <Link to="/partners" className="inline-flex items-center gap-2 bg-sky-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-sky-600 transition">
            {t('partners.cta')}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* NEWS */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="flex items-end justify-between gap-4 mb-8 flex-wrap">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">{t('news.heading')}</h2>
            <p className="text-gray-600 dark:text-gray-400">Latest published stories and announcements from YTGI.</p>
          </div>
          <Link to="/news" className="inline-flex items-center gap-2 text-sky-600 font-semibold hover:gap-3 transition-all">
            {t('news.cta')} <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
        {loading ? (
          <div className="grid md:grid-cols-3 gap-4">{[1,2,3].map((i)=><div key={i} className="h-44 rounded-xl bg-gray-100 dark:bg-slate-800 animate-pulse" />)}</div>
        ) : news.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-400 py-10 bg-gray-50 dark:bg-slate-800/40 rounded-xl">{t('news.empty')}</div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {news.map((a) => (
              <Link key={a.id} to={`/news/${a.slug}`} className="bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-700 overflow-hidden hover:shadow-md transition block">
                {a.cover_image ? <img src={a.cover_image} alt={a.title_en} className="w-full h-40 object-cover" loading="lazy" /> : <div className="w-full h-40 bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center"><Newspaper className="w-10 h-10 text-white/60" /></div>}
                <div className="p-5">
                  <div className="flex items-center gap-2 text-xs text-sky-600 font-semibold mb-2"><span>{a.category || 'NEWS'}</span>{a.published_at && <span className="text-gray-400 font-normal">• {fmtDate(a.published_at)}</span>}</div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">{a.title_en}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">{a.excerpt_en || 'Read the full story.'}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* UPCOMING EVENTS */}
      <section className="bg-gray-50 dark:bg-slate-800/50 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between gap-4 mb-8 flex-wrap">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">Upcoming Events</h2>
              <p className="text-gray-600 dark:text-gray-400">Published events from the YTGI calendar.</p>
            </div>
            <Link to="/events" className="inline-flex items-center gap-2 text-sky-600 font-semibold hover:gap-3 transition-all">View all events <ArrowRight className="w-5 h-5" /></Link>
          </div>
          {loading ? (
            <div className="grid md:grid-cols-3 gap-4">{[1,2,3].map((i)=><div key={i} className="h-40 rounded-xl bg-gray-100 dark:bg-slate-800 animate-pulse" />)}</div>
          ) : events.length === 0 ? (
            <div className="text-center text-gray-500 dark:text-gray-400 py-10 bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-700">No upcoming events published yet.</div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {events.map((e) => (
                <Link key={e.id} to={`/events/${e.slug}`} className="bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-700 p-5 hover:shadow-md transition block">
                  <div className="text-xs font-bold text-emerald-600 mb-2">{e.category || 'EVENT'}</div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-3 line-clamp-2">{e.title_en}</h3>
                  <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-sky-500" /><span>{fmtDate(e.starts_at)}{e.starts_at ? ` · ${new Date(e.starts_at).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}` : ''}</span></div>
                    {e.location && <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-sky-500" /><span className="line-clamp-1">{e.location}</span></div>}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FEATURED RESOURCES */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="flex items-end justify-between gap-4 mb-8 flex-wrap">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">Featured Resources</h2>
            <p className="text-gray-600 dark:text-gray-400">Published learning resources and materials.</p>
          </div>
          <Link to="/resources" className="inline-flex items-center gap-2 text-sky-600 font-semibold hover:gap-3 transition-all">View all resources <ArrowRight className="w-5 h-5" /></Link>
        </div>
        {loading ? (
          <div className="grid md:grid-cols-3 gap-4">{[1,2,3].map((i)=><div key={i} className="h-40 rounded-xl bg-gray-100 dark:bg-slate-800 animate-pulse" />)}</div>
        ) : resources.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-400 py-10 bg-gray-50 dark:bg-slate-800/40 rounded-xl">No published resources yet.</div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {resources.map((r) => (
              <Link key={r.id} to={`/resources/${r.slug}`} className="bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-700 overflow-hidden hover:shadow-md transition block">
                {r.cover_image ? <img src={r.cover_image} alt={r.title_en} className="w-full h-40 object-cover" loading="lazy" /> : <div className="w-full h-40 bg-gradient-to-br from-emerald-500 to-sky-600 flex items-center justify-center"><BookOpen className="w-10 h-10 text-white/60" /></div>}
                <div className="p-5">
                  <div className="text-xs font-bold text-emerald-600 mb-2">{(r.category || 'RESOURCE').replace(/_/g,' ')}</div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">{r.title_en}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{r.description_en || 'Open resource details.'}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* CO-FOUNDERS */}
      <section className="bg-gray-50 dark:bg-slate-800/50 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between gap-4 mb-8 flex-wrap">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">Co-Founders</h2>
              <p className="text-gray-600 dark:text-gray-400">The people behind Youth Transformation Global Pathways.</p>
            </div>
            <Link to="/team" className="inline-flex items-center gap-2 text-sky-600 font-semibold hover:gap-3 transition-all">Meet the team <ArrowRight className="w-5 h-5" /></Link>
          </div>
          {loading ? (
            <div className="grid md:grid-cols-3 gap-4">{[1,2,3].map((i)=><div key={i} className="h-48 rounded-xl bg-gray-100 dark:bg-slate-800 animate-pulse" />)}</div>
          ) : coFounders.length === 0 ? (
            <div className="text-center text-gray-500 dark:text-gray-400 py-10 bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-700">No co-founder profiles published yet.</div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {coFounders.map((c) => (
                <Link key={c.id} to={`/team/${c.slug}`} className="bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-700 p-5 hover:shadow-md transition block">
                  <div className="flex items-center gap-4">
                    {resolveAssetUrl(c.profile_photo) ? <img src={resolveAssetUrl(c.profile_photo)} alt={c.full_name} className="w-16 h-16 rounded-full object-cover border border-gray-200 dark:border-slate-700" loading="lazy" /> : <div className="w-16 h-16 rounded-full bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 flex items-center justify-center font-bold text-lg">{(c.full_name||'C').slice(0,1)}</div>}
                    <div className="min-w-0">
                      <h3 className="font-bold text-gray-900 dark:text-white truncate">{c.display_name || c.full_name}</h3>
                      <p className="text-sm text-sky-600 line-clamp-2">{c.professional_title || c.role_in_founding || 'Co-Founder'}</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-4 line-clamp-3">{c.short_bio || c.professional_headline || 'View profile details.'}</p>
                </Link>
              ))}
            </div>
          )}
          {loadError && <p className="mt-4 text-sm text-amber-700 dark:text-amber-400">{loadError}</p>}
        </div>
      </section>

      {/* DONATE */}
      <section className="bg-emerald-500 text-white py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Heart className="w-12 h-12 mx-auto mb-4" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('donate.heading')}</h2>
          <p className="text-lg text-emerald-50 mb-8 max-w-2xl mx-auto">{t('donate.subtitle')}</p>
          <Link to="/contact" className="inline-flex items-center gap-2 bg-white text-emerald-600 px-8 py-3 rounded-lg font-semibold hover:bg-emerald-50 transition">
            {t('donate.cta')}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
          {t('contactCTA.heading')}
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
          {t('contactCTA.text')}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/contact" className="inline-flex items-center gap-2 bg-sky-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-sky-600 transition">
            {t('contactCTA.ctaContact')}
          </Link>
          <Link to="/partners" className="inline-flex items-center gap-2 border-2 border-sky-500 text-sky-600 px-6 py-3 rounded-lg font-semibold hover:bg-sky-500 hover:text-white transition">
            {t('contactCTA.ctaPartner')}
          </Link>
          <Link to="/contact" className="inline-flex items-center gap-2 bg-emerald-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-emerald-600 transition">
            {t('contactCTA.ctaSupport')}
          </Link>
        </div>
      </section>
    </>
  );
}