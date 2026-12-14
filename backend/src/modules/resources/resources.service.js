import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Public — list only PUBLISHED resources
export async function listPublicResources({ category, search, limit = 50 } = {}) {
  const where = { status: 'PUBLISHED' };
  if (category && category !== 'ALL') where.category = category;
  if (search) {
    where.OR = [
      { title_en: { contains: search, mode: 'insensitive' } },
      { description_en: { contains: search, mode: 'insensitive' } },
    ];
  }

  return prisma.resources.findMany({
    where,
    orderBy: [{ display_order: 'asc' }, { published_at: 'desc' }],
    take: limit,
    select: {
      id: true,
      slug: true,
      title_en: true,
      description_en: true,
      category: true,
      cover_image: true,
      language: true,
      published_at: true,
    },
  });
}

// Public — get by slug with full content + attachments
export async function getPublicResourceBySlug(slug) {
  return prisma.resources.findFirst({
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
}

// Admin — list all (any status)
export async function listAllResources() {
  return prisma.resources.findMany({
    orderBy: { created_at: 'desc' },
    include: {
      subtitles: { orderBy: { display_order: 'asc' } },
      attachments: true,
      _count: { select: { subtitles: true, attachments: true } },
    },
  });
}

// Admin — create
export async function createResource(data, userId) {
  return prisma.resources.create({
    data: {
      slug: data.slug,
      title_en: data.title_en,
      title_rw: data.title_rw || null,
      title_fr: data.title_fr || null,
      description_en: data.description_en || null,
      category: data.category,
      cover_image: data.cover_image || null,
      language: data.language || 'en',
      status: data.status || 'DRAFT',
      display_order: data.display_order || 0,
      author_id: userId,
      published_at: data.status === 'PUBLISHED' ? new Date() : null,
    },
  });
}

// Admin — update
export async function updateResource(id, data) {
  const updateData = { ...data };
  if (data.status === 'PUBLISHED' && !data.published_at) {
    updateData.published_at = new Date();
  }
  return prisma.resources.update({ where: { id }, data: updateData });
}

// Admin — delete
export async function deleteResource(id) {
  return prisma.resources.delete({ where: { id } });
}

// Admin — add subtitle
export async function addSubtitle(resourceId, { title, content_html, display_order }) {
  return prisma.resource_subtitles.create({
    data: {
      resource_id: resourceId,
      title,
      content_html,
      display_order: display_order || 0,
    },
  });
}

// Admin — update subtitle
export async function updateSubtitle(id, data) {
  return prisma.resource_subtitles.update({ where: { id }, data });
}

// Admin — delete subtitle
export async function deleteSubtitle(id) {
  return prisma.resource_subtitles.delete({ where: { id } });
}