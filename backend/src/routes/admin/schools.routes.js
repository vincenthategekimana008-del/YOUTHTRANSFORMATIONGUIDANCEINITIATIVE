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

// LIST schools (with geographic info)
router.get('/admin/schools', auth, async (req, res) => {
  try {
    const { province_id, district_id, sector_id, cell_id, village_id } = req.query;
    const where = {};
    if (province_id) where.province_id = province_id;
    if (district_id) where.district_id = district_id;
    if (sector_id) where.sector_id = sector_id;
    if (cell_id) where.cell_id = cell_id;
    if (village_id) where.village_id = village_id;

    const schools = await prisma.schools.findMany({
      where,
      orderBy: { name: 'asc' },
      include: {
        provinces: { select: { id: true, name: true } },
        districts: { select: { id: true, name: true } },
        sectors: { select: { id: true, name: true } },
        cells: { select: { id: true, name: true } },
        villages: { select: { id: true, name: true } },
        _count: { select: { students: true } },
      },
    });
    res.json(schools);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// CREATE school
router.post('/admin/schools', auth, async (req, res) => {
  try {
    const {
      name, code, district,
      province_id, district_id, sector_id, cell_id, village_id,
      address, phone, email,
    } = req.body || {};

    if (!name || !code) {
      return res.status(400).json({ error: 'name and code are required' });
    }

    // If geographic IDs provided, validate hierarchy
    if (district_id && province_id) {
      const districtCheck = await prisma.districts.findUnique({
        where: { id: district_id },
        select: { province_id: true },
      });
      if (!districtCheck) return res.status(400).json({ error: 'Invalid district' });
      if (districtCheck.province_id !== province_id) {
        return res.status(400).json({ error: 'District does not belong to selected province' });
      }
    }

    if (sector_id && district_id) {
      const sectorCheck = await prisma.sectors.findUnique({
        where: { id: sector_id },
        select: { district_id: true },
      });
      if (!sectorCheck) return res.status(400).json({ error: 'Invalid sector' });
      if (sectorCheck.district_id !== district_id) {
        return res.status(400).json({ error: 'Sector does not belong to selected district' });
      }
    }

    if (cell_id && sector_id) {
      const cellCheck = await prisma.cells.findUnique({
        where: { id: cell_id },
        select: { sector_id: true },
      });
      if (!cellCheck) return res.status(400).json({ error: 'Invalid cell' });
      if (cellCheck.sector_id !== sector_id) {
        return res.status(400).json({ error: 'Cell does not belong to selected sector' });
      }
    }

    if (village_id && cell_id) {
      const villageCheck = await prisma.villages.findUnique({
        where: { id: village_id },
        select: { cell_id: true },
      });
      if (!villageCheck) return res.status(400).json({ error: 'Invalid village' });
      if (villageCheck.cell_id !== cell_id) {
        return res.status(400).json({ error: 'Village does not belong to selected cell' });
      }
    }

    // Fall back: if district_id is set, try to populate district text from geographic
    let finalDistrict = district || null;
    if (!finalDistrict && district_id) {
      const d = await prisma.districts.findUnique({
        where: { id: district_id },
        select: { name: true },
      });
      if (d) finalDistrict = d.name;
    }
    if (!finalDistrict) {
      return res.status(400).json({ error: 'district or district_id is required' });
    }

    const school = await prisma.schools.create({
      data: {
        name: name.trim(),
        code: code.trim().toUpperCase(),
        district: finalDistrict,
        province_id: province_id || null,
        district_id: district_id || null,
        sector_id: sector_id || null,
        cell_id: cell_id || null,
        village_id: village_id || null,
        address: address || null,
        phone: phone || null,
        email: email || null,
        is_active: true,
      },
    });
    res.status(201).json(school);
  } catch (e) {
    if (e.code === 'P2002') return res.status(409).json({ error: 'School code already exists' });
    res.status(500).json({ error: e.message });
  }
});

// UPDATE school
router.patch('/admin/schools/:id', auth, async (req, res) => {
  try {
    const allowedFields = [
      'name', 'code', 'district',
      'province_id', 'district_id', 'sector_id', 'cell_id', 'village_id',
      'address', 'phone', 'email', 'is_active',
    ];
    const data = {};
    for (const f of allowedFields) {
      if (req.body[f] !== undefined) {
        data[f] = req.body[f] === '' ? null : req.body[f];
      }
    }
    if (data.code) data.code = String(data.code).trim().toUpperCase();

    // If district_id is changing but district text isn't provided, update text
    if (data.district_id && !data.district) {
      const d = await prisma.districts.findUnique({
        where: { id: data.district_id },
        select: { name: true },
      });
      if (d) data.district = d.name;
    }

    const school = await prisma.schools.update({
      where: { id: req.params.id },
      data,
    });
    res.json(school);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE (soft) school
router.delete('/admin/schools/:id', auth, async (req, res) => {
  try {
    await prisma.schools.update({
      where: { id: req.params.id },
      data: { is_active: false },
    });
    res.status(204).send();
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;