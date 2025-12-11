import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { scrapeUrl } from '../services/scraper';
import { summarizeContent } from '../services/ai';

const router = Router();
const prisma = new PrismaClient();

// GET /api/v1/links - List all links for user
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    // Debug logging
    // console.log("DB URL defined:", !!process.env.DATABASE_URL);
    
    const links = await prisma.link.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(links);
  } catch (error: any) {
    console.error('GET /links Error:', error);
    res.status(500).json({ error: 'Failed to fetch links', details: error.message });
  }
});

// POST /api/v1/links - Create new link
router.post('/', async (req: Request, res: Response) => {
  try {
    const { url } = req.body;
    const userId = req.user!.id;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    // 1. Scrape
    let scrapedData = { title: url, text: '' };
    try {
        scrapedData = await scrapeUrl(url);
    } catch (e) {
        console.warn("Scraping failed, proceeding with URL only");
    }

    // 2. Summarize
    let aiData = { summary: '', tags: [] as string[] };
    if (scrapedData.text) {
        aiData = await summarizeContent(scrapedData.text);
    }

    // 3. Save
    const link = await prisma.link.create({
      data: {
        url,
        title: scrapedData.title,
        summary: aiData.summary,
        tags: aiData.tags,
        userId,
      },
    });

    res.status(201).json(link);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create link', details: error.message });
  }
});

// PATCH /api/v1/links/:id - Update status
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { isRead } = req.body;
    const userId = req.user!.id;

    const link = await prisma.link.update({
      where: { id, userId }, // Ensure ownership
      data: { isRead },
    });

    res.json(link);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update link' });
  }
});

// DELETE /api/v1/links/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    await prisma.link.delete({
      where: { id, userId },
    });

    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete link' });
  }
});

export default router;
