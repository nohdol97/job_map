import { AuthService } from '../auth-service'
import { prisma } from '@/lib/prisma'
import { JWTManager } from '../jwt'
import { PasswordManager } from '../password'
import { SessionManager } from '../session'
import { AuthMiddleware } from '../middleware'

// Mock dependencies
jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    session: {
      create: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
  },
}))

jest.mock('../jwt')
jest.mock('../password')
jest.mock('../session')
jest.mock('../middleware')

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        name: 'Test User',
        role: 'USER',
      }

      const mockAccessToken = 'access-token'
      const mockRefreshToken = 'refresh-token'

      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(null)
      ;(PasswordManager.validatePasswordStrength as jest.Mock).mockReturnValue({
        isValid: true,
        errors: [],
      })
      ;(PasswordManager.hashPassword as jest.Mock).mockResolvedValue('hashed-password')
      ;(prisma.user.create as jest.Mock).mockResolvedValue(mockUser)
      ;(JWTManager.generateAccessToken as jest.Mock).mockReturnValue(mockAccessToken)
      ;(JWTManager.generateRefreshToken as jest.Mock).mockResolvedValue(mockRefreshToken)

      const result = await AuthService.register({
        email: 'test@example.com',
        password: 'SecurePass123!',
        name: 'Test User',
      })

      expect(result).toEqual({
        user: mockUser,
        tokens: {
          accessToken: mockAccessToken,
          refreshToken: mockRefreshToken,
        },
      })

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      })
      expect(PasswordManager.validatePasswordStrength).toHaveBeenCalledWith('SecurePass123!')
      expect(PasswordManager.hashPassword).toHaveBeenCalledWith('SecurePass123!')
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: {
          email: 'test@example.com',
          password: 'hashed-password',
          name: 'Test User',
          role: 'USER',
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
        },
      })
    })

    it('should throw error if email already exists', async () => {
      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'existing-user',
        email: 'test@example.com',
      })

      await expect(
        AuthService.register({
          email: 'test@example.com',
          password: 'SecurePass123!',
        })
      ).rejects.toThrow('Email already registered')
    })

    it('should throw error if password is weak', async () => {
      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(null)
      ;(PasswordManager.validatePasswordStrength as jest.Mock).mockReturnValue({
        isValid: false,
        errors: ['Password is too weak', 'Must contain special characters'],
      })

      await expect(
        AuthService.register({
          email: 'test@example.com',
          password: 'weak',
        })
      ).rejects.toThrow('Password is too weak, Must contain special characters')
    })
  })

  describe('login', () => {
    it('should login user successfully', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        name: 'Test User',
        password: 'hashed-password',
        role: 'USER',
        isActive: true,
        emailVerified: true,
      }

      const mockAccessToken = 'access-token'
      const mockRefreshToken = 'refresh-token'
      const mockSessionToken = 'session-token'

      ;(AuthMiddleware.checkLoginAttempts as jest.Mock).mockResolvedValue(true)
      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser)
      ;(PasswordManager.verifyPassword as jest.Mock).mockResolvedValue(true)
      ;(AuthMiddleware.recordLoginSuccess as jest.Mock).mockResolvedValue(undefined)
      ;(JWTManager.generateAccessToken as jest.Mock).mockReturnValue(mockAccessToken)
      ;(JWTManager.generateRefreshToken as jest.Mock).mockResolvedValue(mockRefreshToken)
      ;(SessionManager.createSession as jest.Mock).mockResolvedValue(mockSessionToken)

      const result = await AuthService.login({
        email: 'test@example.com',
        password: 'SecurePass123!',
        rememberMe: true,
        userAgent: 'Mozilla/5.0',
        ipAddress: '127.0.0.1',
      })

      expect(result).toEqual({
        user: {
          id: 'user-123',
          email: 'test@example.com',
          name: 'Test User',
          role: 'USER',
        },
        tokens: {
          accessToken: mockAccessToken,
          refreshToken: mockRefreshToken,
        },
        sessionToken: mockSessionToken,
      })

      expect(AuthMiddleware.checkLoginAttempts).toHaveBeenCalledWith('test@example.com')
      expect(PasswordManager.verifyPassword).toHaveBeenCalledWith('SecurePass123!', 'hashed-password')
      expect(AuthMiddleware.recordLoginSuccess).toHaveBeenCalledWith('user-123')
      expect(SessionManager.createSession).toHaveBeenCalledWith({
        userId: 'user-123',
        userAgent: 'Mozilla/5.0',
        ipAddress: '127.0.0.1',
      })
    })

    it('should throw error if account is locked', async () => {
      ;(AuthMiddleware.checkLoginAttempts as jest.Mock).mockResolvedValue(false)

      await expect(
        AuthService.login({
          email: 'test@example.com',
          password: 'SecurePass123!',
        })
      ).rejects.toThrow('Account locked due to too many failed attempts')
    })

    it('should throw error if user not found', async () => {
      ;(AuthMiddleware.checkLoginAttempts as jest.Mock).mockResolvedValue(true)
      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(null)
      ;(AuthMiddleware.recordLoginFailure as jest.Mock).mockResolvedValue(undefined)

      await expect(
        AuthService.login({
          email: 'test@example.com',
          password: 'wrong-password',
        })
      ).rejects.toThrow('Invalid credentials')

      expect(AuthMiddleware.recordLoginFailure).toHaveBeenCalledWith('test@example.com')
    })

    it('should throw error if account is inactive', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        password: 'hashed-password',
        isActive: false,
      }

      ;(AuthMiddleware.checkLoginAttempts as jest.Mock).mockResolvedValue(true)
      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser)

      await expect(
        AuthService.login({
          email: 'test@example.com',
          password: 'SecurePass123!',
        })
      ).rejects.toThrow('Account is inactive')
    })

    it('should throw error if password is incorrect', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        password: 'hashed-password',
        isActive: true,
      }

      ;(AuthMiddleware.checkLoginAttempts as jest.Mock).mockResolvedValue(true)
      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser)
      ;(PasswordManager.verifyPassword as jest.Mock).mockResolvedValue(false)
      ;(AuthMiddleware.recordLoginFailure as jest.Mock).mockResolvedValue(undefined)

      await expect(
        AuthService.login({
          email: 'test@example.com',
          password: 'wrong-password',
        })
      ).rejects.toThrow('Invalid credentials')

      expect(AuthMiddleware.recordLoginFailure).toHaveBeenCalledWith('test@example.com')
    })

    it('should not generate refresh token if rememberMe is false', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        name: 'Test User',
        password: 'hashed-password',
        role: 'USER',
        isActive: true,
        emailVerified: true,
      }

      const mockAccessToken = 'access-token'
      const mockSessionToken = 'session-token'

      ;(AuthMiddleware.checkLoginAttempts as jest.Mock).mockResolvedValue(true)
      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser)
      ;(PasswordManager.verifyPassword as jest.Mock).mockResolvedValue(true)
      ;(AuthMiddleware.recordLoginSuccess as jest.Mock).mockResolvedValue(undefined)
      ;(JWTManager.generateAccessToken as jest.Mock).mockReturnValue(mockAccessToken)
      ;(SessionManager.createSession as jest.Mock).mockResolvedValue(mockSessionToken)

      const result = await AuthService.login({
        email: 'test@example.com',
        password: 'SecurePass123!',
        rememberMe: false,
      })

      expect(result.tokens.refreshToken).toBeUndefined()
      expect(JWTManager.generateRefreshToken).not.toHaveBeenCalled()
    })
  })

  describe('logout', () => {
    it('should logout user successfully', async () => {
      ;(JWTManager.revokeRefreshToken as jest.Mock).mockResolvedValue(undefined)
      ;(SessionManager.destroySession as jest.Mock).mockResolvedValue(undefined)

      await AuthService.logout('token-123', 'session-123')

      expect(JWTManager.revokeRefreshToken).toHaveBeenCalledWith('token-123')
      expect(SessionManager.destroySession).toHaveBeenCalledWith('session-123')
    })

    it('should handle logout errors gracefully', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation()
      ;(JWTManager.revokeRefreshToken as jest.Mock).mockRejectedValue(new Error('Token error'))

      await AuthService.logout('token-123', 'session-123')

      expect(consoleErrorSpy).toHaveBeenCalledWith('Logout error:', expect.any(Error))
      consoleErrorSpy.mockRestore()
    })
  })

  describe('logoutAllDevices', () => {
    it('should logout from all devices', async () => {
      ;(JWTManager.revokeAllUserTokens as jest.Mock).mockResolvedValue(undefined)
      ;(SessionManager.destroyAllUserSessions as jest.Mock).mockResolvedValue(undefined)

      await AuthService.logoutAllDevices('user-123')

      expect(JWTManager.revokeAllUserTokens).toHaveBeenCalledWith('user-123')
      expect(SessionManager.destroyAllUserSessions).toHaveBeenCalledWith('user-123')
    })
  })

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const mockUser = {
        password: 'old-hashed-password',
      }

      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser)
      ;(PasswordManager.verifyPassword as jest.Mock).mockResolvedValue(true)
      ;(PasswordManager.validatePasswordStrength as jest.Mock).mockReturnValue({
        isValid: true,
        errors: [],
      })
      ;(PasswordManager.hashPassword as jest.Mock).mockResolvedValue('new-hashed-password')
      ;(prisma.user.update as jest.Mock).mockResolvedValue(undefined)
      ;(JWTManager.revokeAllUserTokens as jest.Mock).mockResolvedValue(undefined)
      ;(SessionManager.destroyAllUserSessions as jest.Mock).mockResolvedValue(undefined)

      await AuthService.changePassword('user-123', 'OldPass123!', 'NewPass123!')

      expect(PasswordManager.verifyPassword).toHaveBeenCalledWith('OldPass123!', 'old-hashed-password')
      expect(PasswordManager.validatePasswordStrength).toHaveBeenCalledWith('NewPass123!')
      expect(PasswordManager.hashPassword).toHaveBeenCalledWith('NewPass123!')
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-123' },
        data: { password: 'new-hashed-password' },
      })
      expect(JWTManager.revokeAllUserTokens).toHaveBeenCalledWith('user-123')
      expect(SessionManager.destroyAllUserSessions).toHaveBeenCalledWith('user-123')
    })

    it('should throw error if user not found', async () => {
      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(null)

      await expect(
        AuthService.changePassword('user-123', 'OldPass123!', 'NewPass123!')
      ).rejects.toThrow('User not found')
    })

    it('should throw error if current password is incorrect', async () => {
      const mockUser = {
        password: 'old-hashed-password',
      }

      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser)
      ;(PasswordManager.verifyPassword as jest.Mock).mockResolvedValue(false)

      await expect(
        AuthService.changePassword('user-123', 'WrongPass123!', 'NewPass123!')
      ).rejects.toThrow('Current password is incorrect')
    })

    it('should throw error if new password is weak', async () => {
      const mockUser = {
        password: 'old-hashed-password',
      }

      ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser)
      ;(PasswordManager.verifyPassword as jest.Mock).mockResolvedValue(true)
      ;(PasswordManager.validatePasswordStrength as jest.Mock).mockReturnValue({
        isValid: false,
        errors: ['Password must be at least 8 characters'],
      })

      await expect(
        AuthService.changePassword('user-123', 'OldPass123!', 'weak')
      ).rejects.toThrow('Password must be at least 8 characters')
    })
  })

  describe('verifyEmail', () => {
    it('should verify email successfully', async () => {
      const mockDate = new Date('2024-01-01')
      jest.useFakeTimers().setSystemTime(mockDate)
      ;(prisma.user.update as jest.Mock).mockResolvedValue(undefined)

      await AuthService.verifyEmail('user-123')

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-123' },
        data: {
          emailVerified: true,
          emailVerifiedAt: mockDate,
        },
      })

      jest.useRealTimers()
    })
  })
})