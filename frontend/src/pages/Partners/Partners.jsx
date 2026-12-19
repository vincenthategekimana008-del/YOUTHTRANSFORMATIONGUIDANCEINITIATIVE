import { Link } from 'react-router-dom';
import { ArrowRight, Handshake, Building2, Users, GraduationCap, Heart, Globe } from 'lucide-react';
import PageHero from '../../components/PageHero';

const PARTNER_TYPES = [
  {
    icon: GraduationCap,
    title: 'Schools',
    body: 'Secondary schools that host YTGI programs and open their doors to student transformation.',
  },
  {
    icon: Building2,
    title: 'Professional Institutions',
    body: 'Hospitals, counselling centers, and legal aid services that receive student referrals when needed.',
  },
  {
    icon: Users,
    title: 'Youth Organizations',
    body: 'Fellow NGOs and youth-focused organizations that share our commitment to young people.',
  },
  {
    icon: Globe,
    title: 'Development Partners',
    body: 'International and local development agencies supporting youth programs in Rwanda.',
  },
  {
    icon: Handshake,
    title: 'NGOs and Foundations',
    body: 'Organizations that fund, advise, or co-deliver transformation programs.',
  },
  {
    icon: Heart,
    title: 'Individual Professionals',
    body: 'Counsellors, educators, and mentors who contribute their time and expertise.',
  },
];

const WAYS_TO_COLLABORATE = [
  {
    n: '01',
    title: 'Host a YTGI Program',
    body: 'If you lead a school or community center, you can host YTGI sessions for your students.',
  },
  {
    n: '02',
    title: 'Provide Mentor Training',
    body: 'If your organization specializes in youth development, help train our mentors.',
  },
  {
    n: '03',
    title: 'Offer Professional Referrals',
    body: 'If you provide counselling, medical, or legal services, receive student referrals from our team.',
  },
  {
    n: '04',
    title: 'Fund a Program',
    body: 'If you are a donor or foundation, sponsor a pilot cohort, module, or specific activity.',
  },
  {
    n: '05',
    title: 'Share Learning Resources',
    body: 'If you produce educational content, contribute materials aligned with our curriculum.',
  },
  {
    n: '06',
    title: 'Advise Strategically',
    body: 'If you have deep experience in education or youth development, join our advisory network.',
  },
];

export default function Partners() {
  return (
    <>
      {/* HERO */}
      <PageHero
        eyebrow="Our Partners"
        title="Together, We Can Build"
        titleAccent="Stronger Futures"
        description="Transformation happens when schools, professionals, communities, and supporters come together around a shared commitment to young people."
        backgroundImage="https://images.unsplash.com/photo-1521791136064-7986c2920216?w=1600&q=80&auto=format&fit=crop"
        overlayClass="bg-gradient-to-br from-sky-900/80 via-indigo-900/70 to-slate-900/80"
        actions={[
          { label: 'Become a Partner', to: '/become-a-partner', trailingIcon: ArrowRight },
          { label: 'Learn About YTGI', to: '/about', variant: 'secondary' },
        ]}
        rightImage="https://images.unsplash.com/photo-1556761175-b413da4baf72?w=900&q=80&auto=format&fit=crop"
        rightImageAlt="Partners collaborating"
        rightBadge="Partnership"
        rightTitle="Partner with a purpose"
        rightDescription="Join schools, institutions, and supporters helping young people grow with guidance and dignity."
        rightCtaLabel="Become a partner"
        rightCtaTo="/become-a-partner"
      />

      {/* PARTNER TYPES */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <div className="text-xs font-bold text-sky-600 tracking-widest mb-2 uppercase">
            Who We Work With
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            Partners who make transformation possible
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Every partnership strengthens our ability to reach young people with the guidance
            and support they need.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PARTNER_TYPES.map((type) => {
            const Icon = type.icon;
            return (
              <div key={type.title} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-100 dark:border-slate-700 hover:shadow-lg hover:-translate-y-1 transition-all">
                <div className="w-12 h-12 rounded-xl bg-sky-100 dark:bg-sky-900/50 text-sky-600 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{type.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{type.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* WAYS TO COLLABORATE */}
      <section className="bg-gray-50 dark:bg-slate-800/50 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <div className="text-xs font-bold text-sky-600 tracking-widest mb-2 uppercase">
              Ways to Collaborate
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
              How partners work with us
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WAYS_TO_COLLABORATE.map((way) => (
              <div key={way.n} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-gray-100 dark:border-slate-700">
                <div className="text-3xl font-bold text-sky-200 dark:text-sky-900 mb-3">{way.n}</div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{way.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{way.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY PARTNER */}
      <section className="max-w-5xl mx-auto px-4 py-20">
        <div className="bg-gradient-to-br from-sky-50 to-blue-50 dark:from-slate-800 dark:to-slate-900 rounded-3xl p-8 md:p-12 border border-sky-100 dark:border-slate-700">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-sky-500 text-white flex items-center justify-center mx-auto mb-4">
              <Handshake className="w-8 h-8" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why partner with YTGI?
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-8">
              YTGI works with secondary-school students at a critical stage in their lives.
              A partnership with YTGI means directly contributing to the development of young
              people who will shape Rwanda's future — with measurable structure, ethical
              safeguarding, and long-term commitment.
            </p>
            <div className="grid md:grid-cols-3 gap-4 max-w-3xl mx-auto">
              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl">
                <div className="text-2xl font-bold text-sky-600">Structured</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">12-module curriculum</div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl">
                <div className="text-2xl font-bold text-sky-600">Measurable</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Documented outcomes</div>
              </div>
              <div className="bg-white dark:bg-slate-900 p-4 rounded-xl">
                <div className="text-2xl font-bold text-sky-600">Accountable</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Safeguarded data</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-emerald-500 text-white py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Let's build something together</h2>
          <p className="text-lg text-emerald-50 mb-8 max-w-2xl mx-auto">
            Whether you can offer a school, training, funding, expertise, or time — there is a
            place for you in this work.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/become-a-partner" className="inline-flex items-center gap-2 bg-white text-emerald-600 px-6 py-3 rounded-lg font-semibold hover:bg-emerald-50 transition">
              Start a Conversation
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/donate" className="inline-flex items-center gap-2 border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-emerald-600 transition">
              <Heart className="w-5 h-5" />
              Donate Instead
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}