import { Router } from 'express';
import jobRoutes from './job.routes';
import companyRoutes from './company.routes';
import crawlerRoutes from './crawler.routes';
import geocodeRoutes from './geocode.routes';
import bookmarkRoutes from './bookmark.routes';
import notificationRoutes from './notification.routes';

const router = Router();

// Mount route modules
router.use('/jobs', jobRoutes);
router.use('/companies', companyRoutes);
router.use('/crawler', crawlerRoutes);
router.use('/geocode', geocodeRoutes);
router.use('/bookmarks', bookmarkRoutes);
router.use('/notifications', notificationRoutes);

// API info endpoint
router.get('/', (req, res) => {
  res.json({
    message: 'Job Posting Map API',
    version: '1.0.0',
    endpoints: {
      jobs: '/api/jobs',
      companies: '/api/companies',
      crawler: '/api/crawler',
      geocode: '/api/geocode',
      bookmarks: '/api/bookmarks',
      notifications: '/api/notifications'
    }
  });
});

export default router;