import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';

// Settings grouped by section for a clean UI
const SECTIONS = [
  {
    title: 'Organization',
    icon: 'building-2',
    description: 'Basic information about YTGP',
    keys: [
      { key: 'org.name', label: 'Organization Name', type: 'text', default: 'Youth Transformation and Guidance Program' },
      { key: 'org.email', label: 'Public Contact Email', type: 'email', default: 'youthtransformationg@gmail.com' },
      { key: 'org.phone', label: 'Public Phone', type: 'tel', default: '+250 788 898 351' },
      { key: 'org.address', label: 'Public Address', type: 'text', default: 'Kigali, Rwanda' },
      { key: 'org.website', label: 'Website', type: 'url', default: 'www.youthtransformationandguidanceinitiatives.com' },
    ],
  },
  {
    title: 'Pilot Program',
    icon: 'graduation-cap',
    description: 'Configuration for the current pilot in Nyanza District',
    keys: [
      { key: 'pilot.location', label: 'Pilot Location', type: 'text', default: 'Nyanza District, Rwanda' },
      { key: 'pilot.schools_count', label: 'Number of Schools', type: 'number', default: 5 },
      { key: 'pilot.students_per_school', label: 'Students per School', type: 'number', default: 50 },
      { key: 'pilot.groups_per_school', label: 'Groups per School', type: 'number', default: 2 },
      { key: 'pilot.students_per_group', label: 'Students per Group', type: 'number', default: 25 },
      { key: 'pilot.duration_months', label: 'Pilot Duration (months)', type: 'number', default: 6 },
      { key: 'pilot.session_minutes', label: 'Session Length (minutes)', type: 'number', default: 90 },
    ],
  },
  {
    title: 'Branding',
    icon: 'palette',
    description: 'Visual identity of the public website',
    keys: [
      { key: 'branding.primary_color', label: 'Primary Color (hex)', type: 'text', default: '#0ea5e9' },
      { key: 'branding.secondary_color', label: 'Secondary Color (hex)', type: 'text', default: '#10b981' },
      { key: 'branding.slogan', label: 'Slogan', type: 'text', default: 'Transform the Mindset. Empower the Person. Change the Behaviour. Build the Future.' },
    ],
  },
  {
    title: 'Features',
    icon: 'toggle-right',
    description: 'Enable or disable application features',
    keys: [
      { key: 'features.registration_open', label: 'Public Registration Open', type: 'boolean', default: false },
      { key: 'features.donations_enabled', label: 'Donation Module Enabled', type: 'boolean', default: false },
      { key: 'features.newsletter_enabled', label: 'Newsletter Signup Enabled', type: 'boolean', default: false },
      { key: 'features.community_feed', label: 'Community Feed Enabled', type: 'boolean', default: false },
    ],
  },
  {
    title: 'Security',
    icon: 'shield',
    description: 'Account and access security',
    keys: [
      { key: 'security.max_login_attempts', label: 'Max Failed Login Attempts', type: 'number', default: 5 },
      { key: 'security.lockout_minutes', label: 'Account Lockout Duration (minutes)', type: 'number', default: 15 },
      { key: 'security.jwt_expiry_hours', label: 'Session Duration (hours)', type: 'number', default: 8 },
      { key: 'security.require_2fa', label: 'Require Two-Factor Auth', type: 'boolean', default: false },
    ],
  },
  {
    title: 'Notifications',
    icon: 'bell',
    description: 'Email and system notifications',
    keys: [
      { key: 'notifications.internal_email', label: 'Internal Notification Email', type: 'email', default: 'vincenthategekimana008@gmail.com' },
      { key: 'notifications.bcc_email', label: 'BCC Email', type: 'email', default: 'habumugishayasson5@gmail.com' },
      { key: 'notifications.daily_digest', label: 'Send Daily Digest', type: 'boolean', default: true },
      { key: 'notifications.contact_form_alerts', label: 'Alert on New Contact Message', type: 'boolean', default: true },
    ],
  },
];

export default function AdminSettings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState(null);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('ytgp_access_token');
  const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const load = () => {
    setLoading(true);
    fetch(`${base}/admin/settings`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((rows) => {
        const map = {};
        rows.forEach((r) => { map[r.key] = r.value; });
        setSettings(map);
      })
      .catch(() => setMessage('Failed to load settings'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const save = async (key, value) => {
    setSavingKey(key);
    try {
      const res = await fetch(`${base}/admin/settings/${encodeURIComponent(key)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ value }),
      });
      if (!res.ok) throw new Error();
      setMessage(`Saved ${key}`);
      setTimeout(() => setMessage(''), 2500);
    } catch {
      setMessage(`Failed to save ${key}`);
    } finally {
      setSavingKey(null);
    }
  };

  const getValue = (key, defaultVal) => {
    const v = settings[key];
    if (v === undefined || v === null) return defaultVal;
    return typeof v === 'object' && v !== null && 'value' in v ? v : v;
  };

  const setValue = (key, value) => {
    setSettings((s) => ({ ...s, [key]: value }));
  };

  return (
    <AdminLayout>
      <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Configure YTGP application behavior</p>
        </div>
        {message && (
          <div className="text-sm text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg">{message}</div>
        )}
      </header>

      <main className="flex-1 p-6 overflow-auto bg-gray-50 dark:bg-slate-900">
        {loading ? (
          <div className="text-gray-500">Loading settings...</div>
        ) : (
          <div className="max-w-5xl space-y-6">
            {SECTIONS.map((section) => (
              <div key={section.title} className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-900/20 text-sky-600 flex items-center justify-center">
                    <i className={`lucide lucide-${section.icon} text-lg`} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{section.title}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{section.description}</p>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  {section.keys.map((field) => {
                    const value = getValue(field.key, field.default);
                    const isSaving = savingKey === field.key;

                    if (field.type === 'boolean') {
                      const checked = value === true || value === 'true';
                      return (
                        <div key={field.key} className="flex items-center justify-between py-2">
                          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{field.label}</label>
                          <button
                            type="button"
                            onClick={() => { setValue(field.key, !checked); save(field.key, !checked); }}
                            disabled={isSaving}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? 'bg-sky-500' : 'bg-gray-300 dark:bg-slate-600'}`}
                          >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
                          </button>
                        </div>
                      );
                    }

                    return (
                      <div key={field.key}>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          {field.label}
                          {isSaving && <span className="text-xs text-gray-400 ml-2">saving...</span>}
                        </label>
                        <div className="flex gap-2">
                          <input
                            type={field.type === 'number' ? 'number' : field.type}
                            value={value ?? ''}
                            onChange={(e) => setValue(field.key, field.type === 'number' ? Number(e.target.value) : e.target.value)}
                            className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-gray-900 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => save(field.key, value)}
                            disabled={isSaving}
                            className="px-4 py-2 bg-sky-500 text-white rounded-lg text-sm font-semibold hover:bg-sky-600 disabled:opacity-50"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </AdminLayout>
  );
}