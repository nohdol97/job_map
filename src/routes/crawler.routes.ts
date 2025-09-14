import { Router } from 'express';
import { CrawlerController } from '../controllers/crawler.controller';
import { authenticateAdmin } from '../middleware/auth';

const router = Router();
const crawlerController = new CrawlerController();

// Trigger manual crawl (admin only)
router.post('/trigger',
  authenticateAdmin,
  crawlerController.triggerCrawl
);

// Get crawler status
router.get('/status',
  authenticateAdmin,
  crawlerController.getCrawlerStatus
);

// Get crawl history
router.get('/history',
  authenticateAdmin,
  crawlerController.getCrawlHistory
);

// Update crawler configuration
router.put('/config',
  authenticateAdmin,
  crawlerController.updateCrawlerConfig
);

// Stop running crawl
router.post('/stop',
  authenticateAdmin,
  crawlerController.stopCrawl
);

export default router;