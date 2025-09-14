import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { userValidation } from '../validators/user.validation';

const router = Router();
const userController = new UserController();

// All routes require authentication
router.use(authenticate);

// Profile management
router.get('/profile', userController.getProfile);
router.put('/profile', validate(userValidation.updateProfile), userController.updateProfile);
router.delete('/profile', userController.deleteAccount);

// User preferences
router.get('/preferences', userController.getPreferences);
router.put('/preferences', validate(userValidation.updatePreferences), userController.updatePreferences);

// Job preferences
router.get('/job-preferences', userController.getJobPreferences);
router.put('/job-preferences', validate(userValidation.updateJobPreferences), userController.updateJobPreferences);

// Saved searches
router.get('/saved-searches', userController.getSavedSearches);
router.post('/saved-searches', validate(userValidation.createSavedSearch), userController.createSavedSearch);
router.put('/saved-searches/:id', validate(userValidation.updateSavedSearch), userController.updateSavedSearch);
router.delete('/saved-searches/:id', validate(userValidation.deleteSavedSearch), userController.deleteSavedSearch);

// Activity history
router.get('/activity', userController.getActivityHistory);
router.get('/viewed-jobs', userController.getViewedJobs);
router.get('/applied-jobs', userController.getAppliedJobs);
router.post('/applied-jobs/:jobId', validate(userValidation.markAsApplied), userController.markJobAsApplied);

// Notification settings
router.get('/notification-settings', userController.getNotificationSettings);
router.put('/notification-settings', validate(userValidation.updateNotificationSettings), userController.updateNotificationSettings);

export default router;