import { Router } from 'express';
import { CompanyController } from '../controllers/company.controller';
import { validateRequest } from '../middleware/validateRequest';
import { paginationSchema } from '../validators/job.validator';

const router = Router();
const companyController = new CompanyController();

// Get all companies
router.get('/',
  validateRequest(paginationSchema, 'query'),
  companyController.getAllCompanies
);

// Get company by ID
router.get('/:id', companyController.getCompanyById);

// Search companies
router.get('/search/:query',
  validateRequest(paginationSchema, 'query'),
  companyController.searchCompanies
);

// Create new company
router.post('/', companyController.createCompany);

// Update company
router.put('/:id', companyController.updateCompany);

// Delete company
router.delete('/:id', companyController.deleteCompany);

// Get company statistics
router.get('/:id/stats', companyController.getCompanyStats);

export default router;