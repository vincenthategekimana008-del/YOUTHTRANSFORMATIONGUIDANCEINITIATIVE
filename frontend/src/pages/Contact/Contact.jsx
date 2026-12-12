import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail, Phone, MapPin, Globe, Send, CheckCircle, AlertCircle,
  ArrowRight, BookOpen, School, Users, FolderKanban, Handshake, Heart,
  Clock, MessageSquare
} from 'lucide-react';

const INQUIRIES = [
  {
    icon: BookOpen,
    title: 'Program Information',
    body: "Questions about YTGP's transformation programs, learning modules, and approach.",
    subject: 'Program Information',
  },
  {
    icon: School,
    title: 'School Collaboration',
    body: 'For schools interested in hosting YTGP programs for their students.',
    subject: 'School Collaboration',
  },
  {
    icon: Users,
    title: 'Mentorship & Guidance',
    body: 'For individuals interested in becoming mentors or providing professional support.',
    subject: 'Mentorship and Guidance',
  },
  {
    icon: FolderKanban,
    title: 'Projects & Initiatives',
    body: 'Inquiries about ongoing projects and opportunities to participate.',
    subject: 'Projects and Initiatives',
  },
  {
    icon: Handshake,
    title: 'Partnerships',
    body: 'For organizations interested in long-term strategic collaboration.',
    subject: 'Partnerships',
  },
  {
    icon: Heart,
    title: 'Donations & Support',
    body: 'For individuals and organizations interested in financially supporting YTGP.',
    subject: 'Donations and Support',
  },
];

export default function Contact() {
  const [form, setForm] = useState({ fullName: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState('idle');
  const [msg, setMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setMsg('');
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
        setMsg(data.error || 'Something went wrong.');
        return;
      }
      setStatus('success');
      setMsg(data.message || 'Message sent.');
      setForm({ fullName: '', email: '', subject: '', message: '' });
    } catch {
      setStatus('error');
      setMsg('Network error. Please try again.');
    }
  };

  const prefillSubject = (subject) => {
    setForm((f) => ({ ...f, subject }));
    document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* HERO */}
      <section className="relative bg-gradient-to-br from-sky-600 via-sky-700 to-sky-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_70%_30%,_white,_transparent_60%)]" />
        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28">
          <div className="max-w-3xl">
            <div className="text-xs font-bold text-sky-200 tracking-widest mb-3 uppercase">
              Get in touch with YTGP
            </div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
              Let's Connect.<br />Let's Create Change.
            </h1>
            <p className="text-lg text-sky-50 mb-4">
              Every meaningful transformation begins with connection. Whether you are a
              student, school representative, parent, professional, partner, or supporter,
              we welcome your questions, ideas, and collaboration.
            </p>
            <p className="text-lg text-sky-50 mb-8">
              Contact the Youth Transformation and Guidance Program to learn more about our
              programs, discuss opportunities, or explore ways to support young people in Rwanda.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#contact-form"
                className="inline-flex items-center gap-2 bg-white text-sky-700 px-6 py-3 rounded-lg font-semibold hover:bg-sky-50 transition"
              >
                Contact Our Team
                <ArrowRight className="w-5 h-5" />
              </a>
              <Link
                to="/partners"
                className="inline-flex items-center gap-2 border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-sky-700 transition"
              >
                Become a Partner
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOW CAN WE HELP */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <div className="text-xs font-bold text-sky-600 tracking-widest mb-2 uppercase">
            How can we help
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            Choose what you'd like to talk about
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Click any topic below and we'll prefill the subject in the contact form.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {INQUIRIES.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                onClick={() => prefillSubject(item.subject)}
                className="group text-left bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700 hover:border-sky-300 dark:hover:border-sky-700 hover:shadow-lg transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-sky-900/30 text-sky-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{item.body}</p>
                <span className="inline-flex items-center gap-1 text-sky-600 font-medium text-sm group-hover:gap-2 transition-all">
                  Start conversation <ArrowRight className="w-4 h-4" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* CONTACT INFO + FORM */}
      <section id="contact-form" className="bg-gray-50 dark:bg-slate-800/50 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-5 gap-10">
            {/* Info side */}
            <div className="lg:col-span-2">
              <div className="text-xs font-bold text-sky-600 tracking-widest mb-2 uppercase">
                Direct contact
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Reach out to us directly
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-8">
                Prefer to reach us directly? Here's how to get in touch with our team.
              </p>

              <div className="space-y-4">
                <a
                  href="mailto:youthtransformationg@gmail.com"
                  className="flex items-start gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-700 hover:border-sky-300 dark:hover:border-sky-700 transition"
                >
                  <div className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-900/30 text-sky-600 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                      Email
                    </div>
                    <div className="text-gray-900 dark:text-white font-medium break-all">
                      youthtransformationg@gmail.com
                    </div>
                  </div>
                </a>

                <a
                  href="tel:+250788898351"
                  className="flex items-start gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-700 hover:border-sky-300 dark:hover:border-sky-700 transition"
                >
                  <div className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-900/30 text-sky-600 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                      Phone
                    </div>
                    <div className="text-gray-900 dark:text-white font-medium">
                      +250 788 898 351
                    </div>
                  </div>
                </a>

                <a
                  href="https://www.youthtransformationandguidanceinitiatives.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-700 hover:border-sky-300 dark:hover:border-sky-700 transition"
                >
                  <div className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-900/30 text-sky-600 flex items-center justify-center shrink-0">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                      Website
                    </div>
                    <div className="text-gray-900 dark:text-white font-medium break-all">
                      www.youthtransformationandguidanceinitiatives.com
                    </div>
                  </div>
                </a>

                <div className="flex items-start gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-700">
                  <div className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-900/30 text-sky-600 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                      Address
                    </div>
                    <div className="text-gray-900 dark:text-white font-medium flex items-center gap-2">
                      <span aria-label="Rwanda" role="img">🇷🇼</span>
                      <span>Kigali, Rwanda</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-700">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                      Response time
                    </div>
                    <div className="text-gray-900 dark:text-white font-medium">
                      Within 2–3 business days
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Form side */}
            <div className="lg:col-span-3">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 border border-gray-100 dark:border-slate-700 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-900/30 text-sky-600 flex items-center justify-center">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      Send Us a Message
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      We typically respond within 2–3 business days
                    </p>
                  </div>
                </div>

                {status === 'success' && (
                  <div className="mb-5 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-emerald-800 dark:text-emerald-200 mb-0.5">
                        Message received
                      </div>
                      <p className="text-sm text-emerald-700 dark:text-emerald-300">{msg}</p>
                    </div>
                  </div>
                )}

                {status === 'error' && (
                  <div className="mb-5 p-4 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-red-800 dark:text-red-200 mb-0.5">
                        Couldn't send
                      </div>
                      <p className="text-sm text-red-700 dark:text-red-300">{msg}</p>
                    </div>
                  </div>
                )}

                <form onSubmit={submit} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="fullName" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="fullName"
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                        placeholder="Your name"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                        Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                        placeholder="you@example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="subject" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Subject
                    </label>
                    <input
                      id="subject"
                      type="text"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                      placeholder="What would you like to talk about?"
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                      Message <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="message"
                      required
                      rows={6}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent resize-y"
                      placeholder="Tell us how we can help..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="inline-flex items-center justify-center gap-2 w-full md:w-auto bg-sky-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-sky-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {status === 'sending' ? (
                      'Sending...'
                    ) : (
                      <>
                        Send Message
                        <Send className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-emerald-500 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to make a difference?
          </h2>
          <p className="text-lg text-emerald-50 mb-8 max-w-2xl mx-auto">
            Whether you want to partner with us, volunteer, or support a young person's
            transformation, we'd love to hear from you.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/partners"
              className="inline-flex items-center gap-2 bg-white text-emerald-600 px-6 py-3 rounded-lg font-semibold hover:bg-emerald-50 transition"
            >
              Become a Partner
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/donate"
              className="inline-flex items-center gap-2 border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-emerald-600 transition"
            >
              <Heart className="w-5 h-5" />
              Support YTGP
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}