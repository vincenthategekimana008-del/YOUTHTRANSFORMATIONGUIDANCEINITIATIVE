import { getApiBase } from '../../services/apiConfig.js';
﻿import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, CheckCircle, AlertCircle, Handshake, Heart,
  Building2, Users, GraduationCap, Send, ArrowRight
} from 'lucide-react';
import PageHero from '../../components/PageHero';

const PARTNERSHIP_TYPES = [
  { value: 'school_host', label: 'Host a YTGI program at our school' },
  { value: 'mentor_training', label: 'Provide mentor training' },
  { value: 'professional_referral', label: 'Receive student referrals (counselling, medical, legal)' },
  { value: 'funding', label: 'Fund a program or activity' },
  { value: 'learning_resources', label: 'Contribute learning resources or curriculum' },
  { value: 'strategic_advice', label: 'Provide strategic or advisory support' },
  { value: 'other', label: 'Other (described in message)' },
];

const ORG_TYPES = [
  'School / Educational Institution',
  'NGO / Non-Profit',
  'Foundation',
  'Professional Institution (hospital, legal, counselling)',
  'Business / Corporate',
  'Government Agency',
  'Individual Professional',
  'Other',
];

export default function BecomePartner() {
  const [form, setForm] = useState({
    organization_name: '',
    contact_name: '',
    email: '',
    phone: '',
    organization_type: '',
    website: '',
    country: 'Rwanda',
    partnership_type: '',
    message: '',
  });
  const [status, setStatus] = useState('idle');
  const [msg, setMsg] = useState('');

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setMsg('');

    try {
      const base = getApiBase();
      const res = await fetch(`${base}/become-a-partner`, {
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
        organization_name: '',
        contact_name: '',
        email: '',
        phone: '',
        organization_type: '',
        website: '',
        country: 'Rwanda',
        partnership_type: '',
        message: '',
      });
    } catch {
      setStatus('error');
      setMsg('Network error. Please try again.');
    }
  };

  return (
    <>
      {/* HERO */}
      <PageHero
        top={(
          <Link to="/partners" className="inline-flex items-center gap-1 text-sm text-sky-100/90 hover:text-white">
            <ArrowLeft className="w-4 h-4" />
            Back to Partners
          </Link>
        )}
        eyebrow="Become a Partner"
        title="Let's Build Stronger Futures Together"
        description="Whether you're a school, institution, foundation, business, or individual professional, there's a way to partner with YTGP that fits what you can offer. Fill in the form and our team will get back to you within 3-5 business days."
        backgroundImage="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&q=80&auto=format&fit=crop"
        overlayClass="bg-gradient-to-br from-sky-900/80 via-sky-800/75 to-slate-900/80"
        actions={[{ label: 'Start Application', href: '#partner-form', trailingIcon: ArrowRight }]}
        rightImage="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=900&q=80&auto=format&fit=crop"
        rightImageAlt="People collaborating on a partnership"
        rightBadge="Take action"
        rightTitle="Your support can change a life"
        rightDescription="Partner with YTGP to bring structured guidance and opportunity to young people."
        rightCtaLabel="Apply now"
        rightCtaHref="#partner-form"
      />

      {/* WHY PARTNER */}
      <section className="max-w-5xl mx-auto px-4 -mt-8 relative z-10">
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { icon: GraduationCap, label: 'Direct impact', body: 'Reach 250+ students in the pilot directly.' },
            { icon: Handshake, label: 'Structured', body: '12-module curriculum, documented outcomes.' },
            { icon: Heart, label: 'Aligned values', body: 'Dignity, safeguarding, and privacy built in.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-gray-100 dark:border-slate-700 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-900/30 text-sky-600 flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="font-bold text-gray-900 dark:text-white text-sm mb-1">{item.label}</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">{item.body}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FORM */}
      <section id="partner-form" className="max-w-5xl mx-auto px-4 py-16">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm p-6 md:p-10">

          {status === 'success' && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-emerald-800 dark:text-emerald-200 mb-1">
                  Application received
                </div>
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

          <form onSubmit={submit} className="space-y-6">
            {/* Organization info */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-sky-500" />
                Organization Information
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Organization Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.organization_name}
                    onChange={handleChange('organization_name')}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                    placeholder="Your organization's name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Organization Type
                  </label>
                  <select
                    value={form.organization_type}
                    onChange={handleChange('organization_type')}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="">Select type</option>
                    {ORG_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Website
                  </label>
                  <input
                    type="url"
                    value={form.website}
                    onChange={handleChange('website')}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                    placeholder="https://example.org"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Country
                  </label>
                  <input
                    type="text"
                    value={form.country}
                    onChange={handleChange('country')}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                    placeholder="Rwanda"
                  />
                </div>
              </div>
            </div>

            {/* Contact person */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-sky-500" />
                Contact Person
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.contact_name}
                    onChange={handleChange('contact_name')}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange('email')}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                    placeholder="you@example.org"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={handleChange('phone')}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                    placeholder="+250 ..."
                  />
                </div>
              </div>
            </div>

            {/* Partnership details */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Handshake className="w-5 h-5 text-sky-500" />
                Partnership Details
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    How would you like to partner? <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={form.partnership_type}
                    onChange={handleChange('partnership_type')}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="">Select partnership type</option>
                    {PARTNERSHIP_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Tell us about your interest <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={6}
                    value={form.message}
                    onChange={handleChange('message')}
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 resize-y"
                    placeholder="Share what you'd like to offer, what you're hoping to achieve, and any relevant background about your organization."
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Minimum 20 characters. The more specific, the better we can match the partnership.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={status === 'sending'}
              className="inline-flex items-center gap-2 bg-sky-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-sky-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {status === 'sending' ? 'Submitting...' : <><Send className="w-4 h-4" /> Submit Application</>}
            </button>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              By submitting, you agree that YTGI may contact you about your application.
              We take privacy seriously â€” see our privacy policy.
            </p>
          </form>
        </div>
      </section>

      {/* OTHER WAYS TO HELP */}
      <section className="bg-gray-50 dark:bg-slate-800/50 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-3">
            Not ready for a formal partnership?
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            There are other ways to support YTGI's work.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/contact" className="inline-flex items-center gap-2 bg-sky-500 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-sky-600 transition">
              Contact Us
            </Link>
            <Link to="/donate" className="inline-flex items-center gap-2 border-2 border-sky-500 text-sky-600 px-5 py-2.5 rounded-lg font-semibold hover:bg-sky-50 dark:hover:bg-sky-900/20 transition">
              <Heart className="w-4 h-4" />
              Donate Instead
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
