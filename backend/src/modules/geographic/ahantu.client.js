// AHANTU Geographic API client
// Handles auth, timeouts, retry, error logging

const API_KEY = process.env.AHANTU_API_KEY;
const BASE_URL = process.env.AHANTU_API_BASE_URL || 'https://api.ahantu.rw/v1';
const TIMEOUT_MS = 12000;
const MAX_RETRIES = 2;

// Simple in-memory cache to reduce API calls
const cache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

function cached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.t > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.v;
}

function setCache(key, value) {
  cache.set(key, { v: value, t: Date.now() });
}

async function request(path, options = {}, retries = 0) {
  if (!API_KEY) {
    throw new Error('AHANTU_API_KEY is not configured on the server');
  }

  const url = `${BASE_URL}${path}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        Accept: 'application/json',
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      if (res.status >= 500 && retries < MAX_RETRIES) {
        await new Promise((r) => setTimeout(r, 500 * (retries + 1)));
        return request(path, options, retries + 1);
      }
      const text = await res.text().catch(() => '');
      console.error('ahantu_error', { status: res.status, path, body: text.slice(0, 300) });
      throw new Error(`AHANTU ${res.status}: ${text.slice(0, 200)}`);
    }

    const data = await res.json();
    return data;
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError' && retries < MAX_RETRIES) {
      return request(path, options, retries + 1);
    }
    throw err;
  }
}

export const ahantu = {
  async getProvinces(lang = 'en') {
    const key = `provinces:${lang}`;
    const hit = cached(key);
    if (hit) return hit;
    const data = await request(`/areas?lang=${lang}`);
    setCache(key, data);
    return data;
  },

  async getArea(code, lang = 'en') {
    const key = `area:${code}:${lang}`;
    const hit = cached(key);
    if (hit) return hit;
    const data = await request(`/areas/${encodeURIComponent(code)}?lang=${lang}`);
    setCache(key, data);
    return data;
  },

  async getChildren(code, lang = 'en') {
    const key = `children:${code}:${lang}`;
    const hit = cached(key);
    if (hit) return hit;
    const data = await request(`/areas/${encodeURIComponent(code)}/children?lang=${lang}`);
    setCache(key, data);
    return data;
  },

  async reverse(lat, lng, lang = 'en') {
    const key = `reverse:${lat}:${lng}:${lang}`;
    const hit = cached(key);
    if (hit) return hit;
    const data = await request(`/reverse?lat=${lat}&lng=${lng}&lang=${lang}`);
    setCache(key, data);
    return data;
  },

  async search(q, lang = 'en') {
    const key = `search:${q}:${lang}`;
    const hit = cached(key);
    if (hit) return hit;
    const data = await request(`/search?q=${encodeURIComponent(q)}&lang=${lang}`);
    setCache(key, data);
    return data;
  },
};

export default ahantu;