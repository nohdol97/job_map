import { Router } from 'express';
import { body, query } from 'express-validator';
import { validate } from '../middleware/validation';
import { protect, authorize } from '../middleware/auth';
import * as crawlerController from '../controllers/crawler.controller';

const router = Router();

// Admin only routes
router.use(protect);
router.use(authorize('admin'));

router.post(
  '/start',
  validate([
    body('sources')
      .optional()
      .isArray()
      .withMessage('Sources must be an array')
      .custom((value) => {
        const validSources = ['saramin', 'jobkorea', 'wanted', 'incruit', 'jobplanet'];
        return value.every((source: string) => validSources.includes(source));
      })
      .withMessage('Invalid source provided'),
    body('maxPages').optional().isInt({ min: 1, max: 100 }),
    body('categories').optional().isArray(),
  ]),
  crawlerController.startCrawling
);

router.post('/stop', crawlerController.stopCrawling);

router.get('/status', crawlerController.getCrawlerStatus);

router.get(
  '/history',
  validate([
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('startDate').optional().isISO8601(),
    query('endDate').optional().isISO8601(),
  ]),
  crawlerController.getCrawlerHistory
);

router.post(
  '/schedule',
  validate([
    body('interval').isInt({ min: 30, max: 1440 }).withMessage('Interval must be between 30 and 1440 minutes'),
    body('sources').optional().isArray(),
    body('enabled').isBoolean(),
  ]),
  crawlerController.scheduleCrawler
);

router.get('/schedule', crawlerController.getSchedule);

router.delete('/schedule', crawlerController.deleteSchedule);

router.post(
  '/geocode',
  validate([
    body('addresses')
      .isArray({ min: 1, max: 100 })
      .withMessage('Addresses must be an array with 1-100 items'),
  ]),
  crawlerController.geocodeAddresses
);

router.get('/statistics', crawlerController.getCrawlerStatistics);

export default router;