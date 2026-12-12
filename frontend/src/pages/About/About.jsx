import { Link } from 'react-router-dom';
import { ArrowRight, Target, Eye, Heart, Compass, Users, Shield, BookOpen, Award } from 'lucide-react';

const VALUES = [
  { icon: Shield, title: 'Responsibility', body: 'We help students take ownership of their choices, actions, and future.' },
  { icon: Heart, title: 'Dignity', body: 'Every young person is treated with respect, without judgment or public ranking.' },
  { icon: BookOpen, title: 'Integrity', body: 'We work honestly, transparently, and accountably with students, schools, and partners.' },
  { icon: Users, title: 'Community', body: 'We believe personal growth is strengthened by relationships and mutual support.' },
  { icon: Compass, title: 'Guidance', body: 'We walk alongside students rather than simply telling them what to do.' },
  { icon: Award, title: 'Commitment', body: 'We accompany students through a full journey, not a single event.' },
];

const APPROACH = [
  {
    n: '01',
    title: 'Identity Before Behaviour',
    body: 'We help students understand who they are before asking them to change what they do.'
  },
  {
    n: '02',
    title: 'Structured, Not Motivational',
    body: 'YTGP is a complete personal transformation journey built on modules, sessions, mentorship, and reflection.'
  },
  {
    n: '03',
    title: 'Guidance, Not Prescription',
    body: 'Mentors guide students through self-discovery and decision-making rather than dictating outcomes.'
  },
  {
    n: '04',
    title: 'Privacy and Safeguarding',
    body: 'Student information is confidential. Safeguarding is a non-negotiable part of every interaction.'
  },
];

const STAGES = [
  { n: 1, name: 'Discover', desc: 'Self-discovery — Who am I?' },
  { n: 2, name: 'Understand', desc: 'Self-understanding — What shapes me?' },
  { n: 3, name: 'Transform', desc: 'Behaviour change — What do I change?' },
  { n: 4, name: 'Empower', desc: 'Personal empowerment — What can I do?' },
  { n: 5, name: 'Contribute', desc: 'Positive contribution — How do I give back?' },
];

export default function About() {
  return (
    <>
      {/* HERO */}
      <section className="bg-gradient-to-br from-sky-600 to-sky-800 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="text-xs font-bold text-sky-200 tracking-widest mb-3 uppercase">
              Get to know YTGP
            </div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
              About Youth Transformation<br className="hidden md:inline" /> and Guidance Program
            </h1>
            <p className="text-lg text-sky-50 mb-6">
              Every young person has potential. However, discovering that potential,
              understanding personal challenges, developing responsible behaviour, and
              building a meaningful future requires more than inspiration. It requires
              guidance, understanding, commitment, and a structured process of personal growth.
            </p>
            <p className="text-lg text-sky-50 mb-8">
              The Youth Transformation and Guidance Program (YTGP) exists to support that
              process, helping young people discover who they are, understand what shapes
              their decisions, transform their behaviour, develop their capabilities, and
              contribute positively to society.
            </p>
            <p className="text-sm italic text-sky-200 mb-8 border-l-2 border-sky-300 pl-4">
              Transform the Mindset. Empower the Person. Change the Behaviour. Build the Future.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#approach" className="inline-flex items-center gap-2 bg-white text-sky-700 px-6 py-3 rounded-lg font-semibold hover:bg-sky-50 transition">
                Discover Our Approach
                <ArrowRight className="w-5 h-5" />
              </a>
              <Link to="/journey" className="inline-flex items-center gap-2 border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-sky-700 transition">
                Explore Our Transformation Journey
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* WHO WE ARE */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <div className="text-xs font-bold text-sky-600 tracking-widest mb-2 uppercase">
              Who We Are
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              A structured journey towards personal growth, responsible behaviour, and a better future.
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              The Youth Transformation and Guidance Program (YTGP) is a youth-development
              initiative focused on supporting secondary-school students through a structured
              personal transformation and development journey.
            </p>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              YTGP recognizes that adolescence is an important stage in which young people
              develop their identity, attitudes, values, relationships, decisions, and
              understanding of the future. The experiences and choices made during this
              period can influence the direction of their lives.
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              Rather than treating young people as problems to be fixed, YTGP treats them
              as persons to be accompanied — with dignity, structure, and guidance.
            </p>
          </div>
          <div className="bg-sky-50 dark:bg-slate-800 p-8 rounded-2xl border border-sky-100 dark:border-slate-700">
            <h3 className="font-bold text-xl text-gray-900 dark:text-white mb-4">
              What guides everything we do
            </h3>
            <p className="text-gray-700 dark:text-gray-300 italic mb-4">
              "The challenges young people face should not determine who they become.
              What matters is how they understand those challenges, respond to them,
              and take responsibility for shaping their future."
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">— YTGP Philosophy</p>
          </div>
        </div>
      </section>

      {/* VISION & MISSION */}
      <section className="bg-gray-50 dark:bg-slate-800/50 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-gray-100 dark:border-slate-700">
              <div className="w-12 h-12 rounded-full bg-sky-100 dark:bg-sky-900/50 text-sky-600 flex items-center justify-center mb-4">
                <Eye className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Our Vision</h3>
              <p className="text-gray-600 dark:text-gray-400">
                A generation of young people who understand themselves, take responsibility
                for their choices, and contribute positively to their communities and country.
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-gray-100 dark:border-slate-700">
              <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 flex items-center justify-center mb-4">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Our Mission</h3>
              <p className="text-gray-600 dark:text-gray-400">
                To guide secondary-school students through a structured transformation
                journey that helps them discover their identity, understand their challenges,
                change their behaviour, build their future, and serve their communities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CORE VALUES */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <div className="text-xs font-bold text-sky-600 tracking-widest mb-2 uppercase">
            Our Core Values
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
            The principles that shape our work
          </h2>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {VALUES.map((v) => {
            const Icon = v.icon;
            return (
              <div key={v.title} className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-gray-100 dark:border-slate-700 hover:shadow-md transition">
                <div className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-900/50 text-sky-600 flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">{v.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{v.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* OUR APPROACH */}
      <section id="approach" className="bg-gray-50 dark:bg-slate-800/50 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <div className="text-xs font-bold text-sky-600 tracking-widest mb-2 uppercase">
              Our Approach
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              How YTGP works
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {APPROACH.map((a) => (
              <div key={a.n} className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-gray-100 dark:border-slate-700">
                <div className="text-3xl font-bold text-sky-200 dark:text-sky-900 mb-2">{a.n}</div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{a.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRANSFORMATION MODEL */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <div className="text-xs font-bold text-sky-600 tracking-widest mb-2 uppercase">
            The Transformation Model
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            Five stages, each building on the last
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Every student walks through the same structured journey — personalised to
            their own story, pace, and needs.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {STAGES.map((s) => (
            <div key={s.n} className="bg-white dark:bg-slate-900 p-5 rounded-xl text-center border border-gray-100 dark:border-slate-700">
              <div className="w-10 h-10 rounded-full bg-sky-500 text-white font-bold flex items-center justify-center mx-auto mb-3">
                {s.n}
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-1">{s.name}</h3>
              <p className="text-xs text-gray-600 dark:text-gray-400">{s.desc}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link to="/journey" className="inline-flex items-center gap-2 bg-sky-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-sky-600 transition">
            Explore the Transformation Journey
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* FOUNDER */}
      <section className="bg-gray-50 dark:bg-slate-800/50 py-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 md:p-12 border border-gray-100 dark:border-slate-700">
            <div className="text-xs font-bold text-sky-600 tracking-widest mb-2 uppercase">
              Our Founder
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              HATEGEKIMANA Vincent
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              YTGP was founded on the conviction that young people are not problems to
              be solved — they are persons to be accompanied.
            </p>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              The founder's vision is to build a structured transformation journey that
              gives every student the guidance, tools, and dignity to understand themselves,
              change their behaviour, and shape their future.
            </p>
            <p className="text-sm italic text-sky-600 dark:text-sky-400">
              "The challenges young people face should not determine who they become.
              What matters is how they understand those challenges, respond to them,
              and take responsibility for shaping their future."
            </p>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="bg-emerald-500 text-white py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Be part of the transformation</h2>
          <p className="text-lg text-emerald-50 mb-8 max-w-2xl mx-auto">
            Whether you are a school, a partner, or someone who believes in young people,
            there is a place for you in this journey.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/contact" className="inline-flex items-center gap-2 bg-white text-emerald-600 px-6 py-3 rounded-lg font-semibold hover:bg-emerald-50 transition">
              Get in Touch
            </Link>
            <Link to="/partners" className="inline-flex items-center gap-2 border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-emerald-600 transition">
              Become a Partner
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-2 bg-emerald-700 text-white px-6 py-3 rounded-lg font-semibold hover:bg-emerald-800 transition">
              Support YTGP
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}