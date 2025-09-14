import { Router } from 'express';
import { JobController } from '../controllers/job.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { jobValidation } from '../validators/job.validation';

const router = Router();
const jobController = new JobController();

// Public routes
router.get('/', jobController.getAllJobs);
router.get('/search', validate(jobValidation.search), jobController.searchJobs);
router.get('/filter', validate(jobValidation.filter), jobController.filterJobs);
router.get('/map', jobController.getJobsForMap);
router.get('/stats', jobController.getJobStatistics);
router.get('/:id', validate(jobValidation.getById), jobController.getJobById);
router.get('/company/:companyId', validate(jobValidation.getByCompany), jobController.getJobsByCompany);

// Protected routes
router.post('/bookmark/:id', authenticate, validate(jobValidation.bookmark), jobController.bookmarkJob);
router.delete('/bookmark/:id', authenticate, validate(jobValidation.bookmark), jobController.removeBookmark);
router.get('/bookmarks/list', authenticate, jobController.getUserBookmarks);

// Admin routes (for manual updates if needed)
router.post('/crawl', authenticate, jobController.triggerCrawl);
router.put('/:id', authenticate, validate(jobValidation.update), jobController.updateJob);
router.delete('/:id', authenticate, validate(jobValidation.delete), jobController.deleteJob);

export default router;