import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// GET /api/v1/news — list published articles
router.get('/news', async (req, res) => {
  try {
    const lang = ['en', 'rw', 'fr'].includes(String(req.query.lang))
      ? String(req.query.lang)
      : 'en';
    const articles = await prisma.articles.findMany({
      where: { is_published: true },
      orderBy: [{ published_at: 'desc' }, { created_at: 'desc' }],
      select: {
        id: true,
        slug: true,
        title_en: true,
        title_rw: true,
        title_fr: true,
        body_en: true,
        body_rw: true,
        body_fr: true,
        category: true,
        cover_image: true,
        is_featured: true,
        published_at: true,
      },
    });

    // Return only the summary for the list — full body comes from the detail endpoint
    const summaries = articles.map((a) => {
      const body = a[`body_${lang}`] || a.body_en || '';
      return {
        id: a.id,
        slug: a.slug,
        title_en: a.title_en,
        title_rw: a.title_rw,
        title_fr: a.title_fr,
        excerpt: body.slice(0, 180) + (body.length > 180 ? '...' : ''),
        category: a.category,
        cover_image: a.cover_image,
        is_featured: a.is_featured,
        published_at: a.published_at,
      };
    });

    res.json(summaries);
  } catch (err) {
    console.error('news_list_error', err);
    res.status(500).json({ error: 'Unable to load news' });
  }
});

// GET /api/v1/news/:slug — single article by slug
router.get('/news/:slug', async (req, res) => {
  try {
    const article = await prisma.articles.findFirst({
      where: { slug: req.params.slug, is_published: true },
    });
    if (!article) {
      return res.status(404).json({ error: 'Article not found' });
    }
    res.json(article);
  } catch (err) {
    console.error('news_detail_error', err);
    res.status(500).json({ error: 'Unable to load article' });
  }
});

export default router;