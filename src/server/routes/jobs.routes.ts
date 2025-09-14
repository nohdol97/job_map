import { Router } from 'express';
import { body, query, param } from 'express-validator';
import { validate } from '../middleware/validation';
import { protect, authorize } from '../middleware/auth';
import * as jobsController from '../controllers/jobs.controller';

const router = Router();

// Public routes
router.get(
  '/',
  validate([
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('keyword').optional().isString(),
    query('location').optional().isString(),
    query('jobType').optional().isIn(['정규직', '계약직', '인턴', '파트타임', '프리랜서']),
    query('experience').optional().isIn(['신입', '경력', '경력무관']),
    query('salary').optional().isInt({ min: 0 }),
    query('companyName').optional().isString(),
    query('lat').optional().isFloat(),
    query('lng').optional().isFloat(),
    query('radius').optional().isInt({ min: 1, max: 50 }),
  ]),
  jobsController.getJobs
);

router.get(
  '/map',
  validate([
    query('swLat').isFloat().withMessage('Southwest latitude is required'),
    query('swLng').isFloat().withMessage('Southwest longitude is required'),
    query('neLat').isFloat().withMessage('Northeast latitude is required'),
    query('neLng').isFloat().withMessage('Northeast longitude is required'),
    query('zoom').optional().isInt({ min: 5, max: 20 }),
  ]),
  jobsController.getJobsInBounds
);

router.get(
  '/statistics',
  jobsController.getJobStatistics
);

router.get(
  '/:id',
  validate([
    param('id').isString().withMessage('Job ID is required'),
  ]),
  jobsController.getJobById
);

// Protected routes (require authentication)
router.post(
  '/:id/bookmark',
  protect,
  validate([
    param('id').isString().withMessage('Job ID is required'),
  ]),
  jobsController.bookmarkJob
);

router.delete(
  '/:id/bookmark',
  protect,
  validate([
    param('id').isString().withMessage('Job ID is required'),
  ]),
  jobsController.removeBookmark
);

// Admin routes
router.post(
  '/',
  protect,
  authorize('admin'),
  validate([
    body('title').notEmpty().withMessage('Title is required'),
    body('company').notEmpty().withMessage('Company is required'),
    body('location').notEmpty().withMessage('Location is required'),
    body('jobType').isIn(['정규직', '계약직', '인턴', '파트타임', '프리랜서']),
    body('experience').isIn(['신입', '경력', '경력무관']),
    body('description').notEmpty().withMessage('Description is required'),
    body('requirements').optional().isArray(),
    body('benefits').optional().isArray(),
    body('salary').optional().isObject(),
    body('deadline').optional().isISO8601(),
  ]),
  jobsController.createJob
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  validate([
    param('id').isString().withMessage('Job ID is required'),
    body('title').optional().notEmpty(),
    body('company').optional().notEmpty(),
    body('location').optional().notEmpty(),
    body('jobType').optional().isIn(['정규직', '계약직', '인턴', '파트타임', '프리랜서']),
    body('experience').optional().isIn(['신입', '경력', '경력무관']),
  ]),
  jobsController.updateJob
);

router.delete(
  '/:id',
  protect,
  authorize('admin'),
  validate([
    param('id').isString().withMessage('Job ID is required'),
  ]),
  jobsController.deleteJob
);

export default router;