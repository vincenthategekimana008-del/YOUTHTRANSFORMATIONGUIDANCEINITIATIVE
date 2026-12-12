import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Compass, Lightbulb, RefreshCw, Award, Users, Heart } from 'lucide-react';

const STAGE_KEYS = [
  { n: 1, key: 'stage1', icon: Compass },
  { n: 2, key: 'stage2', icon: Lightbulb },
  { n: 3, key: 'stage3', icon: RefreshCw },
  { n: 4, key: 'stage4', icon: Award },
  { n: 5, key: 'stage5', icon: Users },
];

const MODULE_KEYS = [
  'module1', 'module2', 'module3', 'module4', 'module5', 'module6',
  'module7', 'module8', 'module9', 'module10', 'module11', 'module12'
];

export default function Home() {
  const { t } = useTranslation();

  return (
    <>
      {/* HERO */}
      <section className="relative bg-gradient-to-br from-sky-500 via-sky-600 to-sky-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,_white,_transparent_60%)]" />
        <div className="relative max-w-7xl mx-auto px-4 py-24 md:py-32">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
              {t('hero.headline1')}<br />
              {t('hero.headline2')}<br />
              {t('hero.headline3')}<br />
              {t('hero.headline4')}
            </h1>
            <p className="text-lg md:text-xl text-sky-50 mb-8 max-w-2xl">
              {t('hero.subtitle')}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/programs" className="inline-flex items-center gap-2 bg-white text-sky-600 px-6 py-3 rounded-lg font-semibold hover:bg-sky-50 transition">
                {t('hero.ctaPrimary')}
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/about" className="inline-flex items-center gap-2 border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-sky-600 transition">
                {t('hero.ctaSecondary')}
              </Link>
              <Link to="/contact" className="inline-flex items-center gap-2 bg-emerald-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-emerald-600 transition">
                <Heart className="w-5 h-5" />
                {t('hero.ctaDonate')}
              </Link>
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