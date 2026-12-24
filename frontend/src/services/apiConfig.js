/**
 * Single source of truth for the backend API base URL.
 *
 * Rules:
 *  - The env var is VITE_API_URL (set in Vercel / .env / .env.production).
 *  - Local development defaults to http://localhost:5000/api/v1.
 *  - Deployed HTTPS sites default to https://youthtg-backend.onrender.com/api/v1
 *    and NEVER fall back to localhost or an http:// URL (mixed content).
 *  - Explicit overrides (window.__YTGI_API_URL__, ?api_url=...,
 *    localStorage `ytgi_api_url`, VITE_API_URL) are honoured when valid.
 *  - All resolved bases are normalised so they end in exactly one `/api/v1`.
 */

const PROD_API_BASE = 'https://youthtg-backend.onrender.com/api/v1';
const LOCAL_API_BASE = 'http://localhost:5000/api/v1';
const RUNTIME_OVERRIDE_KEY = 'ytgi_api_url';

const LOCAL_HOSTNAMES = ['localhost', '127.0.0.1', '::1', '[::1]'];

export function isLocalSite() {
  if (typeof window === 'undefined' || !window.location) return true;
  return LOCAL_HOSTNAMES.includes(window.location.hostname);
}

function isLocalUrl(value) {
  return /(^|\/\/)localhost\b|(^|\/\/)127\.0\.0\.1\b|(^|\/\/)\[?::1\]?\b/i.test(value);
}

function isValidBase(value) {
  if (!value || typeof value !== 'string') return false;
  return /^https?:\/\//i.test(value) || value.startsWith('/');
}

function isMixedContentUrl(base) {
  if (typeof window === 'undefined' || !window.location) return false;
  return window.location.protocol === 'https:' && /^http:\/\//i.test(base);
}

/** Normalise any configured URL/root to a base ending in exactly one /api/v1. */
export function normalizeBase(value) {
  if (!value || typeof value !== 'string') return '';
  let base = value.trim().replace(/\/+$/, '');
  if (!base) return '';
  if (!/^https?:\/\//i.test(base) && !base.startsWith('/')) base = `/${base}`;
  // Remove trailing /api/v1 (including accidental duplicates) before re-adding it.
  base = base.replace(/(?:\/api\/v1)+$/i, '');
  return `${base}/api/v1`;
}

function queryOverride() {
  if (typeof window === 'undefined') return '';
  try {
    return new URLSearchParams(window.location.search).get('api_url') || '';
  } catch {
    return '';
  }
}

function storedOverride() {
  try {
    return localStorage.getItem(RUNTIME_OVERRIDE_KEY) || '';
  } catch {
    return '';
  }
}

/** Override the API URL at runtime (no rebuild required). Pass '' to clear. */
export function setApiBase(value) {
  try {
    const base = normalizeBase(value);
    if (base) localStorage.setItem(RUNTIME_OVERRIDE_KEY, base);
    else localStorage.removeItem(RUNTIME_OVERRIDE_KEY);
  } catch {
    /* storage disabled — ignore */
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ytgi-api-base-changed'));
  }
}

export function clearApiBase() {
  setApiBase('');
}

export function getApiBase() {
  const localSite = isLocalSite();
  const candidates = [
    typeof window !== 'undefined' ? window.__YTGI_API_URL__ : '',
    queryOverride(),
    storedOverride(),
    import.meta.env.VITE_API_URL || '',
  ];

  for (const candidate of candidates) {
    const base = normalizeBase(candidate);
    if (!base || !isValidBase(base)) continue;
    // Never send a localhost or plain http:// request from a deployed HTTPS site.
    if (isLocalUrl(base) && !localSite) continue;
    if (isMixedContentUrl(base)) continue;
    return base;
  }

  // Deployed builds never fall back to localhost.
  return localSite ? LOCAL_API_BASE : PROD_API_BASE;
}

/** Origin that serves uploaded assets. '' means the current site origin. */
export function getApiOrigin() {
  const base = getApiBase();
  if (!/^https?:\/\//i.test(base)) return '';
  return base.replace(/\/api\/v1\/?$/i, '').replace(/\/+$/, '');
}
