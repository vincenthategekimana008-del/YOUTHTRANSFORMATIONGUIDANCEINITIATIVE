import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const API_KEY = process.env.AHANTU_API_KEY;
const BASE_URL = process.env.AHANTU_API_BASE_URL || 'https://api.ahantu.rw/v1';
const TIMEOUT_MS = 12000;

// In-memory cache (5 min)
const cache = new Map();
const TTL = 5 * 60 * 1000;

function cacheGet(key) {
  const e = cache.get(key);
  if (!e || Date.now() - e.t > TTL) {
    cache.delete(key);
    return null;
  }
  return e.v;
}

function cacheSet(key, value) {
  cache.set(key, { v: value, t: Date.now() });
}

async function apiRequest(path) {
  if (!API_KEY) throw new Error('AHANTU_API_KEY not configured');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`AHANTU ${res.status}: ${body.slice(0, 200)}`);
    }
    return res.json();
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

// Get provinces — cached
async function getProvinces(lang = 'en') {
  const key = `provinces:${lang}`;
  const hit = cacheGet(key);
  if (hit) return hit;
  const data = await apiRequest(`/areas?lang=${lang}`);
  cacheSet(key, data);
  return data;
}

// Get children by parent code
async function getChildren(parentCode, lang = 'en') {
  const key = `children:${parentCode}:${lang}`;
  const hit = cacheGet(key);
  if (hit) return hit;
  const data = await apiRequest(`/areas/${encodeURIComponent(parentCode)}/children?lang=${lang}`);
  cacheSet(key, data);
  return data;
}

// Reverse geocode
async function reverse(lat, lng, lang = 'en') {
  return apiRequest(`/reverse?lat=${lat}&lng=${lng}&lang=${lang}`);
}

// Search
async function search(q, lang = 'en') {
  return apiRequest(`/search?q=${encodeURIComponent(q)}&lang=${lang}`);
}

// Sync AHANTU provinces to local DB
async function syncProvinces() {
  const log = await prisma.geographic_sync_logs.create({
    data: { sync_type: 'PROVINCES', status: 'STARTED' },
  });

  try {
    const data = await getProvinces();
    const list = data.data || data.areas || [];
    let count = 0;

    let country = await prisma.countries.findFirst({ where: { iso_code: 'RWA' } });
    if (!country) {
      country = await prisma.countries.create({ data: { iso_code: 'RWA', name: 'Rwanda' } });
    }

    for (const p of list) {
      const code = p.code || p.id;
      const name = p.name || p.title;
      if (!code || !name) continue;
      await prisma.provinces.upsert({
        where: { code },
        update: { name },
        create: { code, name, country_id: country.id },
      });
      count++;
    }

    await prisma.geographic_sync_logs.update({
      where: { id: log.id },
      data: { status: 'SUCCESS', items_synced: count, finished_at: new Date() },
    });
    return { success: true, items_synced: count };
  } catch (err) {
    await prisma.geographic_sync_logs.update({
      where: { id: log.id },
      data: { status: 'FAILED', error_message: err.message, finished_at: new Date() },
    });
    throw err;
  }
}

async function checkStatus() {
  if (!API_KEY) return { ok: false, reason: 'No API key configured' };
  try {
    await getProvinces();
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err.message };
  }
}

export const ahantu = { getProvinces, getChildren, reverse, search, syncProvinces, checkStatus };
export default ahantu;