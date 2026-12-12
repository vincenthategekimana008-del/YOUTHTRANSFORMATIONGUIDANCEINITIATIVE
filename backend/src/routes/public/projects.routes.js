import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Public list of published projects
router.get('/projects', async (_req, res) => {
  try {
    const projects = await prisma.projects.findMany({
      where: { is_published: true },
      orderBy: [{ starts_on: 'desc' }, { created_at: 'desc' }],
      select: {
        id: true,
        slug: true,
        title_en: true,
        summary_en: true,
        status: true,
        location: true,
        beneficiaries: true,
        starts_on: true,
        ends_on: true,
        cover_image: true,
        is_published: true,
      },
    });
    res.json(projects);
  } catch (err) {
    console.error('projects_list_error', err);
    res.status(500).json({ error: 'Unable to load projects' });
  }
});

// Public project by slug
router.get('/projects/:slug', async (req, res) => {
  try {
    const project = await prisma.projects.findFirst({
      where: { slug: req.params.slug, is_published: true },
    });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: 'Unable to load project' });
  }
});

export default router;