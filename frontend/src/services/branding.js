const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

let cache = null;
let inflight = null;

export async function getBrandingSettings(force = false) {
  if (cache && !force) return cache;
  if (inflight && !force) return inflight;
  inflight = fetch(`${BASE}/public/settings`)
    .then((r) => (r.ok ? r.json() : {}))
    .then((data) => {
      cache = data || {};
      return cache;
    })
    .catch(() => (cache || {}))
    .finally(() => { inflight = null; });
  return inflight;
}

export function resolveAssetUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const v = url.trim();
  if (!v) return '';
  if (/^(https?:)?\/\//i.test(v) || v.startsWith('data:') || v.startsWith('blob:')) return v;
  const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(/\/api\/v1\/?$/, '');
  if (v.startsWith('/')) return `${base}${v}`;
  return v;
}

export function getBrandingValue(settings, key, fallback = '') {
  const v = settings?.[key];
  if (v === undefined || v === null || v === '') return fallback;
  return v;
}