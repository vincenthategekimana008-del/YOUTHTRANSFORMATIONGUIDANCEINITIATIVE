import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

function generateSlug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function ensureUniqueSlug(name, excludeId = null) {
  const base = generateSlug(name);
  let slug = base;
  const exists = await prisma.co_founders.findFirst({
    where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
  });
  if (exists) slug = `${base}-${crypto.randomBytes(3).toString('hex')}`;
  return slug;
}

// Fields that Prisma co_founders.create()/update() will accept
const ALLOWED_FIELDS = [
  'full_name', 'display_name', 'profile_photo', 'alt_photo',
  'professional_title', 'current_position', 'professional_headline',
  'short_bio', 'full_bio', 'date_of_birth', 'nationality', 'country',
  'province_id', 'district_id', 'sector_id', 'cell_id', 'village_id',
  'contact_email', 'contact_phone', 'personal_website',
  'languages', 'interests', 'expertise',
  'role_in_founding', 'current_responsibilities', 'leadership_experience',
  'vision', 'personal_statement',
  'show_dob_publicly', 'show_contact_publicly',
  'is_featured', 'visibility', 'status', 'display_order',
];

function sanitize(data) {
  const safe = {};
  for (const f of ALLOWED_FIELDS) {
    if (data[f] !== undefined) {
      if (data[f] === '' || data[f] === null) {
        safe[f] = null;
      } else if (f === 'display_order') {
        safe[f] = Number(data[f]) || 0;
      } else if (f === 'languages' || f === 'interests' || f === 'expertise') {
        safe[f] = Array.isArray(data[f]) ? data[f] : [];
      } else if (f === 'is_featured' || f === 'show_dob_publicly' || f === 'show_contact_publicly') {
        safe[f] = Boolean(data[f]);
      } else {
        safe[f] = data[f];
      }
    }
  }
  if (safe.date_of_birth) {
    safe.date_of_birth = new Date(safe.date_of_birth);
  }
  return safe;
}

// ─────────────────────────────────────────────────────────────
// PUBLIC
// ─────────────────────────────────────────────────────────────

export async function listPublic({ search } = {}) {
  // Use raw SQL for resilience (avoids Prisma client delegate mismatch on this model).
  const q = search ? `%${String(search).trim()}%` : null;
  const rows = await prisma.$queryRawUnsafe(
    `SELECT id::text, slug, full_name, display_name, profile_photo, professional_title,
            current_position, professional_headline, short_bio, full_bio,
            current_responsibilities, expertise, is_featured, display_order
     FROM co_founders
     WHERE status = 'PUBLISHED' AND visibility = 'PUBLIC'
       AND ($1::text IS NULL OR full_name ILIKE $1 OR COALESCE(display_name,'') ILIKE $1 OR COALESCE(professional_headline,'') ILIKE $1)
     ORDER BY is_featured DESC, display_order ASC, created_at ASC`,
    q
  );
  const ids = rows.map((r) => r.id);
  let links = [];
  if (ids.length) {
    links = await prisma.$queryRawUnsafe(
      `SELECT id::text, co_founder_id::text as co_founder_id, platform, profile_url, label
       FROM co_founder_social_links
       WHERE co_founder_id = ANY($1::uuid[]) AND is_active = true AND is_public = true
         AND profile_url IS NOT NULL AND TRIM(profile_url) <> ''
       ORDER BY display_order ASC`,
      ids
    );
  }
  return rows.map((r) => ({ ...r, social_links: links.filter((l) => l.co_founder_id === r.id).map(({ co_founder_id, ...rest }) => rest) }));
}

export async function getPublicBySlug(slug) {
  const rows = await prisma.$queryRawUnsafe(
    `SELECT * FROM co_founders WHERE slug = $1 AND status='PUBLISHED' AND visibility='PUBLIC' LIMIT 1`,
    slug
  );
  const row = rows[0];
  if (!row) return null;
  const id = row.id;
  const [education, experience, skills, achievements, gallery, social_links] = await Promise.all([
    prisma.$queryRawUnsafe(`SELECT * FROM co_founder_education WHERE co_founder_id=$1::uuid ORDER BY display_order ASC`, id),
    prisma.$queryRawUnsafe(`SELECT * FROM co_founder_experience WHERE co_founder_id=$1::uuid ORDER BY display_order ASC`, id),
    prisma.$queryRawUnsafe(`SELECT * FROM co_founder_skills WHERE co_founder_id=$1::uuid ORDER BY display_order ASC`, id),
    prisma.$queryRawUnsafe(`SELECT * FROM co_founder_achievements WHERE co_founder_id=$1::uuid ORDER BY display_order ASC`, id),
    prisma.$queryRawUnsafe(`SELECT * FROM co_founder_gallery WHERE co_founder_id=$1::uuid ORDER BY display_order ASC`, id),
    prisma.$queryRawUnsafe(`SELECT * FROM co_founder_social_links WHERE co_founder_id=$1::uuid AND is_active=true AND is_public=true AND profile_url IS NOT NULL AND TRIM(profile_url) <> '' ORDER BY display_order ASC`, id),
  ]);
  return { ...row, education, experience, skills, achievements, gallery, social_links };
}

// ─────────────────────────────────────────────────────────────
// ADMIN
// ─────────────────────────────────────────────────────────────

export async function listAdmin() {
  return prisma.co_founders.findMany({
    orderBy: { created_at: 'desc' },
    include: {
      _count: {
        select: { education: true, experience: true, gallery: true, social_links: true },
      },
    },
  });
}

export async function getById(id) {
  return prisma.co_founders.findUnique({
    where: { id },
    include: {
      education: { orderBy: { display_order: 'asc' } },
      experience: { orderBy: { display_order: 'asc' } },
      skills: { orderBy: { display_order: 'asc' } },
      achievements: { orderBy: { display_order: 'asc' } },
      gallery: { orderBy: { display_order: 'asc' } },
      social_links: { orderBy: { display_order: 'asc' } },
    },
  });
}

export async function create(data) {
  if (!data.full_name || !String(data.full_name).trim()) {
    throw new Error('full_name is required');
  }

  const slug = await ensureUniqueSlug(data.full_name);
  const safeData = sanitize(data);

  if (!safeData.status) safeData.status = 'DRAFT';
  if (!safeData.visibility) safeData.visibility = 'PUBLIC';
  if (safeData.languages === null) safeData.languages = [];
  if (safeData.interests === null) safeData.interests = [];
  if (safeData.expertise === null) safeData.expertise = [];
  if (safeData.status === 'PUBLISHED') safeData.published_at = new Date();

  return prisma.co_founders.create({
    data: { slug, ...safeData },
  });
}

export async function update(id, data) {
  const safeData = sanitize(data);
  if (safeData.status === 'PUBLISHED' && !data.published_at) {
    safeData.published_at = new Date();
  }
  return prisma.co_founders.update({ where: { id }, data: safeData });
}

export async function remove(id) {
  return prisma.co_founders.delete({ where: { id } });
}

// ─────────────────────────────────────────────────────────────
// NESTED RECORDS
// ─────────────────────────────────────────────────────────────

// Education
export async function addEducation(coFounderId, data) {
  const clean = {};
  const fields = ['institution', 'qualification', 'field_of_study', 'education_level', 'description', 'document_url'];
  fields.forEach((f) => { if (data[f]) clean[f] = data[f]; });
  if (data.start_year) clean.start_year = Number(data.start_year);
  if (data.completion_year) clean.completion_year = Number(data.completion_year);
  if (data.display_order !== undefined) clean.display_order = Number(data.display_order) || 0;
  if (!clean.institution) throw new Error('institution is required');

  return prisma.co_founder_education.create({
    data: { co_founder_id: coFounderId, ...clean },
  });
}

export async function updateEducation(id, data) {
  return prisma.co_founder_education.update({ where: { id }, data });
}

export async function deleteEducation(id) {
  return prisma.co_founder_education.delete({ where: { id } });
}

// Experience
export async function addExperience(coFounderId, data) {
  const clean = {};
  const fields = ['organization', 'position', 'employment_type', 'description', 'responsibilities', 'achievements'];
  fields.forEach((f) => { if (data[f]) clean[f] = data[f]; });
  if (data.start_date) clean.start_date = new Date(data.start_date);
  if (data.end_date) clean.end_date = new Date(data.end_date);
  if (data.is_current !== undefined) clean.is_current = Boolean(data.is_current);
  if (data.skills && Array.isArray(data.skills)) clean.skills = data.skills;
  if (data.display_order !== undefined) clean.display_order = Number(data.display_order) || 0;
  if (!clean.organization) throw new Error('organization is required');

  return prisma.co_founder_experience.create({
    data: { co_founder_id: coFounderId, ...clean },
  });
}

export async function updateExperience(id, data) {
  return prisma.co_founder_experience.update({ where: { id }, data });
}

export async function deleteExperience(id) {
  return prisma.co_founder_experience.delete({ where: { id } });
}

// Skills
export async function addSkill(coFounderId, data) {
  if (!data.name) throw new Error('name is required');
  const clean = { name: data.name };
  if (data.category) clean.category = data.category;
  if (data.proficiency) clean.proficiency = data.proficiency;
  if (data.display_order !== undefined) clean.display_order = Number(data.display_order) || 0;

  return prisma.co_founder_skills.create({
    data: { co_founder_id: coFounderId, ...clean },
  });
}

export async function updateSkill(id, data) {
  return prisma.co_founder_skills.update({ where: { id }, data });
}

export async function deleteSkill(id) {
  return prisma.co_founder_skills.delete({ where: { id } });
}

// Achievements
export async function addAchievement(coFounderId, data) {
  if (!data.title) throw new Error('title is required');
  const clean = { title: data.title };
  if (data.description) clean.description = data.description;
  if (data.year) clean.year = Number(data.year);
  if (data.category) clean.category = data.category;
  if (data.display_order !== undefined) clean.display_order = Number(data.display_order) || 0;

  return prisma.co_founder_achievements.create({
    data: { co_founder_id: coFounderId, ...clean },
  });
}

export async function updateAchievement(id, data) {
  return prisma.co_founder_achievements.update({ where: { id }, data });
}

export async function deleteAchievement(id) {
  return prisma.co_founder_achievements.delete({ where: { id } });
}

// Gallery
export async function addGalleryItem(coFounderId, data) {
  if (!data.media_url) throw new Error('media_url is required');
  const clean = {
    media_url: data.media_url,
    media_type: data.media_type || 'IMAGE',
  };
  if (data.caption) clean.caption = data.caption;
  if (data.description) clean.description = data.description;
  if (data.display_order !== undefined) clean.display_order = Number(data.display_order) || 0;

  return prisma.co_founder_gallery.create({
    data: { co_founder_id: coFounderId, ...clean },
  });
}

export async function deleteGalleryItem(id) {
  return prisma.co_founder_gallery.delete({ where: { id } });
}

// Social links
export async function addSocialLink(coFounderId, data) {
  if (!data.platform) throw new Error('platform is required');
  if (!data.profile_url) throw new Error('profile_url is required');
  if (!/^https?:\/\//i.test(data.profile_url)) {
    throw new Error('profile_url must start with http:// or https://');
  }
  const clean = {
    platform: data.platform,
    profile_url: data.profile_url,
  };
  if (data.label) clean.label = data.label;
  if (data.is_active !== undefined) clean.is_active = Boolean(data.is_active);
  if (data.is_public !== undefined) clean.is_public = Boolean(data.is_public);
  if (data.display_order !== undefined) clean.display_order = Number(data.display_order) || 0;

  return prisma.co_founder_social_links.create({
    data: { co_founder_id: coFounderId, ...clean },
  });
}

export async function updateSocialLink(id, data) {
  if (data.profile_url && !/^https?:\/\//i.test(data.profile_url)) {
    throw new Error('profile_url must start with http:// or https://');
  }
  return prisma.co_founder_social_links.update({ where: { id }, data });
}

export async function deleteSocialLink(id) {
  return prisma.co_founder_social_links.delete({ where: { id } });
}