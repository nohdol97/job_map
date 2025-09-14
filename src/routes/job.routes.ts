import { Router } from 'express';
import { JobController } from '../controllers/job.controller';
import { validateRequest } from '../middleware/validateRequest';
import { jobFilterSchema, paginationSchema } from '../validators/job.validator';

const router = Router();
const jobController = new JobController();

// Get all jobs with filtering and pagination
router.get('/',
  validateRequest(jobFilterSchema, 'query'),
  validateRequest(paginationSchema, 'query'),
  jobController.getAllJobs
);

// Get job by ID
router.get('/:id', jobController.getJobById);

// Get jobs by company
router.get('/company/:companyId',
  validateRequest(paginationSchema, 'query'),
  jobController.getJobsByCompany
);

// Get jobs within radius of coordinates
router.get('/nearby/:lat/:lng/:radius',
  validateRequest(paginationSchema, 'query'),
  jobController.getNearbyJobs
);

// Create new job posting (admin only)
router.post('/', jobController.createJob);

// Update job posting
router.put('/:id', jobController.updateJob);

// Delete job posting
router.delete('/:id', jobController.deleteJob);

// Get job statistics
router.get('/stats/overview', jobController.getJobStats);

export default router;