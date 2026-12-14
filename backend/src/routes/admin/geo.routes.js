import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_ACCESS_SECRET || 'dev-only-change-me';

function auth(req, res, next) {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return res.status(401).json({ error: 'Auth required' });
  try {
    const p = jwt.verify(h.slice(7), JWT_SECRET);
    req.user = { id: p.sub, roles: p.roles || [] };
    next();
  } catch { return res.status(401).json({ error: 'Invalid token' }); }
}

// ─────────────────────────────────────────────────────────────
// PROVINCES
// ─────────────────────────────────────────────────────────────
router.get('/admin/geo/provinces', auth, async (_req, res) => {
  try {
    const provinces = await prisma.provinces.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { districts: true } } },
    });
    res.json(provinces);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/admin/geo/provinces', auth, async (req, res) => {
  try {
    const { name, code } = req.body || {};
    if (!name || !code) return res.status(400).json({ error: 'name and code required' });

    const country = await prisma.countries.findFirst({ where: { iso_code: 'RWA' } });
    if (!country) return res.status(400).json({ error: 'Rwanda country not seeded' });

    const province = await prisma.provinces.create({
      data: { name: name.trim(), code: code.trim().toUpperCase(), country_id: country.id },
    });
    res.status(201).json(province);
  } catch (e) {
    if (e.code === 'P2002') return res.status(409).json({ error: 'Code already exists' });
    res.status(500).json({ error: e.message });
  }
});

router.patch('/admin/geo/provinces/:id', auth, async (req, res) => {
  try {
    const { name, code } = req.body || {};
    const data = {};
    if (name) data.name = name.trim();
    if (code) data.code = code.trim().toUpperCase();
    const province = await prisma.provinces.update({ where: { id: req.params.id }, data });
    res.json(province);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/admin/geo/provinces/:id', auth, async (req, res) => {
  try {
    const count = await prisma.districts.count({ where: { province_id: req.params.id } });
    if (count > 0) {
      return res.status(400).json({ error: `Cannot delete — ${count} districts still assigned` });
    }
    await prisma.provinces.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────
// DISTRICTS
// ─────────────────────────────────────────────────────────────
router.get('/admin/geo/districts', auth, async (req, res) => {
  try {
    const { province_id } = req.query;
    const where = province_id ? { province_id } : {};
    const districts = await prisma.districts.findMany({
      where,
      orderBy: { name: 'asc' },
      include: {
        provinces: { select: { id: true, name: true } },
        sectors: {
          orderBy: { name: 'asc' },
          include: {
            _count: { select: { cells: true } },
          },
        },
      },
    });
    res.json(districts);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/admin/geo/districts', auth, async (req, res) => {
  try {
    const { name, code, province_id } = req.body || {};
    if (!name || !code || !province_id) {
      return res.status(400).json({ error: 'name, code, province_id required' });
    }
    const district = await prisma.districts.create({
      data: { name: name.trim(), code: code.trim().toUpperCase(), province_id },
    });
    res.status(201).json(district);
  } catch (e) {
    if (e.code === 'P2002') return res.status(409).json({ error: 'Code already exists' });
    res.status(500).json({ error: e.message });
  }
});

router.patch('/admin/geo/districts/:id', auth, async (req, res) => {
  try {
    const { name, code, province_id } = req.body || {};
    const data = {};
    if (name) data.name = name.trim();
    if (code) data.code = code.trim().toUpperCase();
    if (province_id) data.province_id = province_id;
    const district = await prisma.districts.update({ where: { id: req.params.id }, data });
    res.json(district);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/admin/geo/districts/:id', auth, async (req, res) => {
  try {
    const count = await prisma.sectors.count({ where: { district_id: req.params.id } });
    if (count > 0) {
      return res.status(400).json({ error: `Cannot delete — ${count} sectors still assigned` });
    }
    await prisma.districts.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────
// SECTORS
// ─────────────────────────────────────────────────────────────
router.get('/admin/geo/sectors', auth, async (req, res) => {
  try {
    const { district_id } = req.query;
    const where = district_id ? { district_id } : {};
    const sectors = await prisma.sectors.findMany({
      where,
      orderBy: { name: 'asc' },
      include: {
        districts: { select: { id: true, name: true } },
        cells: {
          orderBy: { name: 'asc' },
          include: {
            _count: { select: { villages: true } },
          },
        },
      },
    });
    res.json(sectors);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/admin/geo/sectors', auth, async (req, res) => {
  try {
    const { name, district_id, code } = req.body || {};
    if (!name || !district_id) {
      return res.status(400).json({ error: 'name, district_id required' });
    }
    const sector = await prisma.sectors.create({
      data: { name: name.trim(), district_id, code: code?.trim() || null },
    });
    res.status(201).json(sector);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/admin/geo/sectors/:id', auth, async (req, res) => {
  try {
    const { name, district_id } = req.body || {};
    const data = {};
    if (name) data.name = name.trim();
    if (district_id) data.district_id = district_id;
    const sector = await prisma.sectors.update({ where: { id: req.params.id }, data });
    res.json(sector);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/admin/geo/sectors/:id', auth, async (req, res) => {
  try {
    const count = await prisma.cells.count({ where: { sector_id: req.params.id } });
    if (count > 0) {
      return res.status(400).json({ error: `Cannot delete — ${count} cells still assigned` });
    }
    await prisma.sectors.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────
// CELLS
// ─────────────────────────────────────────────────────────────
router.get('/admin/geo/cells', auth, async (req, res) => {
  try {
    const { sector_id } = req.query;
    const where = sector_id ? { sector_id } : {};
    const cells = await prisma.cells.findMany({
      where,
      orderBy: { name: 'asc' },
      include: {
        sectors: { select: { id: true, name: true } },
        villages: {
          orderBy: { name: 'asc' },
        },
      },
    });
    res.json(cells);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/admin/geo/cells', auth, async (req, res) => {
  try {
    const { name, sector_id } = req.body || {};
    if (!name || !sector_id) {
      return res.status(400).json({ error: 'name, sector_id required' });
    }
    const cell = await prisma.cells.create({ data: { name: name.trim(), sector_id } });
    res.status(201).json(cell);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/admin/geo/cells/:id', auth, async (req, res) => {
  try {
    const { name, sector_id } = req.body || {};
    const data = {};
    if (name) data.name = name.trim();
    if (sector_id) data.sector_id = sector_id;
    const cell = await prisma.cells.update({ where: { id: req.params.id }, data });
    res.json(cell);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/admin/geo/cells/:id', auth, async (req, res) => {
  try {
    const count = await prisma.villages.count({ where: { cell_id: req.params.id } });
    if (count > 0) {
      return res.status(400).json({ error: `Cannot delete — ${count} villages still assigned` });
    }
    await prisma.cells.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────
// VILLAGES
// ─────────────────────────────────────────────────────────────
router.get('/admin/geo/villages', auth, async (req, res) => {
  try {
    const { cell_id } = req.query;
    const where = cell_id ? { cell_id } : {};
    const villages = await prisma.villages.findMany({
      where,
      orderBy: { name: 'asc' },
      include: { cells: { select: { id: true, name: true } } },
    });
    res.json(villages);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/admin/geo/villages', auth, async (req, res) => {
  try {
    const { name, cell_id } = req.body || {};
    if (!name || !cell_id) {
      return res.status(400).json({ error: 'name, cell_id required' });
    }
    const village = await prisma.villages.create({ data: { name: name.trim(), cell_id } });
    res.status(201).json(village);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/admin/geo/villages/:id', auth, async (req, res) => {
  try {
    const { name, cell_id } = req.body || {};
    const data = {};
    if (name) data.name = name.trim();
    if (cell_id) data.cell_id = cell_id;
    const village = await prisma.villages.update({ where: { id: req.params.id }, data });
    res.json(village);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/admin/geo/villages/:id', auth, async (req, res) => {
  try {
    await prisma.villages.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;