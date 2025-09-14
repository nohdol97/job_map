import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

export interface SessionData {
  userId: string;
  userAgent?: string;
  ipAddress?: string;
}

export class SessionManager {
  private static SESSION_DURATION = 24 * 60 * 60 * 1000; // 24시간

  /**
   * 세션 생성
   */
  static async createSession(data: SessionData): Promise<string> {
    const token = this.generateSessionToken();
    const expiresAt = new Date(Date.now() + this.SESSION_DURATION);

    await prisma.session.create({
      data: {
        userId: data.userId,
        token,
        userAgent: data.userAgent,
        ipAddress: data.ipAddress,
        expiresAt,
      },
    });

    return token;
  }

  /**
   * 세션 검증
   */
  static async validateSession(token: string): Promise<string | null> {
    const session = await prisma.session.findUnique({
      where: { token },
      include: {
        user: {
          select: {
            id: true,
            isActive: true,
          },
        },
      },
    });

    if (!session) return null;

    // 만료 확인
    if (session.expiresAt < new Date()) {
      await this.destroySession(token);
      return null;
    }

    // 사용자 활성 상태 확인
    if (!session.user.isActive) {
      await this.destroySession(token);
      return null;
    }

    // 세션 갱신 (활동 시간 연장)
    await this.refreshSession(token);

    return session.userId;
  }

  /**
   * 세션 갱신
   */
  static async refreshSession(token: string): Promise<void> {
    const expiresAt = new Date(Date.now() + this.SESSION_DURATION);

    await prisma.session.update({
      where: { token },
      data: {
        expiresAt,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * 세션 삭제
   */
  static async destroySession(token: string): Promise<void> {
    await prisma.session.delete({
      where: { token },
    }).catch(() => {
      // 이미 삭제된 세션 무시
    });
  }

  /**
   * 사용자의 모든 세션 삭제
   */
  static async destroyAllUserSessions(userId: string): Promise<void> {
    await prisma.session.deleteMany({
      where: { userId },
    });
  }

  /**
   * 사용자의 활성 세션 조회
   */
  static async getUserSessions(userId: string): Promise<Array<{
    id: string;
    userAgent: string | null;
    ipAddress: string | null;
    createdAt: Date;
    expiresAt: Date;
  }>> {
    const sessions = await prisma.session.findMany({
      where: {
        userId,
        expiresAt: {
          gt: new Date(),
        },
      },
      select: {
        id: true,
        userAgent: true,
        ipAddress: true,
        createdAt: true,
        expiresAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return sessions;
  }

  /**
   * 특정 세션을 제외한 다른 모든 세션 삭제
   */
  static async destroyOtherSessions(userId: string, currentToken: string): Promise<void> {
    await prisma.session.deleteMany({
      where: {
        userId,
        NOT: {
          token: currentToken,
        },
      },
    });
  }

  /**
   * 만료된 세션 정리
   */
  static async cleanupExpiredSessions(): Promise<void> {
    await prisma.session.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });
  }

  /**
   * 세션 토큰 생성
   */
  private static generateSessionToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * 동시 세션 제한 확인
   */
  static async checkConcurrentSessions(userId: string, maxSessions: number = 5): Promise<boolean> {
    const activeSessions = await prisma.session.count({
      where: {
        userId,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    return activeSessions < maxSessions;
  }

  /**
   * 세션 정보 업데이트
   */
  static async updateSessionInfo(
    token: string,
    data: {
      userAgent?: string;
      ipAddress?: string;
    }
  ): Promise<void> {
    await prisma.session.update({
      where: { token },
      data: {
        userAgent: data.userAgent,
        ipAddress: data.ipAddress,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * 세션 활동 로그
   */
  static async logSessionActivity(
    token: string,
    activity: string
  ): Promise<void> {
    const session = await prisma.session.findUnique({
      where: { token },
      select: { userId: true },
    });

    if (!session) return;

    // 활동 로깅 (별도 테이블이 필요한 경우 추가)
    console.log(`Session activity: ${activity} for user ${session.userId}`);
  }

  /**
   * 세션 보안 검증
   */
  static async verifySessionSecurity(
    token: string,
    userAgent?: string,
    ipAddress?: string
  ): Promise<boolean> {
    const session = await prisma.session.findUnique({
      where: { token },
      select: {
        userAgent: true,
        ipAddress: true,
      },
    });

    if (!session) return false;

    // User-Agent 변경 감지
    if (userAgent && session.userAgent && session.userAgent !== userAgent) {
      console.warn(`User-Agent mismatch for session ${token}`);
      // 보안 정책에 따라 세션 무효화 여부 결정
      // await this.destroySession(token);
      // return false;
    }

    // IP 주소 변경 감지
    if (ipAddress && session.ipAddress && session.ipAddress !== ipAddress) {
      console.warn(`IP address change detected for session ${token}`);
      // 보안 정책에 따라 처리
    }

    return true;
  }
}

export default SessionManager;