import { getApiBase } from '../../services/apiConfig.js';
import { useState, useEffect, useRef, useMemo } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { WorkspaceHeader } from '../../components/admin/Workspace';
import LogoManager from '../../components/admin/LogoManager';

const SECTIONS_CONFIG = [
  {
    key: 'organization',
    label: 'Organization',
    icon: 'building-2',
    description: 'Basic information about YTGI',
    group: 'General',
    fields: [
      { key: 'org.name', label: 'Organization Name', type: 'text', default: 'Youth Transformation and Guidance Initiatives' },
      { key: 'org.email', label: 'Public Contact Email', type: 'email', default: 'youthtransformationg@gmail.com' },
      { key: 'org.phone', label: 'Public Phone', type: 'tel', default: '+250 788 898 351' },
      { key: 'org.address', label: 'Public Address', type: 'text', default: 'Kigali, Rwanda' },
      { key: 'org.website', label: 'Website', type: 'url', default: 'www.youthtransformationandguidanceinitiatives.com' },
      { key: 'org.founder', label: 'Founder', type: 'text', default: 'HATEGEKIMANA Vincent' },
    ],
  },
  {
    key: 'pilot',
    label: 'Pilot Program',
    icon: 'graduation-cap',
    description: 'Configuration for the pilot',
    group: 'General',
    fields: [
      { key: 'pilot.location', label: 'Pilot Location', type: 'text', default: 'Nyanza District, Rwanda' },
      { key: 'pilot.schools_count', label: 'Number of Schools', type: 'number', default: 5, min: 1, max: 100 },
      { key: 'pilot.students_per_school', label: 'Students per School', type: 'number', default: 50, min: 1, max: 500 },
      { key: 'pilot.groups_per_school', label: 'Groups per School', type: 'number', default: 2, min: 1, max: 10 },
      { key: 'pilot.duration_months', label: 'Pilot Duration (months)', type: 'number', default: 6, min: 1, max: 60 },
      { key: 'pilot.session_minutes', label: 'Session Length (minutes)', type: 'number', default: 90, min: 15, max: 300 },
    ],
  },
  {
    key: 'branding',
    label: 'Branding',
    icon: 'palette',
    description: 'Visual identity of the public site (logo, colors, slogan)',
    group: 'General',
    fields: [
      { key: 'branding.logo_url', label: 'Website Logo', type: 'logo', default: '', hint: 'Use an image link or upload a logo from your device. It appears on the public navbar and footer.' },
      { key: 'branding.primary_color', label: 'Primary Color', type: 'color', default: '#0ea5e9' },
      { key: 'branding.secondary_color', label: 'Secondary Color', type: 'color', default: '#10b981' },
      { key: 'branding.slogan', label: 'Slogan', type: 'text', default: 'Transform the Mindset. Empower the Person. Change the Behaviour. Build the Future.' },
    ],
  },
  {
    key: 'features',
    label: 'Feature Toggles',
    icon: 'toggle-right',
    description: 'Enable or disable application features',
    group: 'Features',
    fields: [
      { key: 'features.registration_open', label: 'Public Registration', type: 'boolean', default: false, hint: 'Allow visitors to register directly' },
      { key: 'features.donations_enabled', label: 'Donation Module', type: 'boolean', default: true, hint: 'Show donate page and CTAs' },
      { key: 'features.newsletter_enabled', label: 'Newsletter Signup', type: 'boolean', default: true, hint: 'Show newsletter form in footer' },
      { key: 'features.community_feed', label: 'Community Feed', type: 'boolean', default: false, hint: 'Enable the community section' },
      { key: 'features.blog_enabled', label: 'News & Blog', type: 'boolean', default: true, hint: 'Show news page' },
      { key: 'features.projects_enabled', label: 'Projects Section', type: 'boolean', default: true, hint: 'Show projects on public site' },
    ],
  },
  {
    key: 'emailjs',
    label: 'EmailJS',
    icon: 'mail',
    description: 'Email sending configuration',
    group: 'Email',
    fields: [
      { key: 'emailjs.service_id', label: 'Service ID', type: 'text', default: 'service_swlommm' },
      { key: 'emailjs.public_key', label: 'Public Key', type: 'text', default: 'ZCHgflFxLMDTt4UNA' },
      { key: 'emailjs.contact_template_id', label: 'Contact Template ID', type: 'text', default: '' },
      { key: 'emailjs.password_reset_template_id', label: 'Password Reset Template ID', type: 'text', default: '' },
    ],
  },
  {
    key: 'notifications',
    label: 'Notifications',
    icon: 'bell',
    description: 'Who receives system notifications',
    group: 'Email',
    fields: [
      { key: 'notifications.internal_email', label: 'Internal Email', type: 'email', default: 'vincenthategekimana008@gmail.com' },
      { key: 'notifications.bcc_email', label: 'BCC Email', type: 'email', default: 'habumugishayasson5@gmail.com' },
      { key: 'notifications.contact_form_alerts', label: 'Contact Form Alerts', type: 'boolean', default: true },
      { key: 'notifications.daily_digest', label: 'Daily Digest', type: 'boolean', default: true },
    ],
  },
  {
    key: 'auth',
    label: 'Authentication',
    icon: 'lock',
    description: 'Login and session security',
    group: 'Security',
    fields: [
      { key: 'security.max_login_attempts', label: 'Max Failed Login Attempts', type: 'number', default: 5, min: 3, max: 20 },
      { key: 'security.lockout_minutes', label: 'Lockout Duration (minutes)', type: 'number', default: 15, min: 1, max: 1440 },
      { key: 'security.jwt_expiry_hours', label: 'Session Duration (hours)', type: 'number', default: 8, min: 1, max: 168 },
      { key: 'security.require_2fa', label: 'Require Two-Factor Auth', type: 'boolean', default: false },
      { key: 'security.password_min_length', label: 'Minimum Password Length', type: 'number', default: 8, min: 6, max: 32 },
    ],
  },
  {
    key: 'rate',
    label: 'Rate Limiting',
    icon: 'shield',
    description: 'Protect against abuse',
    group: 'Security',
    fields: [
      { key: 'security.rate_limit_per_minute', label: 'API Rate Limit (per minute)', type: 'number', default: 120, min: 10, max: 1000 },
      { key: 'security.contact_rate_limit', label: 'Contact Form Limit (per hour)', type: 'number', default: 3, min: 1, max: 50 },
    ],
  },
  {
    key: 'retention',
    label: 'Data Retention',
    icon: 'database',
    description: 'How long data is kept',
    group: 'Data & Privacy',
    fields: [
      { key: 'privacy.data_retention_years', label: 'General Data Retention (years)', type: 'number', default: 7, min: 1, max: 20 },
      { key: 'privacy.safeguarding_retention_years', label: 'Safeguarding Records (years)', type: 'number', default: 7, min: 3, max: 20 },
      { key: 'privacy.audit_log_retention_years', label: 'Audit Logs (years)', type: 'number', default: 10, min: 3, max: 30 },
    ],
  },
  {
    key: 'consent',
    label: 'Consent & Privacy',
    icon: 'shield-check',
    description: 'How consent is managed',
    group: 'Data & Privacy',
    fields: [
      { key: 'privacy.require_consent', label: 'Require Consent Before Enrollment', type: 'boolean', default: true },
      { key: 'privacy.audit_all_reads', label: 'Audit All Sensitive Reads', type: 'boolean', default: true },
      { key: 'privacy.minor_protection', label: 'Minor Protection Mode', type: 'boolean', default: true, hint: 'Extra safeguards for under-18 users' },
      { key: 'privacy.dpo_email', label: 'Data Protection Officer Email', type: 'email', default: '' },
    ],
  },
  {
    key: 'localization',
    label: 'Localization',
    icon: 'languages',
    description: 'Language and format defaults',
    group: 'Advanced',
    fields: [
      { key: 'locale.default_language', label: 'Default Language', type: 'select', options: ['en', 'rw', 'fr'], default: 'en' },
      { key: 'locale.date_format', label: 'Date Format', type: 'text', default: 'DD/MM/YYYY' },
      { key: 'locale.timezone', label: 'Timezone', type: 'text', default: 'Africa/Kigali' },
      { key: 'locale.currency', label: 'Currency', type: 'text', default: 'RWF' },
    ],
  },
  {
    key: 'integrations',
    label: 'Integrations',
    icon: 'plug',
    description: 'External services',
    group: 'Advanced',
    fields: [
      { key: 'integrations.google_oauth_enabled', label: 'Google Sign-In', type: 'boolean', default: false },
      { key: 'integrations.facebook_oauth_enabled', label: 'Facebook Sign-In', type: 'boolean', default: false },
      { key: 'integrations.sms_enabled', label: 'SMS Notifications', type: 'boolean', default: false },
      { key: 'integrations.payment_provider', label: 'Payment Provider', type: 'text', default: 'manual' },
    ],
  },
  {
    key: 'danger',
    label: 'Danger Zone',
    icon: 'alert-triangle',
    description: 'Destructive actions',
    group: 'Advanced',
    fields: [],
    danger: true,
  },
];

const GROUPS = ['General', 'Features', 'Email', 'Security', 'Data & Privacy', 'Advanced'];

export default function AdminSettings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('organization');
  const [search, setSearch] = useState('');
  const [savingKeys, setSavingKeys] = useState(new Set());
  const [lastSaved, setLastSaved] = useState(null);
  const [saveError, setSaveError] = useState('');
  const [customModal, setCustomModal] = useState(false);
  const [customForm, setCustomForm] = useState({ key: '', value: '', type: 'text' });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const token = localStorage.getItem('ytgi_access_token');
  const base = getApiBase();
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const saveTimers = useRef({});

  const load = () => {
    setLoading(true);
    fetch(`${base}/admin/settings`, { headers })
      .then((r) => r.json())
      .then((rows) => {
        const map = {};
        (Array.isArray(rows) ? rows : []).forEach((r) => {
          map[r.key] = r.value;
        });
        setSettings(map);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const save = async (key, value) => {
    setSavingKeys((prev) => new Set(prev).add(key));
    setSaveError('');
    try {
      const res = await fetch(`${base}/admin/settings/${encodeURIComponent(key)}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ value }),
      });
      if (!res.ok) {
        const err = await res.json();
        setSaveError(`Failed: ${err.error || 'Unknown'}`);
        return;
      }
      setLastSaved(new Date());
    } catch {
      setSaveError('Network error');
    } finally {
      setSavingKeys((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  const saveDebounced = (key, value) => {
    if (saveTimers.current[key]) clearTimeout(saveTimers.current[key]);
    saveTimers.current[key] = setTimeout(() => save(key, value), 800);
  };

  const updateField = (key, value, immediate = false) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    if (immediate) save(key, value);
    else saveDebounced(key, value);
  };

  // Update local state only, when the value has already been persisted (e.g. logo upload).
  const setFieldValue = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const resetField = async (key, defaultValue) => {
    if (!confirm(`Reset to default?`)) return;
    await save(key, defaultValue);
    setSettings((prev) => ({ ...prev, [key]: defaultValue }));
  };

  const getValue = (key, def) => {
    const v = settings[key];
    if (v === undefined || v === null) return def;
    return v;
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `YTGI-settings-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (typeof data !== 'object') throw new Error('Invalid');
        for (const [key, value] of Object.entries(data)) {
          await save(key, value);
        }
        load();
        alert('Settings imported');
      } catch {
        alert('Invalid backup file');
      }
    };
    reader.readAsText(file);
  };

  const addCustomSetting = async () => {
    if (!customForm.key || customForm.value === '') {
      alert('Key and value required');
      return;
    }
    let value = customForm.value;
    if (customForm.type === 'number') value = Number(value);
    if (customForm.type === 'boolean') value = value === 'true';
    await save(customForm.key, value);
    setSettings((prev) => ({ ...prev, [customForm.key]: value }));
    setCustomModal(false);
    setCustomForm({ key: '', value: '', type: 'text' });
  };

  // Filter sections by search
  const filteredSections = useMemo(() => {
    if (!search) return SECTIONS_CONFIG;
    return SECTIONS_CONFIG.filter(
      (s) =>
        s.label.toLowerCase().includes(search.toLowerCase()) ||
        s.description.toLowerCase().includes(search.toLowerCase()) ||
        s.fields.some(
          (f) =>
            f.label.toLowerCase().includes(search.toLowerCase()) ||
            f.key.toLowerCase().includes(search.toLowerCase())
        )
    );
  }, [search]);

  // Group sections
  const groupedSections = useMemo(() => {
    const groups = {};
    for (const group of GROUPS) {
      const sections = filteredSections.filter((s) => s.group === group);
      if (sections.length > 0) groups[group] = sections;
    }
    return groups;
  }, [filteredSections]);

  // Ensure active section exists after filter
  useEffect(() => {
    if (filteredSections.length > 0 && !filteredSections.find((s) => s.key === activeSection)) {
      setActiveSection(filteredSections[0].key);
    }
  }, [filteredSections]);

  const currentSection = SECTIONS_CONFIG.find((s) => s.key === activeSection);

  const saveStatusText = () => {
    if (savingKeys.size > 0) return `Saving...`;
    if (saveError) return 'Error';
    if (lastSaved) {
      const secs = Math.floor((Date.now() - lastSaved.getTime()) / 1000);
      if (secs < 5) return 'Saved';
      if (secs < 60) return `Saved ${secs}s ago`;
      return `Saved ${Math.floor(secs / 60)}m ago`;
    }
    return '';
  };

  return (
    <AdminLayout>
      <WorkspaceHeader
        title="Settings"
        description="Configure YTGI application behavior"
        breadcrumb={[{ label: 'Admin', href: '/admin' }, { label: 'Settings' }]}
        actions={
          <>
            {saveStatusText() && (
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium ${
                  savingKeys.size > 0
                    ? 'bg-sky-50 text-sky-700 dark:bg-sky-900/20'
                    : saveError
                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-900/20'
                    : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20'
                }`}
              >
                {savingKeys.size > 0 ? (
                  <i className="icon-loader-circle !text-[14px] animate-spin" />
                ) : saveError ? (
                  <i className="icon-alert-circle !text-[14px]" />
                ) : (
                  <i className="icon-check-circle !text-[14px]" />
                )}
                {saveStatusText()}
              </div>
            )}
            <button
              onClick={exportBackup}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              <i className="icon-download !text-[16px]" />
              Export
            </button>
          </>
        }
      />

      {/* Mobile menu button */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="lg:hidden bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-3 flex items-center justify-between w-full"
      >
        <span className="font-medium text-sm text-slate-700 dark:text-slate-300">
          {currentSection?.label || 'Settings'}
        </span>
        <i className={`icon-chevron-${mobileMenuOpen ? 'up' : 'down'} !text-[18px] text-slate-500`} />
      </button>

      <div className="flex-1 flex overflow-hidden bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {/* Sidebar */}
        <aside
          className={`
            ${mobileMenuOpen ? 'block' : 'hidden'}
            lg:block
            w-full lg:w-72
            bg-white dark:bg-slate-800
            border-r border-slate-200 dark:border-slate-700
            flex flex-col
            shrink-0
            overflow-y-auto
            lg:h-[calc(100vh-160px)]
          `}
        >
          {/* Search */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-700 sticky top-0 bg-white dark:bg-slate-800 z-10">
            <div className="relative">
              <i className="icon-search !text-[14px] absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search settings..."
                className="w-full pl-8 pr-2 py-2 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          {/* Nav */}
          <nav className="p-2">
            {Object.entries(groupedSections).map(([group, sections]) => (
              <div key={group} className="mb-3">
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-500">
                  {group}
                </div>
                <div className="space-y-0.5">
                  {sections.map((section) => {
                    const active = activeSection === section.key;
                    return (
                      <button
                        key={section.key}
                        onClick={() => {
                          setActiveSection(section.key);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-start gap-2.5 px-3 py-2 rounded-lg text-left transition-colors ${
                          active
                            ? 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700'
                        } ${section.danger ? 'hover:bg-rose-50 dark:hover:bg-rose-900/20' : ''}`}
                      >
                        <i
                          className={`icon-${section.icon} !text-[18px] mt-0.5 shrink-0 ${
                            section.danger
                              ? active
                                ? 'text-rose-600'
                                : 'text-slate-400'
                              : ''
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className={`text-sm font-medium truncate ${section.danger ? 'text-rose-600 dark:text-rose-400' : ''}`}>
                            {section.label}
                          </div>
                          <div className="text-xs text-slate-400 dark:text-slate-500 truncate">
                            {section.description}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            {Object.keys(groupedSections).length === 0 && (
              <div className="px-4 py-8 text-center text-sm text-slate-500">
                No matching settings
              </div>
            )}
          </nav>
        </aside>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {loading ? (
            <div className="max-w-3xl mx-auto animate-pulse space-y-4">
              <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
              <div className="h-40 bg-slate-200 dark:bg-slate-700 rounded" />
              <div className="h-40 bg-slate-200 dark:bg-slate-700 rounded" />
            </div>
          ) : currentSection ? (
            <div className="max-w-3xl mx-auto">
              {/* Section hero */}
              <div
                className={`mb-6 pb-5 border-b ${
                  currentSection.danger
                    ? 'border-rose-200 dark:border-rose-900/40'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-14 h-14 rounded-xl flex items-center justify-center shadow-lg ${
                      currentSection.danger
                        ? 'bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/30'
                        : 'bg-gradient-to-br from-sky-500 to-indigo-600 shadow-sky-500/30'
                    }`}
                  >
                    <i className={`icon-${currentSection.icon} !text-[24px] text-white`} />
                  </div>
                  <div>
                    <h2 className={`text-2xl font-bold ${currentSection.danger ? 'text-rose-700 dark:text-rose-300' : 'text-slate-900 dark:text-white'}`}>
                      {currentSection.label}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      {currentSection.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Danger zone */}
              {currentSection.danger ? (
                <div className="space-y-4">
                  <div className="bg-rose-50 dark:bg-rose-900/10 border border-rose-200 dark:border-rose-900/40 rounded-2xl p-6">
                    <div className="flex items-start gap-3 mb-4">
                      <i className="icon-alert-triangle !text-[24px] text-rose-600 shrink-0" />
                      <div>
                        <h3 className="font-bold text-rose-800 dark:text-rose-300 mb-1">
                          These actions cannot be undone
                        </h3>
                        <p className="text-sm text-rose-700 dark:text-rose-400">
                          Make sure you have a backup of your settings before proceeding.
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={exportBackup}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50"
                      >
                        <i className="icon-download !text-[14px]" />
                        Download backup
                      </button>
                      <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 cursor-pointer">
                        <i className="icon-upload !text-[14px]" />
                        Import backup
                        <input type="file" accept=".json" onChange={importBackup} className="hidden" />
                      </label>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-900/40 rounded-2xl p-6">
                    <h3 className="font-bold text-slate-900 dark:text-white mb-2">
                      Reset all settings
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                      This will reset every setting to its default value. Your data (schools, students, users) will not be affected.
                    </p>
                    <button
                      onClick={() => {
                        if (confirm('Reset ALL settings to defaults? This cannot be undone.')) {
                          SECTIONS_CONFIG.forEach((section) => {
                            section.fields.forEach((f) => {
                              if (f.default !== undefined) save(f.key, f.default);
                            });
                          });
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-500 text-white text-sm font-medium hover:bg-rose-600"
                    >
                      <i className="icon-alert-triangle !text-[14px]" />
                      Reset all to defaults
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {currentSection.fields.map((field) => {
                    const value = getValue(field.key, field.default);
                    const isSaving = savingKeys.has(field.key);

                    return (
                      <div
                        key={field.key}
                        className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div className="flex-1 min-w-0">
                            <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                              {field.label}
                            </label>
                            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                              {field.key}
                            </div>
                            {field.hint && (
                              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                {field.hint}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {isSaving && (
                              <span className="text-xs text-sky-600 dark:text-sky-400 flex items-center gap-1">
                                <i className="icon-loader-circle !text-[12px] animate-spin" />
                                Saving
                              </span>
                            )}
                            {field.default !== undefined && field.type !== 'logo' && (
                              <button
                                onClick={() => resetField(field.key, field.default)}
                                className="text-xs text-slate-400 hover:text-sky-600 px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                                title="Reset to default"
                              >
                                Reset
                              </button>
                            )}
                          </div>
                        </div>

                        {field.type === 'logo' ? (
                          <LogoManager
                            value={value}
                            base={base}
                            headers={headers}
                            onSaved={setFieldValue}
                          />
                        ) : field.type === 'boolean' ? (
                          <div className="flex items-center justify-between mt-3">
                            <span className="text-xs text-slate-500">
                              {value === true || value === 'true' ? 'Enabled' : 'Disabled'}
                            </span>
                            <button
                              onClick={() => updateField(field.key, !(value === true || value === 'true'), true)}
                              disabled={isSaving}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                value === true || value === 'true'
                                  ? 'bg-sky-500'
                                  : 'bg-slate-300 dark:bg-slate-600'
                              } disabled:opacity-50`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  value === true || value === 'true' ? 'translate-x-6' : 'translate-x-1'
                                }`}
                              />
                            </button>
                          </div>
                        ) : field.type === 'select' ? (
                          <select
                            value={value ?? ''}
                            onChange={(e) => updateField(field.key, e.target.value, true)}
                            className="w-full mt-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                          >
                            {field.options.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        ) : field.type === 'color' ? (
                          <div className="flex gap-2 items-center mt-2">
                            <input
                              type="color"
                              value={value || '#000000'}
                              onChange={(e) => updateField(field.key, e.target.value)}
                              className="w-12 h-10 rounded border border-slate-300 dark:border-slate-600 cursor-pointer"
                            />
                            <input
                              type="text"
                              value={value || ''}
                              onChange={(e) => updateField(field.key, e.target.value)}
                              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
                            />
                          </div>
                        ) : (
                          <input
                            type={field.type === 'number' ? 'number' : field.type}
                            value={value ?? ''}
                            min={field.min}
                            max={field.max}
                            onChange={(e) =>
                              updateField(
                                field.key,
                                field.type === 'number' ? Number(e.target.value) : e.target.value
                              )
                            }
                            className="w-full mt-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="max-w-3xl mx-auto text-center py-16">
              <i className="icon-settings !text-[48px] text-slate-300 dark:text-slate-600 mb-3 block mx-auto" />
              <p className="text-slate-500">Select a section from the sidebar</p>
            </div>
          )}
        </main>
      </div>

      {/* Custom setting modal */}
      {customModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setCustomModal(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 dark:border-slate-700"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Add Custom Setting</h3>
              <button onClick={() => setCustomModal(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
                <i className="icon-x !text-[18px]" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Key <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={customForm.key}
                  onChange={(e) => setCustomForm({ ...customForm, key: e.target.value })}
                  placeholder="namespace.key"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Type
                </label>
                <select
                  value={customForm.type}
                  onChange={(e) => setCustomForm({ ...customForm, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                >
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                  <option value="boolean">Boolean</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Value <span className="text-rose-500">*</span>
                </label>
                {customForm.type === 'boolean' ? (
                  <select
                    value={customForm.value}
                    onChange={(e) => setCustomForm({ ...customForm, value: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                  >
                    <option value="">Select...</option>
                    <option value="true">true</option>
                    <option value="false">false</option>
                  </select>
                ) : (
                  <input
                    type={customForm.type === 'number' ? 'number' : 'text'}
                    value={customForm.value}
                    onChange={(e) => setCustomForm({ ...customForm, value: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                  />
                )}
              </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2">
              <button
                onClick={() => setCustomModal(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={addCustomSetting}
                className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-sky-500 to-indigo-600 rounded-lg hover:shadow-lg"
              >
                Add setting
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}