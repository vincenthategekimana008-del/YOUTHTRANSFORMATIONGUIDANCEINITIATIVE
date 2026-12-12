import { Compass, Lightbulb, RefreshCw, Award, Users } from 'lucide-react';

const STAGES = [
  { n: 1, name: 'Discover', icon: Compass, desc: 'Self-discovery: Who am I?',
    body: 'Students explore their identity, strengths, talents, values, and background.' },
  { n: 2, name: 'Understand', icon: Lightbulb, desc: 'Self-understanding: What shapes me?',
    body: 'Students examine the influences, pressures, and experiences that shape their choices.' },
  { n: 3, name: 'Transform', icon: RefreshCw, desc: 'Behaviour change: What do I change?',
    body: 'Students identify behaviours to change and build new habits grounded in self-discipline.' },
  { n: 4, name: 'Empower', icon: Award, desc: 'Personal empowerment: What can I do?',
    body: 'Students develop confidence, skills, and responsibility for their own future.' },
  { n: 5, name: 'Contribute', icon: Users, desc: 'Positive contribution: How do I give back?',
    body: 'Students become positive influences in their families, schools, and communities.' },
];

export default function TransformationJourney() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <div className="text-xs font-bold text-sky-600 tracking-widest mb-2 uppercase">Our Approach</div>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">Our Transformation Journey</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Five stages, each building on the last. Every student walks this structured path with the guidance of a trained mentor.
        </p>
      </div>

      <div className="space-y-4">
        {STAGES.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.n} className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-gray-100 dark:border-slate-700 flex gap-4">
              <div className="w-14 h-14 rounded-full bg-sky-100 dark:bg-sky-900/50 text-sky-600 flex items-center justify-center shrink-0">
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-bold text-sky-600 mb-1">STAGE {s.n}</div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{s.name}</h2>
                <div className="text-sm font-medium text-sky-600 mb-2">{s.desc}</div>
                <p className="text-gray-600 dark:text-gray-400">{s.body}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}