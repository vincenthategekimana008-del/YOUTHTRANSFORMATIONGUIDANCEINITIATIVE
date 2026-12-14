import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

function generateSlug(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 180);
}

async function ensureUniqueSlug(title, excludeId = null) {
  const base = generateSlug(title) || 'resource';
  let slug = base;
  let exists = await prisma.resources.findFirst({
    where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
  });
  if (exists) slug = `${base}-${crypto.randomBytes(3).toString('hex')}`;
  return slug;
}

// Only columns that exist in the live `resources` table.
const RESOURCE_FIELDS = [
  'title_en', 'title_rw', 'title_fr', 'description_en', 'category',
  'cover_image', 'language', 'status', 'display_order',
];

function pickResourceFields(data = {}) {
  const out = {};
  for (const key of RESOURCE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(data, key)) out[key] = data[key];
  }
  if (out.category === '') delete out.category;
  return out;
}

export async function listPublic({ category, language, search, limit = 20, offset = 0 } = {}) {
  const where = { status: 'PUBLISHED' };
  if (category && category !== 'ALL') where.category = category;
  if (language) where.language = language;
  if (search) {
    where.OR = [
      { title_en: { contains: search, mode: 'insensitive' } },
      { title_rw: { contains: search, mode: 'insensitive' } },
      { title_fr: { contains: search, mode: 'insensitive' } },
      { description_en: { contains: search, mode: 'insensitive' } },
    ];
  }
  const [items, total] = await Promise.all([
    prisma.resources.findMany({
      where,
      orderBy: [{ display_order: 'asc' }, { published_at: 'desc' }],
      skip: offset,
      take: limit,
      select: {
        id: true, slug: true, title_en: true, title_rw: true, title_fr: true,
        description_en: true, category: true, cover_image: true, language: true,
        status: true, display_order: true, published_at: true, created_at: true,
      },
    }),
    prisma.resources.count({ where }),
  ]);
  return { items, total, offset, limit };
}

export async function getPublicBySlug(slug) {
  const resource = await prisma.resources.findFirst({
    where: { slug, status: 'PUBLISHED' },
    include: {
      subtitles: {
        orderBy: { display_order: 'asc' },
        include: {
          attachments: {
            where: { visibility: 'PUBLIC' },
            orderBy: { display_order: 'asc' },
          },
        },
      },
      attachments: {
        where: { visibility: 'PUBLIC', subtitle_id: null },
        orderBy: { display_order: 'asc' },
      },
    },
  });
  return resource;
}

export async function listAdmin(filters = {}) {
  const where = {};
  if (filters.status) where.status = filters.status;
  if (filters.category) where.category = filters.category;
  if (filters.search) {
    where.OR = [
      { title_en: { contains: filters.search, mode: 'insensitive' } },
      { slug: { contains: filters.search, mode: 'insensitive' } },
    ];
  }
  return prisma.resources.findMany({
    where,
    orderBy: { created_at: 'desc' },
    include: { _count: { select: { attachments: true, subtitles: true } } },
  });
}

export async function getById(id) {
  return prisma.resources.findUnique({
    where: { id },
    include: {
      subtitles: {
        orderBy: { display_order: 'asc' },
        include: { attachments: { orderBy: { display_order: 'asc' } } },
      },
      attachments: { orderBy: { display_order: 'asc' } },
    },
  });
}

export async function create(data, userId) {
  const fields = pickResourceFields(data);
  const slug = await ensureUniqueSlug(fields.title_en);
  return prisma.resources.create({
    data: {
      ...fields,
      slug,
      category: fields.category || 'OTHER',
      language: fields.language || 'en',
      status: fields.status || 'DRAFT',
      display_order: fields.display_order || 0,
      author_id: userId || null,
      published_at: fields.status === 'PUBLISHED' ? new Date() : null,
    },
  });
}

export async function update(id, data) {
  const updateData = pickResourceFields(data);
  if (updateData.status === 'PUBLISHED' && !data.published_at) {
    updateData.published_at = new Date();
  }
  return prisma.resources.update({ where: { id }, data: updateData });
}

export async function remove(id) {
  return prisma.resources.delete({ where: { id } });
}

export async function addAttachment(resourceId, attachmentData) {
  return prisma.resource_attachments.create({
    data: { resource_id: resourceId, ...attachmentData },
  });
}

export async function removeAttachment(id) {
  return prisma.resource_attachments.delete({ where: { id } });
}
