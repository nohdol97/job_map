import { Router } from 'express';
import authRoutes from './auth.routes';
import jobsRoutes from './jobs.routes';
import companiesRoutes from './companies.routes';
import crawlerRoutes from './crawler.routes';
import notificationRoutes from './notifications.routes';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// API routes
router.use('/auth', authRoutes);
router.use('/jobs', jobsRoutes);
router.use('/companies', companiesRoutes);
router.use('/crawler', crawlerRoutes);
router.use('/notifications', notificationRoutes);

export default router;