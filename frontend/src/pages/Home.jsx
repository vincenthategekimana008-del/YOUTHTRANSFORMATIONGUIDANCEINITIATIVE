import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { ArrowRight, Compass, Lightbulb, RefreshCw, Award, Users, Heart } from 'lucide-react';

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

export default function Home() {
  const { t } = useTranslation();
  const [rightIndex, setRightIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setRightIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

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
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            {t('projects.heading')}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">{t('projects.subtitle')}</p>
        </div>
        <div className="text-center">
          <Link to="/projects" className="inline-flex items-center gap-2 text-sky-600 font-semibold hover:gap-3 transition-all">
            {t('projects.cta')}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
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
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            {t('news.heading')}
          </h2>
        </div>
        <div className="text-center text-gray-500 dark:text-gray-400 py-8">
          {t('news.empty')}
        </div>
        <div className="text-center mt-4">
          <Link to="/news" className="inline-flex items-center gap-2 text-sky-600 font-semibold hover:gap-3 transition-all">
            {t('news.cta')}
            <ArrowRight className="w-5 h-5" />
          </Link>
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