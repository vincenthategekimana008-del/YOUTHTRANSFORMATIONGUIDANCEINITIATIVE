import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BookOpen, Compass, Lightbulb, RefreshCw, Award, Users,
  Heart, Shield, MessageCircle, Target, TrendingUp, Globe,
  ChevronDown, ChevronUp, GraduationCap, DollarSign, Handshake,
  CheckCircle2, Sparkles, X
} from 'lucide-react';

const MODULES = [
  {
    n: 1,
    icon: Compass,
    title: 'Self-Discovery and Personal Identity',
    summary: 'Who am I?',
    description:
      'Students explore their identity, strengths, talents, values, and background. They learn to see themselves with clarity rather than through the lens of external pressures.',
    outcomes: [
      'Name personal strengths and talents without comparison',
      'Identify three values that guide personal decisions',
      'Describe how family, culture, and community shape identity',
      'Articulate a personal identity statement',
    ],
    activities: [
      'Strengths mapping exercise',
      'Identity mapping journal',
      'Group storytelling',
      'Personal values ranking',
    ],
    whyItMatters:
      'Students who understand who they are make fewer identity-driven decisions and are less vulnerable to peer pressure.',
    color: 'sky',
  },
  {
    n: 2,
    icon: Shield,
    title: 'Personal Values, Integrity, and Character',
    summary: 'What do I stand for?',
    description:
      'Students identify their core values and learn how integrity shapes decisions, relationships, and reputation. Character is built through consistent small choices.',
    outcomes: [
      'Distinguish between values and habits',
      'Practice integrity in low-stakes situations',
      'Explain how small choices compound into character',
      'Recognize and resist compromising situations',
    ],
    activities: [
      'Values-in-action scenarios',
      'Integrity dilemma discussions',
      'Weekly character self-check',
      'Real-life example analysis',
    ],
    whyItMatters:
      'Integrity is one of the strongest predictors of long-term success and trustworthiness.',
    color: 'emerald',
  },
  {
    n: 3,
    icon: Lightbulb,
    title: 'Mindset, Attitudes, and Personal Responsibility',
    summary: 'How do I think?',
    description:
      'Students examine fixed versus growth mindsets, learn to recognize limiting attitudes, and take ownership of their responses to challenges.',
    outcomes: [
      'Explain fixed vs growth mindset',
      'Identify personal fixed-mindset patterns',
      'Reframe self-talk after setbacks',
      'Take personal responsibility for responses',
    ],
    activities: [
      'Mindset reflection journal',
      'Fixed-mindset habit inventory',
      'Reframing practice scenarios',
      'Personal responsibility declaration',
    ],
    whyItMatters:
      'Mindset determines whether a student gives up after failure or treats it as information for the next attempt.',
    color: 'amber',
  },
  {
    n: 4,
    icon: Heart,
    title: 'Emotional Intelligence and Self-Management',
    summary: 'How do I manage my emotions?',
    description:
      'Students learn to identify, understand, and regulate emotions — a skill that impacts every relationship and decision they make.',
    outcomes: [
      'Name complex emotions accurately',
      'Recognize emotional triggers',
      'Apply 3+ regulation strategies under stress',
      'Respond instead of react to strong emotions',
    ],
    activities: [
      'Emotion vocabulary building',
      'Trigger mapping exercise',
      'Breathing and grounding practices',
      'Role-play emotional scenarios',
    ],
    whyItMatters:
      'Emotional regulation is the foundation of healthy relationships, academic focus, and conflict resolution.',
    color: 'rose',
  },
  {
    n: 5,
    icon: RefreshCw,
    title: 'Behaviour Change, Habits, and Self-Discipline',
    summary: 'What do I change?',
    description:
      'Students learn the mechanics of habit formation, identify behaviours to change, and build new routines grounded in self-discipline.',
    outcomes: [
      'Identify 1-2 habits to change',
      'Design a habit replacement plan',
      'Track habits for two weeks',
      'Learn from slip-ups',
    ],
    activities: [
      'Habit loop analysis',
      'Two-week habit challenge',
      'Morning/evening routine design',
      'Accountability partner pairing',
    ],
    whyItMatters:
      'Small daily habits compound into the behaviours that determine long-term success.',
    color: 'violet',
  },
  {
    n: 6,
    icon: Users,
    title: 'Responsible Decision-Making and Peer Pressure',
    summary: 'How do I choose well?',
    description:
      'Students practice structured decision-making and learn to recognize, resist, and redirect peer pressure without losing relationships.',
    outcomes: [
      'Apply decision-making framework',
      'Recognize signs of peer pressure',
      'Practice refusal skills',
      'Maintain friendships while holding boundaries',
    ],
    activities: [
      'Decision tree analysis',
      'Pressure scenario role-plays',
      'Refusal skills practice',
      'Saying-no-with-grace exercises',
    ],
    whyItMatters:
      'Adolescents face constant decisions under pressure. Structured decision-making gives them a repeatable tool.',
    color: 'cyan',
  },
  {
    n: 7,
    icon: Target,
    title: 'Resilience, Problem-Solving, and Conflict Resolution',
    summary: 'How do I bounce back?',
    description:
      'Students build the capacity to face setbacks, solve problems systematically, and resolve conflicts peacefully and constructively.',
    outcomes: [
      'Name personal resilience sources',
      'Break problems into manageable steps',
      'Resolve conflicts without escalation',
      'Ask for help when needed',
    ],
    activities: [
      'Problem decomposition exercises',
      'Real-setback analysis',
      'Conflict resolution role-play',
      'When-to-ask-for-help decision tree',
    ],
    whyItMatters:
      'Students who can solve problems and recover from setbacks stay in school longer.',
    color: 'orange',
  },
  {
    n: 8,
    icon: MessageCircle,
    title: 'Communication and Healthy Relationships',
    summary: 'How do I relate to others?',
    description:
      'Students develop listening, speaking, and empathy skills. They learn to recognize healthy relationships and set boundaries.',
    outcomes: [
      'Practice active listening',
      'Express needs respectfully',
      'Identify healthy vs unhealthy relationships',
      'Set and communicate boundaries',
    ],
    activities: [
      'Active listening pairs',
      'I-statement practice',
      'Healthy relationships checklist',
      'Boundary setting scripts',
    ],
    whyItMatters:
      'Healthy relationships are one of the strongest protective factors against negative outcomes.',
    color: 'teal',
  },
  {
    n: 9,
    icon: TrendingUp,
    title: 'Personal Vision, Goal Setting, and Future Planning',
    summary: 'Where am I going?',
    description:
      'Students craft a personal vision, set short- and long-term goals, and build a realistic plan for their future.',
    outcomes: [
      'Write a 5-year personal vision',
      'Set 3 short-term and 1 long-term goal',
      'Create milestone plans',
      'Identify obstacles and mitigations',
    ],
    activities: [
      'Vision letter to future self',
      'SMART goal setting',
      'Milestone mapping',
      'Obstacle-prevention planning',
    ],
    whyItMatters:
      'Students with clear goals are more likely to stay engaged in school.',
    color: 'indigo',
  },
  {
    n: 10,
    icon: Award,
    title: 'Leadership, Initiative, and Self-Reliance',
    summary: 'How do I lead?',
    description:
      'Students practice leading themselves first, then others. They learn initiative, self-reliance, and the responsibility that comes with influence.',
    outcomes: [
      'Lead a small group activity',
      'Take initiative without being asked',
      'Know when to lead and when to follow',
      'Accept responsibility for outcomes',
    ],
    activities: [
      'Group activity leadership rotations',
      'Initiative challenge',
      'Leadership reflection journals',
      'Peer feedback practice',
    ],
    whyItMatters:
      'Leadership and self-reliance convert individual transformation into community contribution.',
    color: 'blue',
  },
  {
    n: 11,
    icon: DollarSign,
    title: 'Financial Literacy, Entrepreneurship, and Career Awareness',
    summary: 'How do I build a livelihood?',
    description:
      'Students learn basic personal finance, explore entrepreneurship, and discover career pathways aligned with their strengths.',
    outcomes: [
      'Create a personal monthly budget',
      'Understand saving and interest basics',
      'Match strengths to 3 potential careers',
      'Evaluate small business risks and benefits',
    ],
    activities: [
      'Budget workshop',
      'Savings goal planning',
      'Career exploration research',
      'Small-business idea workshop',
    ],
    whyItMatters:
      'Financial literacy turns personal development into durable economic independence.',
    color: 'emerald',
  },
  {
    n: 12,
    icon: Globe,
    title: 'Social Responsibility, Positive Influence, and Community Contribution',
    summary: 'How do I give back?',
    description:
      'Students understand their role in their community and learn to become positive influences — mentors, volunteers, and contributors.',
    outcomes: [
      'Identify community needs to address',
      'Lead or contribute to a service project',
      'Mentor a younger student',
      'Reflect on growth serving others',
    ],
    activities: [
      'Community needs assessment',
      'Community service project',
      'Peer mentoring pairing',
      'Public reflection and presentation',
    ],
    whyItMatters:
      'The final stage of transformation is meaningful contribution to others.',
    color: 'sky',
  },
];

const COLOR_MAP = {
  sky: { bg: 'bg-sky-50 dark:bg-sky-900/30', text: 'text-sky-600', border: 'border-sky-200 dark:border-sky-800', gradient: 'from-sky-500 to-sky-700' },
  emerald: { bg: 'bg-emerald-50 dark:bg-emerald-900/30', text: 'text-emerald-600', border: 'border-emerald-200 dark:border-emerald-800', gradient: 'from-emerald-500 to-emerald-700' },
  amber: { bg: 'bg-amber-50 dark:bg-amber-900/30', text: 'text-amber-600', border: 'border-amber-200 dark:border-amber-800', gradient: 'from-amber-500 to-amber-700' },
  rose: { bg: 'bg-rose-50 dark:bg-rose-900/30', text: 'text-rose-600', border: 'border-rose-200 dark:border-rose-800', gradient: 'from-rose-500 to-rose-700' },
  violet: { bg: 'bg-violet-50 dark:bg-violet-900/30', text: 'text-violet-600', border: 'border-violet-200 dark:border-violet-800', gradient: 'from-violet-500 to-violet-700' },
  cyan: { bg: 'bg-cyan-50 dark:bg-cyan-900/30', text: 'text-cyan-600', border: 'border-cyan-200 dark:border-cyan-800', gradient: 'from-cyan-500 to-cyan-700' },
  orange: { bg: 'bg-orange-50 dark:bg-orange-900/30', text: 'text-orange-600', border: 'border-orange-200 dark:border-orange-800', gradient: 'from-orange-500 to-orange-700' },
  teal: { bg: 'bg-teal-50 dark:bg-teal-900/30', text: 'text-teal-600', border: 'border-teal-200 dark:border-teal-800', gradient: 'from-teal-500 to-teal-700' },
  indigo: { bg: 'bg-indigo-50 dark:bg-indigo-900/30', text: 'text-indigo-600', border: 'border-indigo-200 dark:border-indigo-800', gradient: 'from-indigo-500 to-indigo-700' },
  blue: { bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-600', border: 'border-blue-200 dark:border-blue-800', gradient: 'from-blue-500 to-blue-700' },
};

export default function Programs() {
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');

  const filtered = MODULES.filter(
    (m) =>
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.summary.toLowerCase().includes(search.toLowerCase())
  );

  const closeModal = () => setSelected(null);

  return (
    <>
      {/* HERO */}
      <section className="relative bg-gradient-to-br from-sky-600 via-sky-700 to-sky-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_70%_30%,_white,_transparent_60%)]" />
        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="text-xs font-bold text-sky-200 tracking-widest mb-3 uppercase">
              Our Programs
            </div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
              Programs That Build<br className="hidden md:inline" /> Stronger Futures
            </h1>
            <p className="text-lg text-sky-50 mb-4">
              Twelve structured learning modules guide each student's transformation
              from self-discovery to community contribution.
            </p>
            <p className="text-lg text-sky-50 mb-8">
              Every module is 90 minutes, delivered over 6 months, by trained mentors
              in a small group setting.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#modules" className="inline-flex items-center gap-2 bg-white text-sky-700 px-6 py-3 rounded-lg font-semibold hover:bg-sky-50 transition">
                Explore Modules
                <ArrowRight className="w-5 h-5" />
              </a>
              <Link to="/contact" className="inline-flex items-center gap-2 border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-sky-700 transition">
                Bring YTGP to Your School
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="max-w-7xl mx-auto px-4 -mt-12 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Modules', value: '12', icon: BookOpen },
            { label: 'Minutes per session', value: '90', icon: Compass },
            { label: 'Months', value: '6', icon: TrendingUp },
            { label: 'Students per group', value: '25', icon: Users },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-gray-100 dark:border-slate-700 shadow-sm text-center">
                <Icon className="w-5 h-5 text-sky-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <div className="text-xs font-bold text-sky-600 tracking-widest mb-2 uppercase">
            How the program works
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            A structured journey — not a one-time event
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: GraduationCap, title: 'Trained mentors', body: 'Each school has one dedicated mentor, trained in YTGP methodology, safeguarding, and youth guidance.' },
            { icon: Users, title: 'Small groups', body: 'Students are divided into groups of 25, allowing real conversation, trust, and personal follow-up.' },
            { icon: BookOpen, title: '12 modules over 6 months', body: 'One 90-minute session per week, each building on the last, culminating in community contribution.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700">
                <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-900/30 text-sky-600 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{item.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* MODULES — FLEXBOX CARD GRID */}
      <section id="modules" className="bg-gray-50 dark:bg-slate-800/50 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10">
            <div className="text-xs font-bold text-sky-600 tracking-widest mb-2 uppercase">
              The 12 Modules
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
              Every module builds a specific capability
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-6">
              Click any card to see the full module detail.
            </p>
            <div className="max-w-md mx-auto">
              <input
                type="search"
                placeholder="Search modules..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((module) => {
              const Icon = module.icon;
              const colors = COLOR_MAP[module.color] || COLOR_MAP.sky;
              return (
                <button
                  key={module.n}
                  onClick={() => setSelected(module)}
                  className="group text-left bg-white dark:bg-slate-900 rounded-2xl border-2 border-gray-100 dark:border-slate-700 hover:border-transparent hover:shadow-xl transition-all duration-200 overflow-hidden flex flex-col"
                >
                  {/* Colored top strip */}
                  <div className={`h-1.5 bg-gradient-to-r ${colors.gradient}`} />

                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-12 h-12 rounded-xl ${colors.bg} ${colors.text} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className={`text-xs font-bold ${colors.text} bg-white dark:bg-slate-800 px-2 py-1 rounded-md`}>
                        {String(module.n).padStart(2, '0')}
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-gray-900 dark:text-white mb-2 line-clamp-3 group-hover:text-sky-600 transition-colors">
                      {module.title}
                    </h3>

                    <p className={`text-sm ${colors.text} font-medium mb-4`}>
                      {module.summary}
                    </p>

                    <div className="mt-auto pt-4 border-t border-gray-100 dark:border-slate-700 flex items-center justify-between">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {module.outcomes.length} outcomes · {module.activities.length} activities
                      </span>
                      <span className="text-xs font-semibold text-sky-600 group-hover:gap-2 inline-flex items-center gap-1 transition-all">
                        View
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16 text-gray-500 dark:text-gray-400">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p>No modules match "{search}". Try a different search.</p>
            </div>
          )}
        </div>
      </section>

      {/* MODULE DETAIL MODAL */}
      {selected && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white dark:bg-slate-900 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header with gradient */}
            <div className={`bg-gradient-to-br ${COLOR_MAP[selected.color].gradient} text-white p-6 md:p-8 relative`}>
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 p-2 rounded-lg bg-white/20 hover:bg-white/30 transition"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-start gap-4 mb-3">
                <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  {(() => { const Icon = selected.icon; return <Icon className="w-7 h-7" />; })()}
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest opacity-90 mb-1">
                    Module {selected.n}
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold leading-tight">
                    {selected.title}
                  </h2>
                  <p className="text-white/90 mt-1">{selected.summary}</p>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 md:p-8">
              <p className="text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
                {selected.description}
              </p>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                {/* Outcomes */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-8 h-8 rounded-lg ${COLOR_MAP[selected.color].bg} ${COLOR_MAP[selected.color].text} flex items-center justify-center`}>
                      <Target className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white uppercase tracking-wide">
                      Learning Outcomes
                    </h3>
                  </div>
                  <ul className="space-y-2">
                    {selected.outcomes.map((o, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <CheckCircle2 className={`w-4 h-4 mt-0.5 shrink-0 ${COLOR_MAP[selected.color].text}`} />
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Activities */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-8 h-8 rounded-lg ${COLOR_MAP[selected.color].bg} ${COLOR_MAP[selected.color].text} flex items-center justify-center`}>
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white uppercase tracking-wide">
                      Key Activities
                    </h3>
                  </div>
                  <ul className="space-y-2">
                    {selected.activities.map((a, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <span className={`w-1.5 h-1.5 rounded-full mt-2 shrink-0 ${COLOR_MAP[selected.color].text.replace('text-', 'bg-')}`} />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Why it matters */}
              <div className={`p-4 rounded-xl ${COLOR_MAP[selected.color].bg} border ${COLOR_MAP[selected.color].border}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-lg bg-white dark:bg-slate-900 ${COLOR_MAP[selected.color].text} flex items-center justify-center shrink-0`}>
                    <Lightbulb className="w-4 h-4" />
                  </div>
                  <div>
                    <div className={`text-xs font-bold ${COLOR_MAP[selected.color].text} uppercase tracking-wide mb-1`}>
                      Why this module matters
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                      {selected.whyItMatters}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* THE JOURNEY */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <div className="text-xs font-bold text-sky-600 tracking-widest mb-2 uppercase">
            The full journey
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            How the 12 modules fit the 5 stages
          </h2>
        </div>
        <div className="grid md:grid-cols-5 gap-4">
          {[
            { stage: 1, name: 'Discover', modules: '1, 2', icon: Compass },
            { stage: 2, name: 'Understand', modules: '3, 4', icon: Lightbulb },
            { stage: 3, name: 'Transform', modules: '5, 6, 7', icon: RefreshCw },
            { stage: 4, name: 'Empower', modules: '8, 9, 10, 11', icon: Award },
            { stage: 5, name: 'Contribute', modules: '12', icon: Users },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.stage} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-gray-100 dark:border-slate-700 text-center">
                <div className="w-10 h-10 rounded-full bg-sky-500 text-white flex items-center justify-center mx-auto mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold text-sky-600 mb-1">STAGE {s.stage}</div>
                <div className="font-bold text-gray-900 dark:text-white mb-2">{s.name}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Modules {s.modules}</div>
              </div>
            );
          })}
        </div>
        <div className="text-center mt-10">
          <Link to="/journey" className="inline-flex items-center gap-2 bg-sky-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-sky-600 transition">
            Explore the Full Journey
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-emerald-500 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Handshake className="w-12 h-12 mx-auto mb-4" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Bring YTGP to your school</h2>
          <p className="text-lg text-emerald-50 mb-8 max-w-2xl mx-auto">
            If you lead a school or youth organization, we'd love to explore whether YTGP
            can serve your students.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/become-a-partner" className="inline-flex items-center gap-2 bg-white text-emerald-600 px-6 py-3 rounded-lg font-semibold hover:bg-emerald-50 transition">
              Become a Partner
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-2 border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-emerald-600 transition">
              Contact YTGP
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}