import { Router } from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validation';
import { protect } from '../middleware/auth';
import * as authController from '../controllers/auth.controller';

const router = Router();

router.post(
  '/register',
  validate([
    body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long')
      .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
      .withMessage('Password must contain at least one letter and one number'),
    body('name').notEmpty().withMessage('Name is required'),
    body('phone').optional().isMobilePhone('ko-KR'),
  ]),
  authController.register
);

router.post(
  '/login',
  validate([
    body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ]),
  authController.login
);

router.post('/logout', authController.logout);

router.post(
  '/forgot-password',
  validate([
    body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  ]),
  authController.forgotPassword
);

router.put(
  '/reset-password/:token',
  validate([
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long')
      .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
      .withMessage('Password must contain at least one letter and one number'),
  ]),
  authController.resetPassword
);

router.get('/me', protect, authController.getMe);

router.put(
  '/update-details',
  protect,
  validate([
    body('email').optional().isEmail().normalizeEmail(),
    body('name').optional().notEmpty(),
    body('phone').optional().isMobilePhone('ko-KR'),
  ]),
  authController.updateDetails
);

router.put(
  '/update-password',
  protect,
  validate([
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long')
      .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
      .withMessage('Password must contain at least one letter and one number'),
  ]),
  authController.updatePassword
);

router.post('/refresh-token', authController.refreshToken);

router.post(
  '/verify-email/:token',
  authController.verifyEmail
);

export default router;