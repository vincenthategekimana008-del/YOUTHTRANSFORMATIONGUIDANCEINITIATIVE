import { PrismaClient } from '@prisma/client';
import ahantu from './ahantu.client.js';

const prisma = new PrismaClient();

const NUMERIC_CODE = /^\d{1,8}$/;

// AHANTU names include suffixes such as "Province" / "City of". The local
// tables were seeded with short names ("Eastern", "Kigali"), so compare names
// with those qualifiers stripped before deciding whether a row already exists.
function normalizeAreaName(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\b(province|city of|district|sector|cell|village)\b/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function matchArea(areas, name) {
  const target = normalizeAreaName(name);
  if (!target) return null;
  const list = areas || [];
  return (
    list.find((a) => normalizeAreaName(a.name) === target) ||
    list.find(
      (a) =>
        normalizeAreaName(a.name).includes(target) ||
        target.includes(normalizeAreaName(a.name))
    ) ||
    null
  );
}

function extractAreas(payload) {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  return payload.areas || payload.data || [];
}

// ─────────────────────────────────────────────────────────────
// PROVINCE SYNC
// ─────────────────────────────────────────────────────────────
export async function syncProvinces() {
  const log = await prisma.geographic_sync_logs.create({
    data: { sync_type: 'PROVINCES', status: 'STARTED' },
  });

  try {
    const data = await ahantu.getProvinces();
    const list = extractAreas(data);
    let count = 0;

    // Ensure Rwanda country exists
    let country = await prisma.countries.findFirst({ where: { iso_code: 'RWA' } });
    if (!country) {
      country = await prisma.countries.create({
        data: { iso_code: 'RWA', name: 'Rwanda' },
      });
    }

    const existingProvinces = await prisma.provinces.findMany({
      select: { id: true, name: true, code: true },
    });

    for (const p of list) {
      const code = String(p.code || '').trim();
      const name = p.name || p.title;
      if (!code || !name) continue;

      const existing = existingProvinces.find(
        (x) => normalizeAreaName(x.name) === normalizeAreaName(name)
      );

      if (existing) {
        if (existing.code !== code) {
          await prisma.provinces.update({ where: { id: existing.id }, data: { code } });
          existing.code = code;
        }
      } else {
        const created = await prisma.provinces.create({
          data: { code, name, country_id: country.id },
        });
        existingProvinces.push({ id: created.id, name: created.name, code: created.code });
      }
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

// ─────────────────────────────────────────────────────────────
// AHANTU CODE RESOLUTION
// Existing rows may hold the original short codes ("EAS", "RW-KGL-GA").
// AHANTU needs its numeric codes (1, 11, 1101 …), so resolve and persist them
// without changing row ids or relationships.
// ─────────────────────────────────────────────────────────────
async function resolveAhantuCode(parentType, parent) {
  if (!parent) return null;
  if (NUMERIC_CODE.test(String(parent.code || '').trim())) return String(parent.code).trim();

  try {
    if (parentType === 'provinces') {
      const areas = extractAreas(await ahantu.getProvinces());
      const match = matchArea(areas, parent.name);
      if (!match) return null;
      await prisma.provinces.update({ where: { id: parent.id }, data: { code: String(match.code) } });
      return String(match.code);
    }

    if (parentType === 'districts') {
      const province = await prisma.provinces.findUnique({ where: { id: parent.province_id } });
      const provinceCode = await resolveAhantuCode('provinces', province);
      if (!provinceCode) return null;
      const areas = extractAreas(await ahantu.getChildren(provinceCode));
      const match = matchArea(areas, parent.name);
      if (!match) return null;
      await prisma.districts.update({ where: { id: parent.id }, data: { code: String(match.code) } });
      return String(match.code);
    }

    if (parentType === 'sectors') {
      const district = await prisma.districts.findUnique({ where: { id: parent.district_id } });
      const districtCode = await resolveAhantuCode('districts', district);
      if (!districtCode) return null;
      const areas = extractAreas(await ahantu.getChildren(districtCode));
      const match = matchArea(areas, parent.name);
      if (!match) return null;
      await prisma.sectors.update({ where: { id: parent.id }, data: { code: String(match.code) } });
      return String(match.code);
    }
  } catch (err) {
    console.error('geo_resolve_code', { parentType, message: err.message });
  }

  return null;
}

// ─────────────────────────────────────────────────────────────
// CHILDREN — local cache first, AHANTU fallback when empty
// ─────────────────────────────────────────────────────────────
const CHILD_MAP = {
  provinces: { table: 'districts', fk: 'province_id' },
  districts: { table: 'sectors', fk: 'district_id' },
  sectors: { table: 'cells', fk: 'sector_id' },
  cells: { table: 'villages', fk: 'cell_id' },
};

async function findExistingChild(table, name, fk, parentId) {
  return prisma[table].findFirst({
    where: { [fk]: parentId, name: { equals: name, mode: 'insensitive' } },
    select: { id: true, name: true },
  });
}

async function storeChildrenFromAhantu(parentType, parent, lang) {
  const cfg = CHILD_MAP[parentType];
  if (!cfg) return;

  const parentCode = await resolveAhantuCode(parentType, parent);
  if (!parentCode) return;

  const areas = extractAreas(await ahantu.getChildren(parentCode, lang));

  const cellPrefetch = [];

  for (const area of areas) {
    const name = area.name;
    const code = area.code ? String(area.code) : null;
    if (!name) continue;

    let child = await findExistingChild(cfg.table, name, cfg.fk, parent.id);

    if (!child) {
      const data = { name, [cfg.fk]: parent.id };
      // districts and sectors have a `code` column; cells/villages do not.
      if (cfg.table === 'districts' || cfg.table === 'sectors') data.code = code;
      child = await prisma[cfg.table].create({ data, select: { id: true, name: true } });
    } else if ((cfg.table === 'districts' || cfg.table === 'sectors') && code) {
      await prisma[cfg.table].update({ where: { id: child.id }, data: { code } });
    }

    // `cells` has no code column, so its AHANTU code cannot be persisted.
    // Remember the code so villages can be pre-fetched while it is available.
    if (cfg.table === 'cells' && code) {
      cellPrefetch.push({ cellId: child.id, code, name });
    }
  }

  // Pre-fetch villages concurrently so the five-level cascade can read them
  // from the local cache later (cells do not store their AHANTU code).
  await Promise.all(
    cellPrefetch.map(async ({ cellId, code, name }) => {
      try {
        const villages = extractAreas(await ahantu.getChildren(code, lang));
        for (const village of villages) {
          if (!village.name) continue;
          const exists = await findExistingChild('villages', village.name, 'cell_id', cellId);
          if (!exists) {
            await prisma.villages.create({
              data: { name: village.name, cell_id: cellId },
            });
          }
        }
      } catch (err) {
        console.error('geo_prefetch_villages', { cell: name, message: err.message });
      }
    })
  );
}

export async function getChildren(parentType, parentId, lang = 'en') {
  const cfg = CHILD_MAP[parentType];
  if (!cfg) return [];

  const parentDelegate = { province: 'provinces', district: 'districts', sector: 'sectors', cell: 'cells' }[parentType] || parentType;
  const parent = await prisma[parentDelegate]?.findUnique?.({ where: { id: parentId } });
  if (!parent) return [];

  // `cells` and `villages` have no `code` column in the live schema.
  const select =
    cfg.table === 'districts' || cfg.table === 'sectors'
      ? { id: true, name: true, code: true }
      : { id: true, name: true };
  let children = await prisma[cfg.table].findMany({
    where: { [cfg.fk]: parentId },
    orderBy: { name: 'asc' },
    select,
  });

  if (children.length > 0) return children;

  // Nothing cached locally — pull this level from AHANTU once, then serve
  // subsequent requests from the database.
  try {
    await storeChildrenFromAhantu(parentType, parent, lang);
  } catch (err) {
    console.error('geo_children_fallback', { parentType, message: err.message });
    return [];
  }

  children = await prisma[cfg.table].findMany({
    where: { [cfg.fk]: parentId },
    orderBy: { name: 'asc' },
    select,
  });

  return children;
}

export async function getRootProvinces() {
  return prisma.provinces.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, code: true },
  });
}

export async function getSyncLogs(limit = 20) {
  return prisma.geographic_sync_logs.findMany({
    orderBy: { started_at: 'desc' },
    take: limit,
  });
}

// Reverse lookup — calls AHANTU and returns formatted result
export async function reverseLookup(lat, lng, lang = 'en') {
  const data = await ahantu.reverse(lat, lng, lang);
  return data;
}

// Search
export async function searchLocation(q, lang = 'en') {
  const data = await ahantu.search(q, lang);
  return data;
}
