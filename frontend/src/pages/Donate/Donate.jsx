import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart, ArrowRight, CheckCircle, AlertCircle, Send,
  GraduationCap, BookOpen, Users, Building2, HandHeart, Sparkles,
  Shield, Globe, TrendingUp
} from 'lucide-react';

const SUPPORT_AREAS = [
  { icon: GraduationCap, title: 'Mentor Training', body: 'Train and certify mentors who guide students through the transformation journey.' },
  { icon: BookOpen, title: 'Learning Materials', body: 'Provide the 12-module curriculum, workbooks, and reflection journals.' },
  { icon: Users, title: 'Student Development Activities', body: 'Fund practical activities, group sessions, and field trips.' },
  { icon: Building2, title: 'School Transformation Rooms', body: 'Create dedicated safe spaces for YTGP sessions at partner schools.' },
  { icon: HandHeart, title: 'Professional Support & Referrals', body: 'Enable professional counselling, medical, and legal referrals when needed.' },
  { icon: Sparkles, title: 'Youth Leadership Activities', body: 'Support youth-led initiatives, alumni networks, and peer mentoring.' },
];

const METHODS_DEFAULT = [
  { id: 'bank_transfer', label: 'Bank Transfer', description: 'Contact us for our official bank account details.', available: true },
  { id: 'mobile_money', label: 'Mobile Money (MTN / Airtel)', description: 'Contact us for our official mobile money number.', available: true },
  { id: 'in_person', label: 'In-Person Donation', description: 'Visit our office in Kigali to donate in person.', available: true },
  { id: 'online', label: 'Online Payment', description: 'Online payment gateway coming soon.', available: false },
];

export default function Donate() {
  const [campaigns, setCampaigns] = useState([]);
  const [methods, setMethods] = useState(METHODS_DEFAULT);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    amount: '',
    currency: 'RWF',
    campaign_slug: '',
    method: 'bank_transfer',
    notes: '',
  });
  const [status, setStatus] = useState('idle');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
    fetch(`${base}/donate/info`)
      .then((r) => r.json())
      .then((data) => {
        if (data.campaigns) setCampaigns(data.campaigns);
        if (data.methods) setMethods(data.methods);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setMsg('');
    try {
      const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
      const res = await fetch(`${base}/donate/intent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setMsg(data.error || 'Something went wrong');
        return;
      }
      setStatus('success');
      setMsg(data.message);
      setForm({
        full_name: '', email: '', phone: '', amount: '',
        currency: 'RWF', campaign_slug: '', method: 'bank_transfer', notes: '',
      });
    } catch {
      setStatus('error');
      setMsg('Network error. Please try again.');
    }
  };

  return (
    <>
      {/* HERO */}
      <section className="relative bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_70%_30%,_white,_transparent_60%)]" />
        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="text-xs font-bold text-emerald-100 tracking-widest mb-3 uppercase">
              Support YTGP
            </div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
              Invest in a Young Person's Future
            </h1>
            <p className="text-lg text-emerald-50 mb-4">
              Every contribution — no matter the size — fuels a structured transformation
              journey for a young person in Rwanda.
            </p>
            <p className="text-lg text-emerald-50 mb-8">
              Your support makes mentorship, learning materials, safe spaces, and community
              contribution possible.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#donate-form"
                className="inline-flex items-center gap-2 bg-white text-emerald-700 px-6 py-3 rounded-lg font-semibold hover:bg-emerald-50 transition"
              >
                <Heart className="w-5 h-5" />
                Start Your Donation
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-emerald-700 transition"
              >
                Ask a Question
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* IMPACT STATS */}
      <section className="max-w-7xl mx-auto px-4 -mt-10 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Pilot Schools', value: '5', icon: Building2 },
            { label: 'Students Reached', value: '250', icon: Users },
            { label: 'Learning Modules', value: '12', icon: BookOpen },
            { label: 'Months of Mentorship', value: '6', icon: GraduationCap },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-gray-100 dark:border-slate-700 shadow-sm text-center">
                <Icon className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SUPPORT AREAS */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <div className="text-xs font-bold text-emerald-600 tracking-widest mb-2 uppercase">
            What your donation supports
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            Six areas where your support matters
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            YTGP is structured so every contribution has a clear, documented purpose.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SUPPORT_AREAS.map((area) => {
            const Icon = area.icon;
            return (
              <div key={area.title} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{area.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{area.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* WHY SUPPORT */}
      <section className="bg-gray-50 dark:bg-slate-800/50 py-16">
        <div className="max-w-5xl mx-auto px-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 border border-gray-100 dark:border-slate-700 shadow-sm">
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Why support YTGP?
              </h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { icon: Shield, title: 'Safeguarded', body: 'Student data and identities are protected by strict safeguarding and privacy controls.' },
                { icon: TrendingUp, title: 'Measurable', body: 'Every program has documented outcomes — attendance, sessions, progress reviews.' },
                { icon: Globe, title: 'Local', body: 'Rooted in Rwanda, led by Rwandan mentors, aligned with national youth priorities.' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="text-center">
                    <div className="w-12 h-12 rounded-full bg-sky-50 dark:bg-sky-900/30 text-sky-600 flex items-center justify-center mx-auto mb-3">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="font-bold text-gray-900 dark:text-white mb-1">{item.title}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">{item.body}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* CAMPAIGNS (if any) */}
      {campaigns.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-16">
          <div className="text-center mb-10">
            <div className="text-xs font-bold text-emerald-600 tracking-widest mb-2 uppercase">
              Active campaigns
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
              Specific campaigns you can support
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {campaigns.map((c) => (
              <div key={c.id} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-gray-100 dark:border-slate-700">
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{c.title_en}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{c.description_en}</p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Goal: {c.goal_amount} {c.currency}</span>
                  <button
                    onClick={() => {
                      setForm({ ...form, campaign_slug: c.slug });
                      document.getElementById('donate-form')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="text-emerald-600 font-semibold hover:underline"
                  >
                    Support this →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FORM */}
      <section id="donate-form" className="bg-gray-50 dark:bg-slate-800/50 py-20">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-8">
            <div className="text-xs font-bold text-emerald-600 tracking-widest mb-2 uppercase">
              Start your donation
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
              Tell us about your gift
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              This is an interest form — we'll reach out to arrange the actual donation.
              We do not process payments through this website yet.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 border border-gray-100 dark:border-slate-700 shadow-sm">
            {status === 'success' && (
              <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-emerald-800 dark:text-emerald-200 mb-1">Thank you</div>
                  <p className="text-sm text-emerald-700 dark:text-emerald-300">{msg}</p>
                </div>
              </div>
            )}

            {status === 'error' && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-red-800 dark:text-red-200 mb-1">Couldn't submit</div>
                  <p className="text-sm text-red-700 dark:text-red-300">{msg}</p>
                </div>
              </div>
            )}

            <form onSubmit={submit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input type="text" required value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input type="email" required value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Phone (optional)
                  </label>
                  <input type="tel" value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Preferred method
                  </label>
                  <select value={form.method}
                    onChange={(e) => setForm({ ...form, method: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    {methods.map((m) => (
                      <option key={m.id} value={m.id} disabled={!m.available}>
                        {m.label}{!m.available ? ' (coming soon)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Amount (optional)
                  </label>
                  <div className="flex gap-2">
                    <input type="number" min="0" value={form.amount}
                      onChange={(e) => setForm({ ...form, amount: e.target.value })}
                      placeholder="Leave blank to discuss"
                      className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                    <select value={form.currency}
                      onChange={(e) => setForm({ ...form, currency: e.target.value })}
                      className="px-3 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                      <option>RWF</option>
                      <option>USD</option>
                      <option>EUR</option>
                    </select>
                  </div>
                </div>
              </div>

              {campaigns.length > 0 && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Campaign (optional)
                  </label>
                  <select value={form.campaign_slug}
                    onChange={(e) => setForm({ ...form, campaign_slug: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="">General donation</option>
                    {campaigns.map((c) => <option key={c.id} value={c.slug}>{c.title_en}</option>)}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Notes (optional)
                </label>
                <textarea rows={4} value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Anything you'd like us to know — what inspired this gift, preferred timing, questions..."
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-y" />
              </div>

              <button type="submit" disabled={status === 'sending'}
                className="inline-flex items-center gap-2 bg-emerald-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-emerald-600 transition disabled:opacity-50">
                {status === 'sending' ? 'Submitting...' : <><Send className="w-4 h-4" /> Submit Donation Interest</>}
              </button>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                This form does not process payments. We use it to connect with you so you can
                complete your donation through verified channels (bank transfer, mobile money, or in person).
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* OTHER WAYS */}
      <section className="bg-sky-500 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Other ways to help</h2>
          <p className="text-lg text-sky-50 mb-8 max-w-2xl mx-auto">
            Donation isn't the only way. Partner with us, volunteer, or spread the word.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/become-a-partner" className="inline-flex items-center gap-2 bg-white text-sky-600 px-6 py-3 rounded-lg font-semibold hover:bg-sky-50 transition">
              Become a Partner
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-2 border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-sky-600 transition">
              Contact YTGP
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}