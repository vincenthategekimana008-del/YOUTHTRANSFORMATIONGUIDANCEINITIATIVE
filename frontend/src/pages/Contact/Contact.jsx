import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BookOpen, School, Users, FolderKanban,
  Handshake, Heart, Mail, Phone, MapPin, Globe,
  Send, CheckCircle, AlertCircle
} from 'lucide-react';

const INQUIRIES = [
  {
    icon: BookOpen,
    title: 'Program Information',
    body: "For questions about YTGP's personal transformation programs, learning modules, student development activities, and how our approach works.",
    cta: 'Ask About Our Programs',
    subject: 'Program Information',
  },
  {
    icon: School,
    title: 'School Collaboration',
    body: 'For secondary schools and school leaders interested in exploring opportunities to collaborate with YTGP and support student development.',
    cta: 'Discuss School Collaboration',
    subject: 'School Collaboration',
  },
  {
    icon: Users,
    title: 'Mentorship and Guidance',
    body: 'For individuals interested in mentorship opportunities, mentor development, professional guidance, and appropriate support arrangements.',
    cta: 'Ask About Mentorship',
    subject: 'Mentorship and Guidance',
  },
  {
    icon: FolderKanban,
    title: 'Projects and Initiatives',
    body: 'For inquiries about ongoing projects, planned initiatives, implementation activities, and opportunities to participate.',
    cta: 'Ask About Our Projects',
    subject: 'Projects and Initiatives',
  },
  {
    icon: Handshake,
    title: 'Partnerships and Institutional Collaboration',
    body: 'For NGOs, foundations, professional institutions, businesses, development organizations, and individuals interested in long-term strategic collaboration.',
    cta: 'Explore Partnership Opportunities',
    subject: 'Partnerships',
  },
  {
    icon: Users,
    title: 'Volunteering',
    body: 'For people interested in contributing their time, skills, knowledge, or professional experience to YTGP activities.',
    cta: 'Volunteer With Us',
    subject: 'Volunteering',
  },
  {
    icon: Heart,
    title: 'Donations and Support',
    body: 'For individuals, organizations, and institutions interested in financially supporting YTGP programs, projects, and youth-development activities.',
    cta: 'Support YTGP',
    subject: 'Donations and Support',
    link: '/donate',
  },
];

export default function Contact() {
  const [form, setForm] = useState({ fullName: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState('idle'); // idle | sending | success | error
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleInquiryClick = (subject) => {
    setForm((f) => ({ ...f, subject }));
    document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
      const res = await fetch(`${base}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus('error');
        setErrorMsg(data.error || 'Something went wrong. Please try again.');
        return;
      }

      setStatus('success');
      setSuccessMsg(data.message || 'Message sent.');
      setForm({ fullName: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatus('error');
      setErrorMsg('Network error. Please check your connection and try again.');
    }
  };

  return (
    <>
      {/* HERO */}
      <section className="bg-gradient-to-br from-sky-600 to-sky-800 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20 md:py-24">
          <div className="max-w-3xl">
            <div className="text-xs font-bold text-sky-200 tracking-widest mb-3 uppercase">
              Get in touch with YTGP
            </div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
              Let's Connect. Let's Create Change.
            </h1>
            <p className="text-lg text-sky-50 mb-4">
              Every meaningful transformation begins with connection. Whether you are a
              student, school representative, parent or guardian, professional, development
              partner, organization, volunteer, or supporter, we welcome your questions,
              ideas, and collaboration.
            </p>
            <p className="text-lg text-sky-50 mb-8">
              Contact the Youth Transformation and Guidance Program to learn more about our
              programs, discuss opportunities, share feedback, or explore ways to support
              the development of young people in Rwanda.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="#contact-form" className="inline-flex items-center gap-2 bg-white text-sky-700 px-6 py-3 rounded-lg font-semibold hover:bg-sky-50 transition">
                Contact Our Team
                <ArrowRight className="w-5 h-5" />
              </a>
              <Link to="/donate" className="inline-flex items-center gap-2 border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-sky-700 transition">
                Support Our Mission
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CONTACT */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <div className="text-xs font-bold text-sky-600 tracking-widest mb-2 uppercase">
            Why contact YTGP
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            How Can We Help You?
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            YTGP welcomes communication from individuals and institutions who want to learn
            more about our work, access information, collaborate with us, or contribute to
            positive youth development.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {INQUIRIES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-gray-100 dark:border-slate-700 hover:shadow-md transition flex flex-col">
                <div className="w-12 h-12 rounded-full bg-sky-100 dark:bg-sky-900/50 text-sky-600 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-1">{item.body}</p>
                {item.link ? (
                  <Link to={item.link} className="inline-flex items-center gap-1 text-sky-600 font-semibold text-sm hover:gap-2 transition-all">
                    {item.cta} <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <button
                    onClick={() => handleInquiryClick(item.subject)}
                    className="inline-flex items-center gap-1 text-sky-600 font-semibold text-sm hover:gap-2 transition-all text-left"
                  >
                    {item.cta} <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* CONTACT INFO + FORM */}
      <section id="contact-form" className="bg-gray-50 dark:bg-slate-800/50 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-5 gap-10">
            {/* INFO */}
            <div className="lg:col-span-2">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
                Contact Information
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-8">
                Reach out to us directly, or fill in the form and our team will respond as
                soon as possible.
              </p>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-900/50 text-sky-600 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">Email</div>
                    <a href="mailto:youthtransformationg@gmail.com" className="text-gray-600 dark:text-gray-400 hover:text-sky-600 break-all">
                      youthtransformationg@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-900/50 text-sky-600 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">Phone</div>
                    <a href="tel:+250788898351" className="text-gray-600 dark:text-gray-400 hover:text-sky-600">
                      +250 788 898 351
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-900/50 text-sky-600 flex items-center justify-center shrink-0">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">Website</div>
                    <a href="https://www.youthtransformationandguidanceinitiatives.com" target="_blank" rel="noopener noreferrer" className="text-gray-600 dark:text-gray-400 hover:text-sky-600 break-all">
                      www.youthtransformationandguidanceinitiatives.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-900/50 text-sky-600 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">Address</div>
                    <div className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
                      <span aria-label="Rwanda" role="img">🇷🇼</span>
                      <span>Kigali, Rwanda</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* FORM */}
            <div className="lg:col-span-3">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-gray-100 dark:border-slate-700">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                  Send Us a Message
                </h2>

                {status === 'success' && (
                  <div className="mb-6 p-4 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <p className="text-sm text-emerald-800 dark:text-emerald-200">{successMsg}</p>
                  </div>
                )}

                {status === 'error' && (
                  <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <p className="text-sm text-red-800 dark:text-red-200">{errorMsg}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="fullName" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                        Full Name *
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                        placeholder="Your name"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                        Email *
                      </label>
                      <input
                        id="email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                        placeholder="you@example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="subject" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Subject
                    </label>
                    <input
                      id="subject"
                      type="text"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                      placeholder="How can we help?"
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Message *
                    </label>
                    <textarea
                      id="message"
                      required
                      rows={6}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 resize-y"
                      placeholder="Tell us how we can help..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="inline-flex items-center gap-2 bg-sky-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-sky-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {status === 'sending' ? (
                      <>Sending...</>
                    ) : (
                      <>Send Message <Send className="w-4 h-4" /></>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}