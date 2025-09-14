import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { authenticateUser } from '../middleware/auth';

const router = Router();
const notificationController = new NotificationController();

// All notification routes require authentication
router.use(authenticateUser);

// Get user notifications
router.get('/', notificationController.getUserNotifications);

// Mark notification as read
router.put('/:id/read', notificationController.markAsRead);

// Mark all notifications as read
router.put('/read-all', notificationController.markAllAsRead);

// Delete notification
router.delete('/:id', notificationController.deleteNotification);

// Get notification preferences
router.get('/preferences', notificationController.getPreferences);

// Update notification preferences
router.put('/preferences', notificationController.updatePreferences);

// Subscribe to push notifications
router.post('/subscribe', notificationController.subscribePush);

// Unsubscribe from push notifications
router.post('/unsubscribe', notificationController.unsubscribePush);

export default router;