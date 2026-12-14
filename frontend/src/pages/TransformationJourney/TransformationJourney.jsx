import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Compass, Lightbulb, RefreshCw, Rocket, HeartHandshake,
  Brain, Target, Users, GraduationCap, ShieldCheck,
  TrendingUp, BookOpen, Mountain, Sparkles, ArrowRight, Check,
  ChevronRight, Quote, Leaf,
} from 'lucide-react';

const STAGE_META = [
  {
    n: 1,
    icon: Compass,
    accent: 'from-sky-500 to-blue-600',
    ring: 'ring-sky-400',
    chip: 'bg-sky-50 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  },
  {
    n: 2,
    icon: Lightbulb,
    accent: 'from-indigo-500 to-violet-600',
    ring: 'ring-indigo-400',
    chip: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
  },
  {
    n: 3,
    icon: RefreshCw,
    accent: 'from-emerald-500 to-teal-600',
    ring: 'ring-emerald-400',
    chip: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  },
  {
    n: 4,
    icon: Rocket,
    accent: 'from-amber-500 to-orange-600',
    ring: 'ring-amber-400',
    chip: 'bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  },
  {
    n: 5,
    icon: HeartHandshake,
    accent: 'from-rose-500 to-pink-600',
    ring: 'ring-rose-400',
    chip: 'bg-rose-50 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
  },
];

const OUTCOMES = [
  { icon: Brain, titleKey: 'selfAwareness', descKey: 'selfAwarenessDesc' },
  { icon: Sparkles, titleKey: 'positiveMindset', descKey: 'positiveMindsetDesc' },
  { icon: ShieldCheck, titleKey: 'responsible', descKey: 'responsibleDesc' },
  { icon: HeartHandshake, titleKey: 'emotional', descKey: 'emotionalDesc' },
  { icon: Target, titleKey: 'discipline', descKey: 'disciplineDesc' },
  { icon: Lightbulb, titleKey: 'decisions', descKey: 'decisionsDesc' },
  { icon: Users, titleKey: 'leadership', descKey: 'leadershipDesc' },
  { icon: TrendingUp, titleKey: 'confidence', descKey: 'confidenceDesc' },
  { icon: GraduationCap, titleKey: 'selfReliance', descKey: 'selfRelianceDesc' },
  { icon: Mountain, titleKey: 'community', descKey: 'communityDesc' },
];

export default function TransformationJourney() {
  const { t } = useTranslation();
  const [active, setActive] = useState(0);

  const stage = STAGE_META[active];
  const StageIcon = stage.icon;
  const n = stage.n;
  const topics = t(`journeyPage.stage${n}.topics`, { returnObjects: true });
  const topicList = Array.isArray(topics) ? topics : [];

  const scrollToStages = () => {
    document.getElementById('five-stages')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-sky-800 text-white">
        <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="relative max-w-6xl mx-auto px-4 py-20 md:py-28">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 ring-1 ring-white/20 px-3 py-1 text-xs font-semibold tracking-wide uppercase mb-6">
            <Sparkles className="w-4 h-4" /> {t('journeyPage.hero.badge')}
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] max-w-3xl">
            {t('journeyPage.hero.title')}
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-blue-100">
            {t('journeyPage.hero.subtitle')}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <button
              onClick={scrollToStages}
              className="inline-flex items-center gap-2 rounded-xl bg-white text-blue-900 px-6 py-3 text-sm font-bold hover:bg-blue-50 transition shadow-lg shadow-blue-950/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {t('journeyPage.hero.ctaPrimary')} <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 ring-1 ring-white/25 px-6 py-3 text-sm font-bold hover:bg-white/20 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {t('journeyPage.hero.ctaSecondary')}
            </Link>
          </div>
        </div>
      </section>

      {/* ── FIVE STAGES ──────────────────────────────────────── */}
      <section id="five-stages" className="max-w-6xl mx-auto px-4 py-16 md:py-24 scroll-mt-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold tracking-widest uppercase text-sky-600 dark:text-sky-400 mb-3">
            {t('journeyPage.stages.eyebrow')}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">{t('journeyPage.stages.heading')}</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-400">{t('journeyPage.stages.subtitle')}</p>
        </div>

        {/* Connected stage selector */}
        <div className="relative mb-8">
          <div className="hidden md:block absolute left-0 right-0 top-7 h-0.5 bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
          <ol className="relative grid grid-cols-5 gap-2">
            {STAGE_META.map((meta, index) => {
              const Icon = meta.icon;
              const isActive = index === active;
              return (
                <li key={meta.n} className="flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => setActive(index)}
                    aria-pressed={isActive}
                    aria-label={t(`journeyPage.stage${meta.n}.title`)}
                    className={`relative z-10 w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center transition ring-4 ${
                      isActive
                        ? `bg-gradient-to-br ${meta.accent} text-white ${meta.ring} ring-opacity-40 scale-110 shadow-lg`
                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 ring-slate-100 dark:ring-slate-800 hover:ring-slate-200'
                    }`}
                  >
                    <Icon className="w-5 h-5 md:w-6 md:h-6" />
                  </button>
                  <span
                    className={`mt-2 text-[11px] md:text-xs font-semibold text-center leading-tight ${
                      isActive ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {t(`journeyPage.stage${meta.n}.title`)}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Selected stage detail */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 overflow-hidden">
          <div className="grid lg:grid-cols-5">
            <div className={`lg:col-span-2 bg-gradient-to-br ${stage.accent} text-white p-8 md:p-10 flex flex-col`}>
              <div className="flex items-center gap-3 mb-6">
                <span className="w-12 h-12 rounded-2xl bg-white/15 ring-1 ring-white/30 flex items-center justify-center">
                  <StageIcon className="w-6 h-6" />
                </span>
                <span className="text-xs font-bold tracking-widest uppercase opacity-90">
                  {t('journeyPage.stages.stageLabel')} {n}
                </span>
              </div>
              <h3 className="text-3xl font-bold">{t(`journeyPage.stage${n}.title`)}</h3>
              <p className="mt-3 text-white/90 font-medium">{t(`journeyPage.stage${n}.subtitle`)}</p>
              <p className="mt-5 text-sm text-white/85 leading-relaxed">{t(`journeyPage.stage${n}.body`)}</p>

              <div className="mt-auto pt-8">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-white/70 mb-2">
                  <span>{t('journeyPage.stages.progress')}</span>
                  <span>{n} / 5</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/20 overflow-hidden">
                  <div className="h-full rounded-full bg-white transition-all duration-500" style={{ width: `${(n / 5) * 100}%` }} />
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 p-8 md:p-10">
              <h4 className="text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-4">
                {t('journeyPage.stages.focus')}
              </h4>
              <ul className="grid sm:grid-cols-2 gap-3">
                {topicList.map((topic) => (
                  <li key={topic} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <span className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${stage.chip}`}>
                      <Check className="w-3 h-3" />
                    </span>
                    {topic}
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setActive((a) => (a - 1 + STAGE_META.length) % STAGE_META.length)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white"
                >
                  <ChevronRight className="w-4 h-4 rotate-180" /> {t('journeyPage.stages.previous')}
                </button>
                <button
                  type="button"
                  onClick={() => setActive((a) => (a + 1) % STAGE_META.length)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-sky-600 hover:text-sky-700"
                >
                  {t('journeyPage.stages.next')} <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────── */}
      <section className="bg-slate-50 dark:bg-slate-900/60 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">{t('journeyPage.how.heading')}</h2>
            <p className="mt-4 text-slate-600 dark:text-slate-400">{t('journeyPage.how.subtitle')}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-5">
            {STAGE_META.map((meta) => {
              const Icon = meta.icon;
              return (
                <div key={meta.n} className="relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${meta.accent} text-white flex items-center justify-center mb-4`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    {t('journeyPage.stages.stageLabel')} {meta.n}
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{t(`journeyPage.stage${meta.n}.title`)}</h3>
                  <p className="text-xs text-slate-500 mt-1">{t(`journeyPage.stage${meta.n}.subtitle`)}</p>
                  {meta.n < 5 && (
                    <ChevronRight className="hidden md:block absolute -right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-300 dark:text-slate-700" />
                  )}
                </div>
              );
            })}
          </div>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-8 max-w-3xl mx-auto">
            {t('journeyPage.how.note')}
          </p>
        </div>
      </section>

      {/* ── OUTCOMES ─────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 py-16 md:py-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">{t('journeyPage.outcomes.heading')}</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-400">{t('journeyPage.outcomes.subtitle')}</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {OUTCOMES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.titleKey}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-sky-300 dark:hover:border-sky-700 hover:shadow-sm transition"
              >
                <Icon className="w-6 h-6 text-sky-600 dark:text-sky-400 mb-3" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t(`journeyPage.outcomes.items.${item.titleKey}`)}
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {t(`journeyPage.outcomes.items.${item.descKey}`)}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── BAMBOO LESSON ────────────────────────────────────── */}
      <section className="bg-emerald-950 text-emerald-50">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-400/10 ring-1 ring-emerald-400/30 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-300 mb-5">
              <Leaf className="w-4 h-4" /> {t('journeyPage.bamboo.eyebrow')}
            </div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">{t('journeyPage.bamboo.heading')}</h2>
            <p className="mt-5 text-emerald-100/80 leading-relaxed">{t('journeyPage.bamboo.body')}</p>

            <ul className="mt-8 space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-0.5 w-6 h-6 rounded-full bg-emerald-400/15 text-emerald-300 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-sm text-emerald-50/90">{t(`journeyPage.bamboo.point${i}`)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative flex justify-center">
            <div className="relative w-full max-w-sm aspect-square rounded-3xl bg-gradient-to-b from-emerald-900 to-emerald-950 ring-1 ring-emerald-800/60 overflow-hidden">
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-emerald-950 to-transparent" />
              <svg viewBox="0 0 320 320" className="absolute inset-0 w-full h-full" role="img" aria-label={t('journeyPage.bamboo.artLabel')}>
                <defs>
                  <linearGradient id="stalk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6ee7b7" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                  <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#047857" />
                  </linearGradient>
                </defs>
                {[110, 160, 215].map((x, idx) => (
                  <g key={x}>
                    <rect x={x} y={90 + idx * 12} width="22" height="230" rx="11" fill="url(#stalk)" opacity={0.9 - idx * 0.12} />
                    {[140, 185, 230].map((y) => (
                      <line key={`${x}-${y}`} x1={x} y1={y + idx * 12} x2={x + 22} y2={y + idx * 12} stroke="#064e3b" strokeWidth="2" opacity="0.5" />
                    ))}
                    <ellipse cx={x + 11} cy={95 + idx * 12} rx="11" ry="15" fill="url(#leaf)" opacity="0.9" />
                  </g>
                ))}
                {[
                  [150, 120, -35], [190, 150, 25], [120, 175, -20], [215, 200, 35], [145, 220, -30],
                ].map(([x, y, r], i) => (
                  <ellipse key={i} cx={x} cy={y} rx="30" ry="11" fill="url(#leaf)" transform={`rotate(${r} ${x} ${y})`} opacity="0.75" />
                ))}
                <ellipse cx="160" cy="288" rx="110" ry="16" fill="#022c22" opacity="0.6" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* ── PHILOSOPHY ───────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 py-16 md:py-24">
        <div className="grid lg:grid-cols-3 gap-10 items-start">
          <div className="lg:col-span-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400 mb-3">
              <Quote className="w-4 h-4" /> {t('journeyPage.philosophy.eyebrow')}
            </div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">{t('journeyPage.philosophy.heading')}</h2>
          </div>
          <div className="lg:col-span-2">
            <blockquote className="text-xl md:text-2xl font-medium leading-relaxed text-slate-800 dark:text-slate-100 border-l-4 border-sky-500 pl-6">
              {t('journeyPage.philosophy.quote')}
            </blockquote>
            <p className="mt-6 text-slate-600 dark:text-slate-400 leading-relaxed">
              {t('journeyPage.philosophy.body')}
            </p>
            <div className="grid sm:grid-cols-2 gap-4 mt-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white mb-1">
                    <BookOpen className="w-4 h-4 text-sky-600" />
                    {t(`journeyPage.philosophy.point${i}Title`)}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{t(`journeyPage.philosophy.point${i}Body`)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ────────────────────────────────────────── */}
      <section className="px-4 pb-20">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-br from-blue-900 via-blue-800 to-sky-700 text-white p-10 md:p-14 text-center relative overflow-hidden">
          <div className="pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full bg-sky-300/20 blur-3xl" />
          <h2 className="relative text-3xl md:text-4xl font-bold tracking-tight">{t('journeyPage.cta.heading')}</h2>
          <p className="relative mt-4 text-blue-100 max-w-2xl mx-auto">{t('journeyPage.cta.body')}</p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/programs"
              className="inline-flex items-center gap-2 rounded-xl bg-white text-blue-900 px-6 py-3 text-sm font-bold hover:bg-blue-50 transition"
            >
              {t('journeyPage.cta.programs')} <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 ring-1 ring-white/25 px-6 py-3 text-sm font-bold hover:bg-white/20 transition"
            >
              {t('journeyPage.cta.contact')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
