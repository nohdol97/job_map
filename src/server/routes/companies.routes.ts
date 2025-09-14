import { Router } from 'express';
import { body, query, param } from 'express-validator';
import { validate } from '../middleware/validation';
import { protect, authorize } from '../middleware/auth';
import * as companiesController from '../controllers/companies.controller';

const router = Router();

// Public routes
router.get(
  '/',
  validate([
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('keyword').optional().isString(),
    query('industry').optional().isString(),
    query('size').optional().isIn(['스타트업', '중소기업', '중견기업', '대기업']),
  ]),
  companiesController.getCompanies
);

router.get(
  '/:id',
  validate([
    param('id').isString().withMessage('Company ID is required'),
  ]),
  companiesController.getCompanyById
);

router.get(
  '/:id/jobs',
  validate([
    param('id').isString().withMessage('Company ID is required'),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ]),
  companiesController.getCompanyJobs
);

router.get(
  '/:id/reviews',
  validate([
    param('id').isString().withMessage('Company ID is required'),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
  ]),
  companiesController.getCompanyReviews
);

// Protected routes
router.post(
  '/:id/follow',
  protect,
  validate([
    param('id').isString().withMessage('Company ID is required'),
  ]),
  companiesController.followCompany
);

router.delete(
  '/:id/follow',
  protect,
  validate([
    param('id').isString().withMessage('Company ID is required'),
  ]),
  companiesController.unfollowCompany
);

router.post(
  '/:id/reviews',
  protect,
  validate([
    param('id').isString().withMessage('Company ID is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('title').notEmpty().withMessage('Title is required'),
    body('content').notEmpty().withMessage('Content is required'),
    body('pros').optional().isString(),
    body('cons').optional().isString(),
  ]),
  companiesController.createReview
);

// Admin routes
router.post(
  '/',
  protect,
  authorize('admin'),
  validate([
    body('name').notEmpty().withMessage('Name is required'),
    body('industry').notEmpty().withMessage('Industry is required'),
    body('size').isIn(['스타트업', '중소기업', '중견기업', '대기업']),
    body('location').notEmpty().withMessage('Location is required'),
    body('description').optional().isString(),
    body('website').optional().isURL(),
    body('logo').optional().isURL(),
  ]),
  companiesController.createCompany
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  validate([
    param('id').isString().withMessage('Company ID is required'),
    body('name').optional().notEmpty(),
    body('industry').optional().notEmpty(),
    body('size').optional().isIn(['스타트업', '중소기업', '중견기업', '대기업']),
    body('location').optional().notEmpty(),
    body('website').optional().isURL(),
    body('logo').optional().isURL(),
  ]),
  companiesController.updateCompany
);

router.delete(
  '/:id',
  protect,
  authorize('admin'),
  validate([
    param('id').isString().withMessage('Company ID is required'),
  ]),
  companiesController.deleteCompany
);

export default router;