import { Router } from 'express';
import { BookmarkController } from '../controllers/bookmark.controller';
import { authenticateUser } from '../middleware/auth';

const router = Router();
const bookmarkController = new BookmarkController();

// All bookmark routes require authentication
router.use(authenticateUser);

// Get user's bookmarks
router.get('/', bookmarkController.getUserBookmarks);

// Add bookmark
router.post('/', bookmarkController.addBookmark);

// Remove bookmark
router.delete('/:id', bookmarkController.removeBookmark);

// Check if job is bookmarked
router.get('/check/:jobId', bookmarkController.checkBookmark);

// Get bookmark statistics
router.get('/stats', bookmarkController.getBookmarkStats);

export default router;