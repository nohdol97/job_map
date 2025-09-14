import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { notificationValidation } from '../validators/notification.validation';

const router = Router();
const notificationController = new NotificationController();

// All routes require authentication
router.use(authenticate);

// Get notifications
router.get('/', notificationController.getNotifications);
router.get('/unread', notificationController.getUnreadNotifications);
router.get('/count', notificationController.getNotificationCount);

// Mark notifications
router.put('/:id/read', validate(notificationValidation.markAsRead), notificationController.markAsRead);
router.put('/read-all', notificationController.markAllAsRead);

// Delete notifications
router.delete('/:id', validate(notificationValidation.delete), notificationController.deleteNotification);
router.delete('/', notificationController.clearAllNotifications);

// Notification subscriptions
router.post('/subscribe', validate(notificationValidation.subscribe), notificationController.subscribeToNotifications);
router.delete('/unsubscribe', validate(notificationValidation.unsubscribe), notificationController.unsubscribeFromNotifications);

// Push notification tokens
router.post('/push-token', validate(notificationValidation.registerPushToken), notificationController.registerPushToken);
router.delete('/push-token', validate(notificationValidation.removePushToken), notificationController.removePushToken);

export default router;