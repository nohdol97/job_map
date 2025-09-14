import { prisma } from '@/lib/prisma';
import { JWTManager } from './jwt';
import { PasswordManager } from './password';
import { SessionManager } from './session';
import { PermissionManager } from './permissions';
import { AuthMiddleware } from './middleware';

export interface RegisterData {
  email: string;
  password: string;
  name?: string;
  role?: string;
}

export interface LoginData {
  email: string;
  password: string;
  rememberMe?: boolean;
  userAgent?: string;
  ipAddress?: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    name: string | null;
    role: string;
  };
  tokens: {
    accessToken: string;
    refreshToken?: string;
  };
  sessionToken?: string;
}

export class AuthService {
  /**
   * 사용자 등록
   */
  static async register(data: RegisterData): Promise<AuthResponse> {
    // 이메일 중복 확인
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error('Email already registered');
    }

    // 비밀번호 강도 검증
    const passwordValidation = PasswordManager.validatePasswordStrength(data.password);
    if (!passwordValidation.isValid) {
      throw new Error(passwordValidation.errors.join(', '));
    }

    // 비밀번호 해싱
    const hashedPassword = await PasswordManager.hashPassword(data.password);

    // 사용자 생성
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        role: data.role || 'USER',
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    // 토큰 생성
    const accessToken = JWTManager.generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = await JWTManager.generateRefreshToken(user.id);

    return {
      user,
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  }

  /**
   * 로그인
   */
  static async login(data: LoginData): Promise<AuthResponse> {
    // 로그인 시도 제한 확인
    const canAttempt = await AuthMiddleware.checkLoginAttempts(data.email);
    if (!canAttempt) {
      throw new Error('Account locked due to too many failed attempts');
    }

    // 사용자 조회
    const user = await prisma.user.findUnique({
      where: { email: data.email },
      select: {
        id: true,
        email: true,
        name: true,
        password: true,
        role: true,
        isActive: true,
        emailVerified: true,
      },
    });

    if (!user || !user.password) {
      await AuthMiddleware.recordLoginFailure(data.email);
      throw new Error('Invalid credentials');
    }

    // 계정 활성 상태 확인
    if (!user.isActive) {
      throw new Error('Account is inactive');
    }

    // 비밀번호 검증
    const isValidPassword = await PasswordManager.verifyPassword(
      data.password,
      user.password
    );

    if (!isValidPassword) {
      await AuthMiddleware.recordLoginFailure(data.email);
      throw new Error('Invalid credentials');
    }

    // 로그인 성공 기록
    await AuthMiddleware.recordLoginSuccess(user.id);

    // 토큰 생성
    const accessToken = JWTManager.generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    let refreshToken: string | undefined;
    if (data.rememberMe) {
      refreshToken = await JWTManager.generateRefreshToken(user.id);
    }

    // 세션 생성
    const sessionToken = await SessionManager.createSession({
      userId: user.id,
      userAgent: data.userAgent,
      ipAddress: data.ipAddress,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      tokens: {
        accessToken,
        refreshToken,
      },
      sessionToken,
    };
  }

  /**
   * 로그아웃
   */
  static async logout(token: string, sessionToken?: string): Promise<void> {
    try {
      // 리프레시 토큰 무효화
      await JWTManager.revokeRefreshToken(token);

      // 세션 삭제
      if (sessionToken) {
        await SessionManager.destroySession(sessionToken);
      }
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  /**
   * 모든 기기에서 로그아웃
   */
  static async logoutAllDevices(userId: string): Promise<void> {
    // 모든 리프레시 토큰 무효화
    await JWTManager.revokeAllUserTokens(userId);

    // 모든 세션 삭제
    await SessionManager.destroyAllUserSessions(userId);
  }

  /**
   * 토큰 갱신
   */
  static async refreshTokens(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    return JWTManager.refreshTokens(refreshToken);
  }

  /**
   * 비밀번호 변경
   */
  static async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { password: true },
    });

    if (!user || !user.password) {
      throw new Error('User not found');
    }

    // 현재 비밀번호 확인
    const isValid = await PasswordManager.verifyPassword(
      currentPassword,
      user.password
    );

    if (!isValid) {
      throw new Error('Current password is incorrect');
    }

    // 새 비밀번호 강도 검증
    const validation = PasswordManager.validatePasswordStrength(newPassword);
    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }

    // 비밀번호 업데이트
    const hashedPassword = await PasswordManager.hashPassword(newPassword);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    // 모든 세션 무효화 (보안을 위해)
    await this.logoutAllDevices(userId);
  }

  /**
   * 비밀번호 재설정 요청
   */
  static async requestPasswordReset(email: string): Promise<string> {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (!user) {
      // 보안을 위해 사용자 존재 여부를 노출하지 않음
      return 'If the email exists, a reset link has been sent';
    }

    // 임시 토큰 생성 (실제로는 이메일로 전송)
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1시간

    // 토큰 저장 (별도 테이블이 필요하면 추가)
    // 여기서는 세션 테이블을 임시로 활용
    await prisma.session.create({
      data: {
        userId: user.id,
        token: resetToken,
        expiresAt,
      },
    });

    return resetToken;
  }

  /**
   * 비밀번호 재설정
   */
  static async resetPassword(token: string, newPassword: string): Promise<void> {
    // 토큰 확인
    const session = await prisma.session.findUnique({
      where: { token },
      select: {
        userId: true,
        expiresAt: true,
      },
    });

    if (!session || session.expiresAt < new Date()) {
      throw new Error('Invalid or expired reset token');
    }

    // 비밀번호 강도 검증
    const validation = PasswordManager.validatePasswordStrength(newPassword);
    if (!validation.isValid) {
      throw new Error(validation.errors.join(', '));
    }

    // 비밀번호 업데이트
    const hashedPassword = await PasswordManager.hashPassword(newPassword);
    await prisma.user.update({
      where: { id: session.userId },
      data: { password: hashedPassword },
    });

    // 토큰 삭제
    await prisma.session.delete({
      where: { token },
    });

    // 모든 세션 무효화
    await SessionManager.destroyAllUserSessions(session.userId);
  }

  /**
   * 이메일 인증
   */
  static async verifyEmail(userId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: {
        emailVerified: true,
        emailVerifiedAt: new Date(),
      },
    });
  }

  /**
   * OAuth 로그인/등록
   */
  static async oauthLogin(
    provider: string,
    providerId: string,
    email: string,
    name?: string,
    profileImage?: string
  ): Promise<AuthResponse> {
    // 기존 사용자 확인
    let user = await prisma.user.findUnique({
      where: {
        provider_providerId: {
          provider: provider as any,
          providerId,
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
      },
    });

    if (!user) {
      // 이메일로 기존 사용자 확인
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        // 기존 사용자에 OAuth 연결
        user = await prisma.user.update({
          where: { id: existingUser.id },
          data: {
            provider: provider as any,
            providerId,
            profileImage: profileImage || existingUser.profileImage,
          },
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            isActive: true,
          },
        });
      } else {
        // 새 사용자 생성
        user = await prisma.user.create({
          data: {
            email,
            name,
            provider: provider as any,
            providerId,
            profileImage,
            emailVerified: true, // OAuth는 이메일 인증된 것으로 간주
            role: 'USER',
          },
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            isActive: true,
          },
        });
      }
    }

    if (!user.isActive) {
      throw new Error('Account is inactive');
    }

    // 토큰 생성
    const accessToken = JWTManager.generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = await JWTManager.generateRefreshToken(user.id);

    // 세션 생성
    const sessionToken = await SessionManager.createSession({
      userId: user.id,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      tokens: {
        accessToken,
        refreshToken,
      },
      sessionToken,
    };
  }
}

export default AuthService;