import { getApiBase } from '../../services/apiConfig.js';
import { resolveAssetUrl } from '../../services/branding.js';
import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import { WorkspaceHeader, CommandBar, EmptyState } from '../../components/admin/Workspace';

const SOCIAL_PLATFORMS = [
  { key: 'facebook', label: 'Facebook', icon: 'facebook' },
  { key: 'instagram', label: 'Instagram', icon: 'instagram' },
  { key: 'linkedin', label: 'LinkedIn', icon: 'linkedin' },
  { key: 'x', label: 'X (Twitter)', icon: 'twitter' },
  { key: 'youtube', label: 'YouTube', icon: 'youtube' },
  { key: 'tiktok', label: 'TikTok', icon: 'music-2' },
  { key: 'whatsapp', label: 'WhatsApp', icon: 'message-circle' },
  { key: 'telegram', label: 'Telegram', icon: 'send' },
  { key: 'website', label: 'Personal Website', icon: 'globe' },
  { key: 'other', label: 'Other', icon: 'link' },
];

const STEPS = [
  { key: 'basic', label: 'Basic Info', icon: 'user' },
  { key: 'contact', label: 'Contact', icon: 'mail' },
  { key: 'role', label: 'YTGI Role', icon: 'briefcase' },
  { key: 'publish', label: 'Publishing', icon: 'settings' },
  { key: 'nested', label: 'Details', icon: 'layers' },
];

// Nationalities with flags (50+ common countries incl. Rwanda & diaspora)
const NATIONALITIES = [
  { code: 'RW', name: 'Rwandan', flag: '🇷🇼' },
  { code: 'BI', name: 'Burundian', flag: '🇧🇮' },
  { code: 'UG', name: 'Ugandan', flag: '🇺🇬' },
  { code: 'TZ', name: 'Tanzanian', flag: '🇹🇿' },
  { code: 'KE', name: 'Kenyan', flag: '🇰🇪' },
  { code: 'CD', name: 'Congolese (DRC)', flag: '🇨🇩' },
  { code: 'CG', name: 'Congolese (Rep.)', flag: '🇨🇬' },
  { code: 'SS', name: 'South Sudanese', flag: '🇸🇸' },
  { code: 'ET', name: 'Ethiopian', flag: '🇪🇹' },
  { code: 'SO', name: 'Somali', flag: '🇸🇴' },
  { code: 'EG', name: 'Egyptian', flag: '🇪🇬' },
  { code: 'ZA', name: 'South African', flag: '🇿🇦' },
  { code: 'NG', name: 'Nigerian', flag: '🇳🇬' },
  { code: 'GH', name: 'Ghanaian', flag: '🇬🇭' },
  { code: 'US', name: 'American', flag: '🇺🇸' },
  { code: 'GB', name: 'British', flag: '🇬🇧' },
  { code: 'CA', name: 'Canadian', flag: '🇨🇦' },
  { code: 'FR', name: 'French', flag: '🇫🇷' },
  { code: 'DE', name: 'German', flag: '🇩🇪' },
  { code: 'BE', name: 'Belgian', flag: '🇧🇪' },
  { code: 'NL', name: 'Dutch', flag: '🇳🇱' },
  { code: 'CH', name: 'Swiss', flag: '🇨🇭' },
  { code: 'SE', name: 'Swedish', flag: '🇸🇪' },
  { code: 'NO', name: 'Norwegian', flag: '🇳🇴' },
  { code: 'DK', name: 'Danish', flag: '🇩🇰' },
  { code: 'IT', name: 'Italian', flag: '🇮🇹' },
  { code: 'ES', name: 'Spanish', flag: '🇪🇸' },
  { code: 'PT', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'IN', name: 'Indian', flag: '🇮🇳' },
  { code: 'CN', name: 'Chinese', flag: '🇨🇳' },
  { code: 'JP', name: 'Japanese', flag: '🇯🇵' },
  { code: 'KR', name: 'South Korean', flag: '🇰🇷' },
  { code: 'AE', name: 'Emirati', flag: '🇦🇪' },
  { code: 'SA', name: 'Saudi', flag: '🇸🇦' },
  { code: 'TR', name: 'Turkish', flag: '🇹🇷' },
  { code: 'AU', name: 'Australian', flag: '🇦🇺' },
  { code: 'BR', name: 'Brazilian', flag: '🇧🇷' },
  { code: 'MX', name: 'Mexican', flag: '🇲🇽' },
  { code: 'OT', name: 'Other', flag: '🌍' },
];

// Country dial codes (subset focused on Africa + common diaspora)
const COUNTRY_CODES = [
  { code: '+250', country: 'Rwanda', flag: '🇷🇼' },
  { code: '+257', country: 'Burundi', flag: '🇧🇮' },
  { code: '+256', country: 'Uganda', flag: '🇺🇬' },
  { code: '+255', country: 'Tanzania', flag: '🇹🇿' },
  { code: '+254', country: 'Kenya', flag: '🇰🇪' },
  { code: '+243', country: 'DR Congo', flag: '🇨🇩' },
  { code: '+242', country: 'Congo', flag: '🇨🇬' },
  { code: '+211', country: 'South Sudan', flag: '🇸🇸' },
  { code: '+251', country: 'Ethiopia', flag: '🇪🇹' },
  { code: '+252', country: 'Somalia', flag: '🇸🇴' },
  { code: '+20',  country: 'Egypt', flag: '🇪🇬' },
  { code: '+27',  country: 'South Africa', flag: '🇿🇦' },
  { code: '+234', country: 'Nigeria', flag: '🇳🇬' },
  { code: '+233', country: 'Ghana', flag: '🇬🇭' },
  { code: '+1',   country: 'USA/Canada', flag: '🇺🇸' },
  { code: '+44',  country: 'UK', flag: '🇬🇧' },
  { code: '+33',  country: 'France', flag: '🇫🇷' },
  { code: '+49',  country: 'Germany', flag: '🇩🇪' },
  { code: '+32',  country: 'Belgium', flag: '🇧🇪' },
  { code: '+31',  country: 'Netherlands', flag: '🇳🇱' },
  { code: '+41',  country: 'Switzerland', flag: '🇨🇭' },
  { code: '+46',  country: 'Sweden', flag: '🇸🇪' },
  { code: '+47',  country: 'Norway', flag: '🇳🇴' },
  { code: '+45',  country: 'Denmark', flag: '🇩🇰' },
  { code: '+39',  country: 'Italy', flag: '🇮🇹' },
  { code: '+34',  country: 'Spain', flag: '🇪🇸' },
  { code: '+351', country: 'Portugal', flag: '🇵🇹' },
  { code: '+91',  country: 'India', flag: '🇮🇳' },
  { code: '+86',  country: 'China', flag: '🇨🇳' },
  { code: '+81',  country: 'Japan', flag: '🇯🇵' },
  { code: '+82',  country: 'South Korea', flag: '🇰🇷' },
  { code: '+971', country: 'UAE', flag: '🇦🇪' },
  { code: '+966', country: 'Saudi Arabia', flag: '🇸🇦' },
  { code: '+90',  country: 'Turkey', flag: '🇹🇷' },
  { code: '+61',  country: 'Australia', flag: '🇦🇺' },
  { code: '+55',  country: 'Brazil', flag: '🇧🇷' },
  { code: '+52',  country: 'Mexico', flag: '🇲🇽' },
];

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed bottom-6 right-6 px-5 py-3 rounded-xl shadow-2xl text-white font-medium flex items-center gap-2 z-[70] animate-slide-in max-w-md ${
        type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'
      }`}
    >
      <i className={`icon-${type === 'success' ? 'check-circle' : 'alert-circle'} !text-[18px] shrink-0`} />
      <span className="flex-1">{message}</span>
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100 shrink-0">
        <i className="icon-x !text-[16px]" />
      </button>
    </div>
  );
}

// Split a phone into country code + number
function splitPhone(fullPhone) {
  if (!fullPhone) return { code: '+250', number: '' };
  const sorted = [...COUNTRY_CODES].sort((a, b) => b.code.length - a.code.length);
  for (const cc of sorted) {
    if (fullPhone.startsWith(cc.code)) {
      return { code: cc.code, number: fullPhone.slice(cc.code.length).trim() };
    }
  }
  return { code: '+250', number: fullPhone };
}

export default function AdminCoFounders() {
  const [coFounders, setCoFounders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editModal, setEditModal] = useState(null);
  const [currentStep, setCurrentStep] = useState('basic');
  const [form, setForm] = useState({});
  const [phoneCode, setPhoneCode] = useState('+250');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState(null);

  const [education, setEducation] = useState([]);
  const [experience, setExperience] = useState([]);
  const [skills, setSkills] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [socialLinks, setSocialLinks] = useState([]);
  const [nestedModal, setNestedModal] = useState(null);
  const [photoUploading, setPhotoUploading] = useState(false);

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('ytgi_user') || '{}');
  const isSuperAdmin = !!user.roles?.includes('SUPER_ADMIN');
  const token = localStorage.getItem('ytgi_access_token');
  const base = getApiBase();
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const showToast = useCallback((message, type = 'success') => setToast({ message, type }), []);

  const load = useCallback(() => {
    if (!isSuperAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);

    fetch(`${base}/admin/co-founders?${params}`, {
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((d) => setCoFounders(Array.isArray(d) ? d : []))
      .catch(() => showToast('Failed to load co-founders', 'error'))
      .finally(() => setLoading(false));
  }, [base, token, isSuperAdmin, search, showToast]);

  useEffect(() => {
    if (!token) {
      navigate('/login', { replace: true });
      return;
    }
    let active = true;
    Promise.resolve().then(() => {
      if (active) load();
    });
    return () => {
      active = false;
    };
  }, [token, navigate, load]);

  const loadFullProfile = async (id) => {
    const res = await fetch(`${base}/admin/co-founders/${id}`, { headers });
    const data = await res.json();
    setForm(data);
    const phone = splitPhone(data.contact_phone);
    setPhoneCode(phone.code);
    setPhoneNumber(phone.number);
    setEducation(data.education || []);
    setExperience(data.experience || []);
    setSkills(data.skills || []);
    setAchievements(data.achievements || []);
    setGallery(data.gallery || []);
    setSocialLinks(data.social_links || []);
  };

  const openNew = () => {
    setForm({
      full_name: '',
      display_name: '',
      professional_title: '',
      current_position: '',
      professional_headline: '',
      short_bio: '',
      full_bio: '',
      role_in_founding: '',
      current_responsibilities: '',
      leadership_experience: '',
      vision: '',
      personal_statement: '',
      contact_email: '',
      contact_phone: '',
      personal_website: '',
      profile_photo: '',
      alt_photo: '',
      nationality: 'Rwandan',
      languages: [],
      interests: [],
      expertise: [],
      status: 'DRAFT',
      visibility: 'PUBLIC',
      is_featured: false,
      show_dob_publicly: false,
      show_contact_publicly: false,
      display_order: 0,
    });
    setPhoneCode('+250');
    setPhoneNumber('');
    setEducation([]);
    setExperience([]);
    setSkills([]);
    setAchievements([]);
    setGallery([]);
    setSocialLinks([]);
    setFormError('');
    setCurrentStep('basic');
    setEditModal('new');
  };

  const openEdit = async (co) => {
    await loadFullProfile(co.id);
    setCurrentStep('basic');
    setEditModal({ co });
  };

  // Upload a portrait via the existing Gofile-backed storage integration.
  const uploadPhoto = async (file) => {
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      showToast('Only JPG, PNG, WEBP, or GIF images are allowed.', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast('The image must be 10 MB or smaller.', 'error');
      return;
    }
    setPhotoUploading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('category', 'CO_FOUNDERS');
      form.append('fileTitle', file.name);
      const res = await fetch(`${base}/admin/storage/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Upload failed (HTTP ${res.status})`);
      const url = data.imageUrl;
      if (!url) {
        throw new Error('Upload completed but no direct image link was returned. Paste an image URL instead.');
      }
      setForm((prev) => ({ ...prev, profile_photo: url }));
      showToast('Photo uploaded — save the profile to apply it.');
    } catch (err) {
      showToast(err.message || 'Photo upload failed', 'error');
    } finally {
      setPhotoUploading(false);
    }
  };

  // ─────────────────────────────────────────────────────────────
  // saveCoFounder — full error surfacing
  // ─────────────────────────────────────────────────────────────
  const saveCoFounder = async (e) => {
    if (e) e.preventDefault();
    setFormError('');

    if (!form.full_name || !form.full_name.trim()) {
      setFormError('Full name is required');
      setCurrentStep('basic');
      return;
    }

    setSaving(true);
    try {
      const isNew = editModal === 'new';
      const url = isNew ? `${base}/admin/co-founders` : `${base}/admin/co-founders/${form.id}`;
      const method = isNew ? 'POST' : 'PATCH';

      // Combine phone
      const fullPhone = phoneNumber.trim()
        ? `${phoneCode}${phoneNumber.replace(/^0+/, '').trim()}`
        : null;

      const payload = {
        full_name: form.full_name.trim(),
        display_name: form.display_name || null,
        professional_title: form.professional_title || null,
        current_position: form.current_position || null,
        professional_headline: form.professional_headline || null,
        short_bio: form.short_bio || null,
        full_bio: form.full_bio || null,
        profile_photo: form.profile_photo || null,
        alt_photo: form.alt_photo || null,
        nationality: form.nationality || null,
        contact_email: form.contact_email || null,
        contact_phone: fullPhone,
        personal_website: form.personal_website || null,
        role_in_founding: form.role_in_founding || null,
        current_responsibilities: form.current_responsibilities || null,
        leadership_experience: form.leadership_experience || null,
        vision: form.vision || null,
        personal_statement: form.personal_statement || null,
        show_dob_publicly: !!form.show_dob_publicly,
        show_contact_publicly: !!form.show_contact_publicly,
        is_featured: !!form.is_featured,
        status: form.status || 'DRAFT',
        visibility: form.visibility || 'PUBLIC',
        display_order: Number(form.display_order) || 0,
        languages: Array.isArray(form.languages) ? form.languages : [],
        interests: Array.isArray(form.interests) ? form.interests : [],
        expertise: Array.isArray(form.expertise) ? form.expertise : [],
      };

      const res = await fetch(url, { method, headers, body: JSON.stringify(payload) });
      const data = await res.json();

      if (!res.ok) {
        const errorMsg = data.error || data.message || `Save failed (HTTP ${res.status})`;
        setFormError(errorMsg);
        showToast(errorMsg, 'error');
        return;
      }

      if (isNew) {
        await loadFullProfile(data.id);
        setEditModal({ co: data });
        showToast('Co-founder created — now add details');
      } else {
        await loadFullProfile(data.id);
        showToast('Profile saved');
      }
      load();
    } catch (err) {
      setFormError(`Network error: ${err.message}`);
      showToast('Network error', 'error');
    } finally {
      setSaving(false);
    }
  };

  const publishToggle = async (co) => {
    const newStatus = co.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    const res = await fetch(`${base}/admin/co-founders/${co.id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      showToast(newStatus === 'PUBLISHED' ? 'Published' : 'Moved to draft');
      load();
    } else {
      showToast('Failed to update', 'error');
    }
  };

  const deleteCoFounder = async (co) => {
    if (!confirm(`Delete "${co.full_name}"? This cannot be undone.`)) return;
    const res = await fetch(`${base}/admin/co-founders/${co.id}`, { method: 'DELETE', headers });
    if (!res.ok) {
      showToast('Delete failed', 'error');
      return;
    }
    showToast('Deleted');
    load();
  };

  const addNested = async (type, data) => {
    if (!form.id) return;
    const endpoints = {
      education: 'education',
      experience: 'experience',
      skills: 'skills',
      achievements: 'achievements',
      gallery: 'gallery',
      social_links: 'social-links',
    };
    const res = await fetch(`${base}/admin/co-founders/${form.id}/${endpoints[type]}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      showToast(err.error || 'Failed to add', 'error');
      return;
    }
    const created = await res.json();
    if (type === 'education') setEducation([...education, created]);
    if (type === 'experience') setExperience([...experience, created]);
    if (type === 'skills') setSkills([...skills, created]);
    if (type === 'achievements') setAchievements([...achievements, created]);
    if (type === 'gallery') setGallery([...gallery, created]);
    if (type === 'social_links') setSocialLinks([...socialLinks, created]);
    setNestedModal(null);
    showToast('Added successfully');
  };

  const removeNested = async (type, id) => {
    if (!confirm('Remove this item?')) return;
    const endpoints = {
      education: 'education',
      experience: 'experience',
      skills: 'skills',
      achievements: 'achievements',
      gallery: 'gallery',
      social_links: 'social-links',
    };
    await fetch(`${base}/admin/co-founders/${form.id}/${endpoints[type]}/${id}`, {
      method: 'DELETE',
      headers,
    });
    if (type === 'education') setEducation(education.filter((x) => x.id !== id));
    if (type === 'experience') setExperience(experience.filter((x) => x.id !== id));
    if (type === 'skills') setSkills(skills.filter((x) => x.id !== id));
    if (type === 'achievements') setAchievements(achievements.filter((x) => x.id !== id));
    if (type === 'gallery') setGallery(gallery.filter((x) => x.id !== id));
    if (type === 'social_links') setSocialLinks(socialLinks.filter((x) => x.id !== id));
    showToast('Removed');
  };

  const filtered = coFounders.filter((c) => {
    if (statusFilter && c.status !== statusFilter) return false;
    return true;
  });

  const stepIdx = STEPS.findIndex((s) => s.key === currentStep);
  const prevStep = () => setCurrentStep(STEPS[Math.max(0, stepIdx - 1)].key);
  const nextStep = () => setCurrentStep(STEPS[Math.min(STEPS.length - 1, stepIdx + 1)].key);

  if (!isSuperAdmin) {
    return (
      <AdminLayout>
        <main className="p-8 max-w-xl mx-auto">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8 text-center shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              Super Admin access required
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
              Only Super Admins can create, edit, publish, or delete co-founder profiles.
            </p>
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700"
            >
              Back to Dashboard
            </Link>
          </div>
        </main>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <WorkspaceHeader
        title="Co-Founders"
        description="Manage co-founder profiles, achievements, and social links"
        breadcrumb={[{ label: 'Admin', href: '/admin' }, { label: 'Co-Founders' }]}
        actions={
          <button
            onClick={openNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 text-white text-sm font-semibold hover:shadow-lg transition"
          >
            <i className="icon-plus !text-[16px]" />
            New Co-Founder
          </button>
        }
      />

      <CommandBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search co-founders..."
        filters={[
          {
            key: 'status',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: '', label: 'All statuses' },
              { value: 'DRAFT', label: 'Drafts' },
              { value: 'PUBLISHED', label: 'Published' },
            ],
          },
        ]}
      />

      <main className="flex-1 p-6 overflow-auto bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {loading ? (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl border h-80 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl border">
            <EmptyState
              icon="users"
              title={search ? 'No co-founders match' : 'No co-founders yet'}
              description="Add your first co-founder profile."
              action={
                <button
                  onClick={openNew}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 text-white text-sm font-semibold"
                >
                  <i className="icon-plus !text-[16px]" />
                  Add Co-Founder
                </button>
              }
            />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((c) => (
              <div
                key={c.id}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-lg transition overflow-hidden"
              >
                <div className="h-44 bg-gradient-to-br from-amber-500 to-orange-600 relative overflow-hidden">
                  {resolveAssetUrl(c.profile_photo) ? (
                    <img src={resolveAssetUrl(c.profile_photo)} alt={c.full_name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-white text-5xl font-bold opacity-40">
                        {c.full_name?.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                      </span>
                    </div>
                  )}
                  {c.is_featured && (
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-white/95 text-amber-700 text-xs font-bold shadow">FEATURED</span>
                  )}
                  <div className="absolute top-3 left-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold shadow ${
                        c.status === 'PUBLISHED' ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-white'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white truncate">{c.full_name}</h3>
                  <p className="text-xs text-slate-500 truncate mb-3">{c.current_position || c.professional_title || '—'}</p>
                  <div className="grid grid-cols-3 gap-1 text-center mb-3 py-2 border-y border-slate-100 dark:border-slate-700">
                    <div>
                      <div className="text-base font-bold text-amber-600">{c._count?.education || 0}</div>
                      <div className="text-[10px] text-slate-500 uppercase">Education</div>
                    </div>
                    <div>
                      <div className="text-base font-bold text-amber-600">{c._count?.experience || 0}</div>
                      <div className="text-[10px] text-slate-500 uppercase">Experience</div>
                    </div>
                    <div>
                      <div className="text-base font-bold text-amber-600">{c._count?.social_links || 0}</div>
                      <div className="text-[10px] text-slate-500 uppercase">Links</div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(c)} className="flex-1 text-xs py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 font-medium">Edit</button>
                    <button onClick={() => publishToggle(c)} className={`flex-1 text-xs py-1.5 rounded-lg font-medium ${c.status === 'PUBLISHED' ? 'bg-amber-50 text-amber-700 hover:bg-amber-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}>
                      {c.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                    </button>
                    <button onClick={() => deleteCoFounder(c)} className="px-2 py-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100">
                      <i className="icon-trash-2 !text-[14px]" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Edit Modal */}
      {editModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setEditModal(null)}>
          <div onClick={(e) => e.stopPropagation()} className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col border border-slate-200 dark:border-slate-700">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                  {editModal === 'new' ? 'New Co-Founder' : form.full_name || 'Edit'}
                </h3>
                {editModal !== 'new' && <p className="text-xs text-slate-500 mt-0.5">Slug: {form.slug}</p>}
              </div>
              <button onClick={() => setEditModal(null)} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
                <i className="icon-x !text-[18px]" />
              </button>
            </div>

            <div className="px-6 pt-4 shrink-0 border-b border-slate-100 dark:border-slate-700">
              <div className="flex gap-1 overflow-x-auto">
                {STEPS.map((step, idx) => {
                  const active = currentStep === step.key;
                  const disabled = step.key === 'nested' && !form.id;
                  return (
                    <button
                      key={step.key}
                      onClick={() => !disabled && setCurrentStep(step.key)}
                      disabled={disabled}
                      className={`flex items-center gap-2 px-3 py-2 rounded-t-lg text-sm font-medium whitespace-nowrap transition-colors ${
                        active ? 'text-amber-600 border-b-2 border-amber-500 -mb-px' : disabled ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${active ? 'bg-amber-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'}`}>{idx + 1}</span>
                      <span className="hidden sm:inline">{step.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {formError && (
              <div className="mx-6 mt-3 p-3 rounded-lg bg-rose-50 dark:bg-rose-900/20 border border-rose-200 text-sm text-rose-700 flex items-start gap-2">
                <i className="icon-alert-circle !text-[16px] shrink-0 mt-0.5" />
                {formError}
              </div>
            )}

            <form onSubmit={saveCoFounder} className="flex-1 overflow-y-auto p-6">
              {currentStep === 'basic' && (
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Basic Information</h4>
                  <div className="grid md:grid-cols-2 gap-3">
                    <Input label="Full Name *" value={form.full_name} onChange={(v) => setForm({ ...form, full_name: v })} required />
                    <Input label="Display Name" value={form.display_name} onChange={(v) => setForm({ ...form, display_name: v })} />
                    <Input label="Professional Title" value={form.professional_title} onChange={(v) => setForm({ ...form, professional_title: v })} />
                    <Input label="Current Position in YTGI" value={form.current_position} onChange={(v) => setForm({ ...form, current_position: v })} />
                    <Input label="Alternative Photo URL" value={form.alt_photo} onChange={(v) => setForm({ ...form, alt_photo: v })} />
                  </div>

                  {/* Profile photo: upload via existing Gofile storage or paste a URL */}
                  <div className="grid md:grid-cols-[112px_1fr] gap-4 items-start p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40">
                    <div className="w-28 h-28 rounded-xl overflow-hidden bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold">
                      {resolveAssetUrl(form.profile_photo) ? (
                        <img
                          src={resolveAssetUrl(form.profile_photo)}
                          alt={form.full_name || 'Profile preview'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        (form.full_name || 'YT').slice(0, 1).toUpperCase()
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Profile Photo
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <label className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500 text-white text-sm font-semibold cursor-pointer hover:bg-amber-600 transition ${photoUploading ? 'opacity-60 pointer-events-none' : ''}`}>
                          <i className="icon-upload !text-[16px]" />
                          {photoUploading ? 'Uploading…' : 'Upload Photo'}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="hidden"
                            disabled={photoUploading}
                            onChange={(e) => {
                              uploadPhoto(e.target.files?.[0]);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        {resolveAssetUrl(form.profile_photo) && (
                          <button
                            type="button"
                            onClick={() => setForm({ ...form, profile_photo: '' })}
                            className="px-3 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-300 dark:hover:bg-slate-600"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <Input
                        label="Or paste an image URL"
                        value={form.profile_photo}
                        onChange={(v) => setForm({ ...form, profile_photo: v })}
                        placeholder="https://…"
                      />
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        JPG, PNG, WEBP, or GIF up to 10 MB. Uploads use the YTGI Gofile storage integration.
                      </p>
                    </div>
                  </div>

                  {/* Nationality dropdown */}
                  <div>
                    <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                      Nationality
                    </label>
                    <select
                      value={form.nationality || ''}
                      onChange={(e) => setForm({ ...form, nationality: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="">Select nationality...</option>
                      {NATIONALITIES.map((n) => (
                        <option key={n.code} value={n.name}>{n.flag} {n.name}</option>
                      ))}
                    </select>
                  </div>

                  <Textarea label="Professional Headline" value={form.professional_headline} onChange={(v) => setForm({ ...form, professional_headline: v })} rows={2} max={500} />
                  <div className="grid md:grid-cols-2 gap-3">
                    <Textarea label="Short Bio" value={form.short_bio} onChange={(v) => setForm({ ...form, short_bio: v })} rows={4} />
                    <Textarea label="Full Bio" value={form.full_bio} onChange={(v) => setForm({ ...form, full_bio: v })} rows={4} />
                  </div>
                </div>
              )}

              {currentStep === 'contact' && (
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Contact Information</h4>
                  <div className="grid md:grid-cols-2 gap-3">
                    <Input label="Contact Email" value={form.contact_email} onChange={(v) => setForm({ ...form, contact_email: v })} type="email" />
                    <Input label="Personal Website" value={form.personal_website} onChange={(v) => setForm({ ...form, personal_website: v })} type="url" />
                  </div>

                  {/* Phone with country code dropdown */}
                  <div>
                    <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">
                      Contact Phone
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={phoneCode}
                        onChange={(e) => setPhoneCode(e.target.value)}
                        className="w-40 px-2 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                      >
                        {COUNTRY_CODES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.flag} {c.code} {c.country}
                          </option>
                        ))}
                      </select>
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/[^\d\s-]/g, ''))}
                        placeholder="788 898 351"
                        className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                    {phoneNumber && (
                      <p className="text-xs text-slate-500 mt-1">
                        Will be saved as: <strong>{phoneCode}{phoneNumber.replace(/^0+/, '')}</strong>
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-700">
                    <h5 className="text-xs font-bold text-slate-500 uppercase mb-3">Privacy</h5>
                    <label className="flex items-center gap-2 text-sm mb-2">
                      <input type="checkbox" checked={!!form.show_contact_publicly} onChange={(e) => setForm({ ...form, show_contact_publicly: e.target.checked })} />
                      Show contact info publicly
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={!!form.show_dob_publicly} onChange={(e) => setForm({ ...form, show_dob_publicly: e.target.checked })} />
                      Show date of birth publicly
                    </label>
                  </div>
                </div>
              )}

              {currentStep === 'role' && (
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">YTGI Role & Vision</h4>
                  <Textarea label="Role in founding YTGI" value={form.role_in_founding} onChange={(v) => setForm({ ...form, role_in_founding: v })} rows={3} />
                  <Textarea label="Current Responsibilities" value={form.current_responsibilities} onChange={(v) => setForm({ ...form, current_responsibilities: v })} rows={3} />
                  <Textarea label="Leadership Experience" value={form.leadership_experience} onChange={(v) => setForm({ ...form, leadership_experience: v })} rows={3} />
                  <Textarea label="Personal Vision" value={form.vision} onChange={(v) => setForm({ ...form, vision: v })} rows={3} />
                  <Textarea label="Personal Statement" value={form.personal_statement} onChange={(v) => setForm({ ...form, personal_statement: v })} rows={3} />
                </div>
              )}

              {currentStep === 'publish' && (
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Publishing</h4>
                  <div className="grid md:grid-cols-3 gap-3">
                    <Select label="Status" value={form.status} onChange={(v) => setForm({ ...form, status: v })} options={[{ value: 'DRAFT', label: 'Draft' }, { value: 'PUBLISHED', label: 'Published' }, { value: 'ARCHIVED', label: 'Archived' }]} />
                    <Select label="Visibility" value={form.visibility} onChange={(v) => setForm({ ...form, visibility: v })} options={[{ value: 'PUBLIC', label: 'Public' }, { value: 'PRIVATE', label: 'Private' }]} />
                    <Input label="Display Order" type="number" value={form.display_order} onChange={(v) => setForm({ ...form, display_order: Number(v) })} />
                  </div>
                  <label className="flex items-center gap-2 text-sm pt-3">
                    <input type="checkbox" checked={!!form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
                    <span className="font-medium">⭐ Featured co-founder (shows first on public page)</span>
                  </label>
                </div>
              )}

              {currentStep === 'nested' && form.id && (
                <div className="space-y-5">
                  <NestedSection title="Education" icon="graduation-cap" items={education} onAdd={() => setNestedModal({ type: 'education' })} onRemove={(id) => removeNested('education', id)}
                    renderItem={(e) => (
                      <>
                        <div className="font-medium text-sm">{e.institution}</div>
                        <div className="text-xs text-slate-500">{e.qualification || '—'} {e.field_of_study && `· ${e.field_of_study}`}</div>
                      </>
                    )} />

                  <NestedSection title="Professional Experience" icon="briefcase" items={experience} onAdd={() => setNestedModal({ type: 'experience' })} onRemove={(id) => removeNested('experience', id)}
                    renderItem={(e) => (
                      <>
                        <div className="font-medium text-sm">{e.position} at {e.organization}</div>
                        <div className="text-xs text-slate-500">{e.is_current ? 'Current' : e.start_date ? new Date(e.start_date).getFullYear() : ''}</div>
                      </>
                    )} />

                  <NestedSection title="Skills" icon="sparkles" items={skills} onAdd={() => setNestedModal({ type: 'skills' })} onRemove={(id) => removeNested('skills', id)}
                    renderItem={(s) => <div className="text-sm">{s.name} {s.category && <span className="text-xs text-slate-500">({s.category})</span>}</div>} />

                  <NestedSection title="Achievements" icon="award" items={achievements} onAdd={() => setNestedModal({ type: 'achievements' })} onRemove={(id) => removeNested('achievements', id)}
                    renderItem={(a) => (
                      <>
                        <div className="font-medium text-sm">{a.title}</div>
                        <div className="text-xs text-slate-500">{a.year || ''} {a.category && `· ${a.category}`}</div>
                      </>
                    )} />

                  <NestedSection title="Gallery" icon="image" items={gallery} onAdd={() => setNestedModal({ type: 'gallery' })} onRemove={(id) => removeNested('gallery', id)}
                    renderItem={(g) => (
                      <>
                        <img src={g.media_url} alt="" className="w-full h-16 object-cover rounded mb-1" />
                        <div className="text-xs truncate">{g.caption || g.media_url}</div>
                      </>
                    )} grid />

                  <NestedSection title="Social Media Links" icon="share-2" items={socialLinks} onAdd={() => setNestedModal({ type: 'social_links' })} onRemove={(id) => removeNested('social_links', id)}
                    renderItem={(link) => (
                      <div className="flex items-center gap-2">
                        <i className={`icon-${SOCIAL_PLATFORMS.find((p) => p.key === link.platform)?.icon || 'link'} !text-[14px] text-amber-600`} />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium capitalize">{link.platform}</div>
                          <a href={link.profile_url} target="_blank" rel="noopener noreferrer" className="text-xs text-sky-600 hover:underline truncate block">{link.profile_url}</a>
                        </div>
                      </div>
                    )} />
                </div>
              )}
            </form>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between shrink-0 bg-slate-50 dark:bg-slate-900/50">
              <div className="text-xs text-slate-500">Step {stepIdx + 1} of {STEPS.length}</div>
              <div className="flex gap-2">
                {stepIdx > 0 && (
                  <button type="button" onClick={prevStep} className="px-4 py-2 text-sm font-medium rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">← Back</button>
                )}
                {stepIdx < STEPS.length - 1 && (
                  <button type="button" onClick={nextStep} className="px-4 py-2 text-sm font-medium rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300">Next →</button>
                )}
                <button
                  type="button"
                  onClick={saveCoFounder}
                  disabled={saving}
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:shadow-lg disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editModal === 'new' ? 'Create' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {nestedModal && (
        <NestedModal
          type={nestedModal.type}
          onSave={(data) => addNested(nestedModal.type, data)}
          onClose={() => setNestedModal(null)}
        />
      )}
    </AdminLayout>
  );
}

function Input({ label, value, onChange, type = 'text', required }) {
  return (
    <div>
      <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">{label}</label>
      <input type={type} value={value || ''} onChange={(e) => onChange(e.target.value)} required={required}
        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
    </div>
  );
}

function Textarea({ label, value, onChange, rows = 3, max }) {
  const len = (value || '').length;
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">{label}</label>
        {max && <span className={`text-[10px] ${len > max ? 'text-rose-500' : 'text-slate-400'}`}>{len}/{max}</span>}
      </div>
      <textarea rows={rows} value={value || ''} onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-y" />
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div>
      <label className="block text-xs font-semibold mb-1 text-slate-700 dark:text-slate-300">{label}</label>
      <select value={value || ''} onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function NestedSection({ title, icon, items, onAdd, onRemove, renderItem, grid }) {
  return (
    <section className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <i className={`icon-${icon} !text-[16px] text-amber-600`} />
          <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
            {title} <span className="text-slate-400 font-normal">({items.length})</span>
          </h4>
        </div>
        <button type="button" onClick={onAdd} className="text-xs font-semibold text-amber-600 hover:underline inline-flex items-center gap-1">
          <i className="icon-plus !text-[12px]" /> Add
        </button>
      </div>
      <div className="p-4">
        {items.length === 0 ? (
          <p className="text-xs text-slate-400 italic text-center py-2">No {title.toLowerCase()} added</p>
        ) : (
          <div className={grid ? 'grid grid-cols-2 md:grid-cols-3 gap-2' : 'space-y-2'}>
            {items.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-900/30">
                <div className="flex-1 min-w-0">{renderItem(item)}</div>
                <button type="button" onClick={() => onRemove(item.id)} className="text-rose-500 hover:bg-rose-50 rounded p-1 shrink-0">
                  <i className="icon-x !text-[14px]" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function NestedModal({ type, onSave, onClose }) {
  const [form, setForm] = useState({});
  const [error, setError] = useState('');

  const fields = {
    education: [
      { key: 'institution', label: 'Institution', required: true },
      { key: 'qualification', label: 'Qualification' },
      { key: 'field_of_study', label: 'Field of Study' },
      { key: 'education_level', label: 'Level (Certificate/Diploma/Degree/Masters/PhD)' },
      { key: 'start_year', label: 'Start Year', type: 'number' },
      { key: 'completion_year', label: 'Completion Year', type: 'number' },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
    experience: [
      { key: 'organization', label: 'Organization', required: true },
      { key: 'position', label: 'Position' },
      { key: 'employment_type', label: 'Type (Full-time/Part-time/Volunteer)' },
      { key: 'start_date', label: 'Start Date', type: 'date' },
      { key: 'end_date', label: 'End Date', type: 'date' },
      { key: 'is_current', label: 'Currently working here', type: 'boolean' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'responsibilities', label: 'Responsibilities', type: 'textarea' },
    ],
    skills: [
      { key: 'name', label: 'Skill Name', required: true },
      { key: 'category', label: 'Category (Technical/Soft/Language/Other)' },
      { key: 'proficiency', label: 'Proficiency (Beginner/Intermediate/Advanced/Expert)' },
    ],
    achievements: [
      { key: 'title', label: 'Achievement Title', required: true },
      { key: 'year', label: 'Year', type: 'number' },
      { key: 'category', label: 'Category' },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
    gallery: [
      { key: 'media_url', label: 'Media URL (image or video)', required: true },
      { key: 'media_type', label: 'Type', type: 'select', options: ['IMAGE', 'VIDEO'] },
      { key: 'caption', label: 'Caption' },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
    social_links: [
      { key: 'platform', label: 'Platform', required: true, type: 'select', options: SOCIAL_PLATFORMS.map((p) => p.key) },
      { key: 'profile_url', label: 'Profile URL (must start with https://)', required: true },
      { key: 'label', label: 'Custom Label (optional)' },
      { key: 'is_active', label: 'Active', type: 'boolean', default: true },
      { key: 'is_public', label: 'Visible publicly', type: 'boolean', default: true },
    ],
  };

  const typeFields = fields[type] || [];

  const submit = (e) => {
    e.preventDefault();
    setError('');
    const cleaned = { ...form };
    Object.keys(cleaned).forEach((k) => { if (cleaned[k] === '') delete cleaned[k]; });
    if (type === 'social_links' && cleaned.profile_url && !/^https?:\/\//i.test(cleaned.profile_url)) {
      setError('URL must start with http:// or https://');
      return;
    }
    if (type === 'social_links') {
      if (cleaned.is_active === undefined) cleaned.is_active = true;
      if (cleaned.is_public === undefined) cleaned.is_public = true;
    }
    if (type === 'experience' && cleaned.is_current === undefined) cleaned.is_current = false;
    onSave(cleaned);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4" onClick={onClose}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={submit} className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-lg w-full max-h-[85vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h3 className="font-bold text-base capitalize">Add {type.replace('_', ' ')}</h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
            <i className="icon-x !text-[18px]" />
          </button>
        </div>
        {error && <div className="mx-6 mt-3 p-3 rounded-lg bg-rose-50 text-sm text-rose-700">{error}</div>}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {typeFields.map((f) => {
            const val = form[f.key] !== undefined ? form[f.key] : (f.default !== undefined ? f.default : '');
            if (f.type === 'textarea') {
              return (
                <div key={f.key}>
                  <label className="block text-xs font-semibold mb-1">{f.label}</label>
                  <textarea rows={3} value={val} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-sm resize-y" />
                </div>
              );
            }
            if (f.type === 'select') {
              return (
                <div key={f.key}>
                  <label className="block text-xs font-semibold mb-1">{f.label}{f.required && ' *'}</label>
                  <select value={val} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} required={f.required}
                    className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-sm">
                    <option value="">Select...</option>
                    {(f.options || []).map((o) => <option key={o} value={o}>{o.replace(/_/g, ' ')}</option>)}
                  </select>
                </div>
              );
            }
            if (f.type === 'boolean') {
              return (
                <label key={f.key} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={!!val} onChange={(e) => setForm({ ...form, [f.key]: e.target.checked })} />
                  {f.label}
                </label>
              );
            }
            return (
              <div key={f.key}>
                <label className="block text-xs font-semibold mb-1">{f.label}{f.required && ' *'}</label>
                <input type={f.type || 'text'} value={val} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} required={f.required}
                  className="w-full px-3 py-2 rounded-lg border bg-white dark:bg-slate-900 text-sm" />
              </div>
            );
          })}
        </div>
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">Cancel</button>
          <button type="submit" className="px-4 py-2 text-sm font-semibold rounded-lg bg-amber-500 text-white hover:bg-amber-600">Save</button>
        </div>
      </form>
    </div>
  );
}