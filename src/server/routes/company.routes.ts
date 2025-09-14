import { Router } from 'express';
import { CompanyController } from '../controllers/company.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { companyValidation } from '../validators/company.validation';

const router = Router();
const companyController = new CompanyController();

// Public routes
router.get('/', companyController.getAllCompanies);
router.get('/search', validate(companyValidation.search), companyController.searchCompanies);
router.get('/map', companyController.getCompaniesForMap);
router.get('/:id', validate(companyValidation.getById), companyController.getCompanyById);
router.get('/:id/jobs', validate(companyValidation.getJobs), companyController.getCompanyJobs);
router.get('/:id/reviews', validate(companyValidation.getReviews), companyController.getCompanyReviews);

// Protected routes
router.post('/:id/follow', authenticate, validate(companyValidation.follow), companyController.followCompany);
router.delete('/:id/follow', authenticate, validate(companyValidation.follow), companyController.unfollowCompany);
router.get('/following/list', authenticate, companyController.getUserFollowedCompanies);
router.post('/:id/reviews', authenticate, validate(companyValidation.createReview), companyController.createReview);

// Admin routes
router.post('/', authenticate, validate(companyValidation.create), companyController.createCompany);
router.put('/:id', authenticate, validate(companyValidation.update), companyController.updateCompany);
router.delete('/:id', authenticate, validate(companyValidation.delete), companyController.deleteCompany);

export default router;