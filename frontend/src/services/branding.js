import { getApiBase, getApiOrigin, isLocalSite } from './apiConfig';

let cache = null;
let inflight = null;
let cacheVersion = 0;

/** Update the in-memory cache immediately (used after an admin upload). */
export function setBrandingSettings(data) {
  cacheVersion += 1;
  cache = data || {};
  return cache;
}

export async function getBrandingSettings(force = false) {
  if (cache && !force) return cache;
  if (inflight && !force) return inflight;

  // Cache-bust forced refreshes so an upload is visible immediately instead of
  // waiting for the backend's public cache TTL to expire.
  const separator = getApiBase().includes('?') ? '&' : '?';
  const url = `${getApiBase()}/public/settings${force ? `${separator}t=${Date.now()}` : ''}`;

  const version = cacheVersion;
  inflight = fetch(url, { cache: force ? 'no-store' : 'default' })
    .then((r) => (r.ok ? r.json() : {}))
    .then((data) => {
      // Ignore a stale response that started before an upload updated the cache.
      if (version === cacheVersion) cache = data || {};
      return cache;
    })
    .catch(() => (cache || {}))
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

export function resolveAssetUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const v = url.trim();
  if (!v) return '';

  if (/^(https?:)?\/\//i.test(v)) {
    // Old uploads stored an absolute localhost URL. On a deployed site that
    // points at the visitor's machine — rewrite it to the configured backend.
    if (!isLocalSite() && /(^|\/\/)localhost\b|(^|\/\/)127\.0\.0\.1\b/i.test(v)) {
      const path = v.replace(/^(?:https?:)?\/\/[^/]+/i, '');
      const origin = getApiOrigin();
      return `${origin}${path}`;
    }
    return v;
  }
  if (v.startsWith('data:') || v.startsWith('blob:')) return v;

  if (v.startsWith('/')) {
    const origin = getApiOrigin();
    // When the API is same-origin, keep the path relative to the site.
    return `${origin}${v}`;
  }
  return v;
}

export function getBrandingValue(settings, key, fallback = '') {
  const v = settings?.[key];
  if (v === undefined || v === null || v === '') return fallback;
  return v;
}
