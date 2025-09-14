import { NextRequest, NextResponse } from 'next/server';
import { JWTManager } from './jwt';
import { prisma } from '@/lib/prisma';

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export class AuthMiddleware {
  /**
   * 인증 미들웨어
   */
  static async authenticate(request: NextRequest): Promise<NextResponse | null> {
    try {
      const token = this.extractToken(request);

      if (!token) {
        return NextResponse.json(
          { error: 'Authentication required' },
          { status: 401 }
        );
      }

      const decoded = JWTManager.verifyAccessToken(token);

      // 사용자 확인
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
        },
      });

      if (!user || !user.isActive) {
        return NextResponse.json(
          { error: 'User not found or inactive' },
          { status: 401 }
        );
      }

      // 요청에 사용자 정보 추가
      (request as any).user = {
        id: user.id,
        email: user.email,
        role: user.role,
      };

      return null; // 인증 성공
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Token expired') {
          return NextResponse.json(
            { error: 'Token expired', code: 'TOKEN_EXPIRED' },
            { status: 401 }
          );
        }
        if (error.message === 'Invalid token') {
          return NextResponse.json(
            { error: 'Invalid token' },
            { status: 401 }
          );
        }
      }
      return NextResponse.json(
        { error: 'Authentication failed' },
        { status: 401 }
      );
    }
  }

  /**
   * 역할 기반 권한 확인
   */
  static requireRole(...roles: string[]) {
    return async (request: NextRequest): Promise<NextResponse | null> => {
      const authResponse = await this.authenticate(request);
      if (authResponse) return authResponse;

      const user = (request as any).user;
      if (!roles.includes(user.role)) {
        return NextResponse.json(
          { error: 'Insufficient permissions' },
          { status: 403 }
        );
      }

      return null;
    };
  }

  /**
   * 권한 기반 접근 제어
   */
  static async requirePermission(
    request: NextRequest,
    resource: string,
    action: string
  ): Promise<NextResponse | null> {
    const authResponse = await this.authenticate(request);
    if (authResponse) return authResponse;

    const user = (request as any).user;

    // Admin은 모든 권한 보유
    if (user.role === 'ADMIN') {
      return null;
    }

    // 사용자 권한 확인
    const userPermission = await prisma.userPermission.findFirst({
      where: {
        userId: user.id,
        permission: {
          resource,
          action,
        },
        OR: [
          { expiresAt: null },
          { expiresAt: { gte: new Date() } },
        ],
      },
    });

    if (!userPermission) {
      return NextResponse.json(
        { error: 'Permission denied' },
        { status: 403 }
      );
    }

    return null;
  }

  /**
   * 토큰 추출
   */
  private static extractToken(request: NextRequest): string | null {
    // Authorization 헤더에서 추출
    const authHeader = request.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    // 쿠키에서 추출
    const cookieToken = request.cookies.get('token')?.value;
    if (cookieToken) {
      return cookieToken;
    }

    return null;
  }

  /**
   * 선택적 인증 (인증되지 않아도 계속 진행)
   */
  static async optionalAuth(request: NextRequest): Promise<void> {
    try {
      const token = this.extractToken(request);
      if (!token) return;

      const decoded = JWTManager.verifyAccessToken(token);
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true,
        },
      });

      if (user && user.isActive) {
        (request as any).user = {
          id: user.id,
          email: user.email,
          role: user.role,
        };
      }
    } catch {
      // 오류 무시 (선택적 인증)
    }
  }

  /**
   * 로그인 시도 제한 확인
   */
  static async checkLoginAttempts(email: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        loginAttempts: true,
        lockedUntil: true,
      },
    });

    if (!user) return true;

    // 계정 잠금 확인
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      return false;
    }

    // 잠금 해제
    if (user.lockedUntil && user.lockedUntil <= new Date()) {
      await prisma.user.update({
        where: { email },
        data: {
          loginAttempts: 0,
          lockedUntil: null,
        },
      });
    }

    return true;
  }

  /**
   * 로그인 실패 기록
   */
  static async recordLoginFailure(email: string): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        loginAttempts: true,
      },
    });

    if (!user) return;

    const attempts = user.loginAttempts + 1;
    const maxAttempts = 5;

    const updateData: any = {
      loginAttempts: attempts,
    };

    // 최대 시도 횟수 초과 시 계정 잠금
    if (attempts >= maxAttempts) {
      const lockUntil = new Date();
      lockUntil.setMinutes(lockUntil.getMinutes() + 30); // 30분 잠금
      updateData.lockedUntil = lockUntil;
    }

    await prisma.user.update({
      where: { email },
      data: updateData,
    });
  }

  /**
   * 로그인 성공 기록
   */
  static async recordLoginSuccess(userId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: {
        loginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    });
  }
}

export default AuthMiddleware;