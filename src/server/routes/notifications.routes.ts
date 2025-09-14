import { Router } from 'express';
import { body, query, param } from 'express-validator';
import { validate } from '../middleware/validation';
import { protect } from '../middleware/auth';
import * as notificationsController from '../controllers/notifications.controller';

const router = Router();

// All routes require authentication
router.use(protect);

router.get(
  '/',
  validate([
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('unreadOnly').optional().isBoolean(),
    query('type').optional().isIn(['job', 'company', 'system']),
  ]),
  notificationsController.getNotifications
);

router.get('/unread-count', notificationsController.getUnreadCount);

router.put(
  '/:id/read',
  validate([
    param('id').isString().withMessage('Notification ID is required'),
  ]),
  notificationsController.markAsRead
);

router.put('/mark-all-read', notificationsController.markAllAsRead);

router.delete(
  '/:id',
  validate([
    param('id').isString().withMessage('Notification ID is required'),
  ]),
  notificationsController.deleteNotification
);

router.post(
  '/preferences',
  validate([
    body('emailNotifications').optional().isBoolean(),
    body('pushNotifications').optional().isBoolean(),
    body('jobAlerts').optional().isBoolean(),
    body('companyUpdates').optional().isBoolean(),
    body('weeklyDigest').optional().isBoolean(),
  ]),
  notificationsController.updatePreferences
);

router.get('/preferences', notificationsController.getPreferences);

router.post(
  '/subscribe',
  validate([
    body('type').isIn(['job', 'company']).withMessage('Type must be job or company'),
    body('criteria').isObject().withMessage('Criteria must be an object'),
    body('frequency').optional().isIn(['instant', 'daily', 'weekly']),
  ]),
  notificationsController.createSubscription
);

router.get('/subscriptions', notificationsController.getSubscriptions);

router.delete(
  '/subscriptions/:id',
  validate([
    param('id').isString().withMessage('Subscription ID is required'),
  ]),
  notificationsController.deleteSubscription
);

export default router;