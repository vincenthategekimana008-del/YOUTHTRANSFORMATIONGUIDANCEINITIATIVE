// Application-wide constants. Nothing magic in code — every literal that
// appears in more than one place lives here.

export const USER_ROLES = Object.freeze({
  SUPER_ADMIN: 'SUPER_ADMIN',
  SYSTEM_ADMIN: 'SYSTEM_ADMIN',
  ADMIN: 'ADMIN',
  PROGRAM_MANAGER: 'PROGRAM_MANAGER',
  NATIONAL_COORDINATOR: 'NATIONAL_COORDINATOR',
  DISTRICT_FIELD_OFFICER: 'DISTRICT_FIELD_OFFICER',
  STAFF: 'STAFF',
  COUNSELLOR: 'COUNSELLOR',
  SAFEGUARDING_OFFICER: 'SAFEGUARDING_OFFICER',
  MENTOR: 'MENTOR',
  SCHOOL_FOCAL_PERSON: 'SCHOOL_FOCAL_PERSON',
  CONTENT_MANAGER: 'CONTENT_MANAGER',
  FINANCE_OFFICER: 'FINANCE_OFFICER',
  PARTNERSHIP_OFFICER: 'PARTNERSHIP_OFFICER',
  VOLUNTEER_COORDINATOR: 'VOLUNTEER_COORDINATOR',
  VOLUNTEER: 'VOLUNTEER',
  STUDENT: 'STUDENT',
  PARENT_GUARDIAN: 'PARENT_GUARDIAN',
  DONOR: 'DONOR',
  PARTNER: 'PARTNER',
  ALUMNI: 'ALUMNI',
});

export const SUPPORTED_LANGUAGES = Object.freeze(['en', 'rw', 'fr']);
export const SUPPORTED_THEMES = Object.freeze(['light', 'dark', 'system']);

export const SOCIAL_PLATFORMS = Object.freeze([
  'Facebook',
  'Instagram',
  'YouTube',
  'TikTok',
  'LinkedIn',
  'X',
  'WhatsApp',
  'Telegram',
  'Other',
]);

// Host allowlist per platform. Prevents phishing via a "Facebook" link that
// actually points to an attacker-controlled domain. `Other` accepts any HTTPS
// host — admins choosing `Other` accept the risk explicitly.
export const SOCIAL_PLATFORM_HOSTS = Object.freeze({
  Facebook: ['facebook.com', 'fb.com', 'm.facebook.com'],
  Instagram: ['instagram.com', 'instagr.am'],
  YouTube: ['youtube.com', 'youtu.be', 'm.youtube.com'],
  TikTok: ['tiktok.com', 'vm.tiktok.com'],
  LinkedIn: ['linkedin.com'],
  X: ['x.com', 'twitter.com'],
  WhatsApp: ['wa.me', 'api.whatsapp.com'],
  Telegram: ['t.me', 'telegram.me', 'telegram.org'],
  Other: ['*'],
});

export const SOCIAL_URL_SHORTENERS = Object.freeze([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'rebrand.ly',
]);