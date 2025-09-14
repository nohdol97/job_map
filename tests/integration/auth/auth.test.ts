import request from 'supertest';
import app from '../../../src/server/app';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../../src/server/config/environment';

const prisma = new PrismaClient();

describe('Authentication Flow Integration Tests', () => {
  const testUser = {
    email: 'auth.test@example.com',
    password: 'Test123!@#',
    name: 'Auth Test User'
  };

  let authToken: string;
  let refreshToken: string;
  let userId: string;

  beforeAll(async () => {
    // Clean up any existing test user
    await prisma.user.deleteMany({
      where: { email: testUser.email }
    });
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.user.deleteMany({
      where: { email: testUser.email }
    });
    await prisma.$disconnect();
  });

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user successfully', async () => {
      const mockHashedPassword = await bcrypt.hash(testUser.password, 10);
      const mockUser = {
        id: 'new-user-id',
        email: testUser.email,
        password: mockHashedPassword,
        name: testUser.name,
        role: 'USER',
        emailVerified: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce(null);
      (prisma.user.create as jest.Mock).mockResolvedValueOnce(mockUser);

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(testUser)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data.user.email).toBe(testUser.email);
      expect(response.body.data.user).not.toHaveProperty('password');

      userId = response.body.data.user.id;
      authToken = response.body.data.token;
    });

    it('should not register user with existing email', async () => {
      const existingUser = {
        id: 'existing-user',
        email: testUser.email,
        password: 'hashedPassword',
        name: 'Existing User'
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce(existingUser);

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(testUser)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('already exists');
    });

    it('should validate password requirements', async () => {
      const weakPassword = {
        email: 'weak@example.com',
        password: '123',
        name: 'Weak Password User'
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(weakPassword)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('password');
    });

    it('should validate email format', async () => {
      const invalidEmail = {
        email: 'invalid-email',
        password: 'ValidPass123!',
        name: 'Invalid Email User'
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(invalidEmail)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('email');
    });
  });

  describe('POST /api/v1/auth/login', () => {
    beforeEach(async () => {
      const hashedPassword = await bcrypt.hash(testUser.password, 10);
      const mockUser = {
        id: 'test-user-id',
        email: testUser.email,
        password: hashedPassword,
        name: testUser.name,
        role: 'USER',
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
    });

    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data).toHaveProperty('refreshToken');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user.email).toBe(testUser.email);

      authToken = response.body.data.token;
      refreshToken = response.body.data.refreshToken;

      // Verify token is valid
      const decoded = jwt.verify(authToken, env.JWT_SECRET || 'test_secret');
      expect(decoded).toHaveProperty('userId');
    });

    it('should not login with incorrect password', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testUser.email,
          password: 'WrongPassword123!'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid credentials');
    });

    it('should not login with non-existent email', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce(null);

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'AnyPassword123!'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid credentials');
    });

    it('should set secure cookies on login', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        })
        .expect(200);

      const cookies = response.headers['set-cookie'];
      expect(cookies).toBeDefined();

      // Check for auth token cookie
      const authCookie = cookies.find((cookie: string) =>
        cookie.startsWith('authToken=')
      );
      expect(authCookie).toBeDefined();

      if (env.NODE_ENV === 'production') {
        expect(authCookie).toContain('Secure');
        expect(authCookie).toContain('SameSite=Strict');
      }
      expect(authCookie).toContain('HttpOnly');
    });
  });

  describe('GET /api/v1/auth/me', () => {
    it('should return current user with valid token', async () => {
      const mockUser = {
        id: 'test-user-id',
        email: testUser.email,
        name: testUser.name,
        role: 'USER',
        emailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const token = jwt.sign(
        { userId: mockUser.id, email: mockUser.email },
        env.JWT_SECRET || 'test_secret',
        { expiresIn: '1h' }
      );

      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe(testUser.email);
      expect(response.body.data).not.toHaveProperty('password');
    });

    it('should return 401 without token', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Authentication required');
    });

    it('should return 401 with invalid token', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid token');
    });

    it('should return 401 with expired token', async () => {
      const expiredToken = jwt.sign(
        { userId: 'test-user', email: testUser.email },
        env.JWT_SECRET || 'test_secret',
        { expiresIn: '-1h' } // Already expired
      );

      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('expired');
    });
  });

  describe('POST /api/v1/auth/refresh', () => {
    it('should refresh token with valid refresh token', async () => {
      const mockUser = {
        id: 'test-user-id',
        email: testUser.email,
        name: testUser.name
      };

      const validRefreshToken = jwt.sign(
        { userId: mockUser.id, email: mockUser.email, type: 'refresh' },
        env.JWT_SECRET || 'test_secret',
        { expiresIn: '7d' }
      );

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: validRefreshToken })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data).toHaveProperty('refreshToken');

      // Verify new tokens are different from old ones
      expect(response.body.data.token).not.toBe(authToken);
      expect(response.body.data.refreshToken).not.toBe(validRefreshToken);
    });

    it('should reject invalid refresh token', async () => {
      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: 'invalid-refresh-token' })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid refresh token');
    });
  });

  describe('POST /api/v1/auth/logout', () => {
    it('should logout user successfully', async () => {
      const token = jwt.sign(
        { userId: 'test-user', email: testUser.email },
        env.JWT_SECRET || 'test_secret',
        { expiresIn: '1h' }
      );

      const response = await request(app)
        .post('/api/v1/auth/logout')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('logged out');

      // Check that cookies are cleared
      const cookies = response.headers['set-cookie'];
      if (cookies) {
        const authCookie = cookies.find((cookie: string) =>
          cookie.startsWith('authToken=')
        );
        if (authCookie) {
          expect(authCookie).toContain('Max-Age=0');
        }
      }
    });

    it('should allow logout even without token', async () => {
      const response = await request(app)
        .post('/api/v1/auth/logout')
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });

  describe('POST /api/v1/auth/change-password', () => {
    it('should change password with valid current password', async () => {
      const hashedPassword = await bcrypt.hash(testUser.password, 10);
      const mockUser = {
        id: 'test-user-id',
        email: testUser.email,
        password: hashedPassword,
        name: testUser.name
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.user.update as jest.Mock).mockResolvedValue({
        ...mockUser,
        password: 'newHashedPassword'
      });

      const token = jwt.sign(
        { userId: mockUser.id, email: mockUser.email },
        env.JWT_SECRET || 'test_secret',
        { expiresIn: '1h' }
      );

      const response = await request(app)
        .post('/api/v1/auth/change-password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: testUser.password,
          newPassword: 'NewPassword123!@#'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Password changed');
    });

    it('should not change password with incorrect current password', async () => {
      const hashedPassword = await bcrypt.hash(testUser.password, 10);
      const mockUser = {
        id: 'test-user-id',
        email: testUser.email,
        password: hashedPassword,
        name: testUser.name
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const token = jwt.sign(
        { userId: mockUser.id, email: mockUser.email },
        env.JWT_SECRET || 'test_secret',
        { expiresIn: '1h' }
      );

      const response = await request(app)
        .post('/api/v1/auth/change-password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: 'WrongCurrentPassword',
          newPassword: 'NewPassword123!@#'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Current password is incorrect');
    });

    it('should require authentication to change password', async () => {
      const response = await request(app)
        .post('/api/v1/auth/change-password')
        .send({
          currentPassword: testUser.password,
          newPassword: 'NewPassword123!@#'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Authentication required');
    });
  });

  describe('POST /api/v1/auth/forgot-password', () => {
    it('should initiate password reset for existing user', async () => {
      const mockUser = {
        id: 'test-user-id',
        email: testUser.email,
        name: testUser.name
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const response = await request(app)
        .post('/api/v1/auth/forgot-password')
        .send({ email: testUser.email })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('reset instructions');
    });

    it('should return success even for non-existent email (security)', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .post('/api/v1/auth/forgot-password')
        .send({ email: 'nonexistent@example.com' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('reset instructions');
    });
  });

  describe('Protected Routes', () => {
    it('should access protected route with valid token', async () => {
      const mockUser = {
        id: 'test-user-id',
        email: testUser.email,
        role: 'USER'
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const token = jwt.sign(
        { userId: mockUser.id, email: mockUser.email },
        env.JWT_SECRET || 'test_secret',
        { expiresIn: '1h' }
      );

      const response = await request(app)
        .get('/api/v1/users/profile')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should deny access to admin routes for regular users', async () => {
      const mockUser = {
        id: 'test-user-id',
        email: testUser.email,
        role: 'USER'
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const token = jwt.sign(
        { userId: mockUser.id, email: mockUser.email },
        env.JWT_SECRET || 'test_secret',
        { expiresIn: '1h' }
      );

      const response = await request(app)
        .get('/api/v1/admin/users')
        .set('Authorization', `Bearer ${token}`)
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('permission');
    });

    it('should allow admin access with admin role', async () => {
      const mockAdmin = {
        id: 'admin-user-id',
        email: 'admin@example.com',
        role: 'ADMIN'
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockAdmin);

      const token = jwt.sign(
        { userId: mockAdmin.id, email: mockAdmin.email, role: 'ADMIN' },
        env.JWT_SECRET || 'test_secret',
        { expiresIn: '1h' }
      );

      const response = await request(app)
        .get('/api/v1/admin/users')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });
});