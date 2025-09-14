import { prisma } from '@/lib/prisma';

export interface Permission {
  resource: string;
  action: string;
}

export class PermissionManager {
  /**
   * 사용자에게 권한 부여
   */
  static async grantPermission(
    userId: string,
    resource: string,
    action: string,
    grantedBy?: string,
    expiresAt?: Date
  ): Promise<void> {
    // 권한이 존재하는지 확인하고 없으면 생성
    let permission = await prisma.permission.findUnique({
      where: {
        resource_action: {
          resource,
          action,
        },
      },
    });

    if (!permission) {
      permission = await prisma.permission.create({
        data: {
          name: `${resource}:${action}`,
          resource,
          action,
          description: `Permission to ${action} ${resource}`,
        },
      });
    }

    // 사용자 권한 부여
    await prisma.userPermission.upsert({
      where: {
        userId_permissionId: {
          userId,
          permissionId: permission.id,
        },
      },
      update: {
        grantedBy,
        expiresAt,
        grantedAt: new Date(),
      },
      create: {
        userId,
        permissionId: permission.id,
        grantedBy,
        expiresAt,
      },
    });
  }

  /**
   * 사용자 권한 취소
   */
  static async revokePermission(
    userId: string,
    resource: string,
    action: string
  ): Promise<void> {
    const permission = await prisma.permission.findUnique({
      where: {
        resource_action: {
          resource,
          action,
        },
      },
    });

    if (!permission) return;

    await prisma.userPermission.deleteMany({
      where: {
        userId,
        permissionId: permission.id,
      },
    });
  }

  /**
   * 사용자 권한 확인
   */
  static async hasPermission(
    userId: string,
    resource: string,
    action: string
  ): Promise<boolean> {
    // 사용자 정보 조회
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        role: true,
        permissions: {
          include: {
            permission: true,
          },
          where: {
            OR: [
              { expiresAt: null },
              { expiresAt: { gte: new Date() } },
            ],
          },
        },
      },
    });

    if (!user) return false;

    // ADMIN은 모든 권한 보유
    if (user.role === 'ADMIN') return true;

    // 사용자 권한 확인
    return user.permissions.some(
      (up) =>
        up.permission.resource === resource &&
        up.permission.action === action
    );
  }

  /**
   * 사용자의 모든 권한 조회
   */
  static async getUserPermissions(userId: string): Promise<Permission[]> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        role: true,
        permissions: {
          include: {
            permission: true,
          },
          where: {
            OR: [
              { expiresAt: null },
              { expiresAt: { gte: new Date() } },
            ],
          },
        },
      },
    });

    if (!user) return [];

    // ADMIN은 모든 권한 반환
    if (user.role === 'ADMIN') {
      const allPermissions = await prisma.permission.findMany();
      return allPermissions.map((p) => ({
        resource: p.resource,
        action: p.action,
      }));
    }

    return user.permissions.map((up) => ({
      resource: up.permission.resource,
      action: up.permission.action,
    }));
  }

  /**
   * 역할별 기본 권한 설정
   */
  static async setupDefaultPermissions(): Promise<void> {
    const defaultPermissions = [
      // USER 권한
      { role: 'USER', resource: 'profile', action: 'read' },
      { role: 'USER', resource: 'profile', action: 'update' },
      { role: 'USER', resource: 'application', action: 'create' },
      { role: 'USER', resource: 'application', action: 'read' },
      { role: 'USER', resource: 'bookmark', action: 'create' },
      { role: 'USER', resource: 'bookmark', action: 'read' },
      { role: 'USER', resource: 'bookmark', action: 'delete' },

      // EMPLOYER 권한
      { role: 'EMPLOYER', resource: 'company', action: 'create' },
      { role: 'EMPLOYER', resource: 'company', action: 'update' },
      { role: 'EMPLOYER', resource: 'jobposting', action: 'create' },
      { role: 'EMPLOYER', resource: 'jobposting', action: 'update' },
      { role: 'EMPLOYER', resource: 'jobposting', action: 'delete' },
      { role: 'EMPLOYER', resource: 'application', action: 'read' },
      { role: 'EMPLOYER', resource: 'application', action: 'update' },

      // MODERATOR 권한
      { role: 'MODERATOR', resource: 'company', action: 'read' },
      { role: 'MODERATOR', resource: 'company', action: 'update' },
      { role: 'MODERATOR', resource: 'jobposting', action: 'read' },
      { role: 'MODERATOR', resource: 'jobposting', action: 'update' },
      { role: 'MODERATOR', resource: 'jobposting', action: 'delete' },
      { role: 'MODERATOR', resource: 'user', action: 'read' },
      { role: 'MODERATOR', resource: 'user', action: 'update' },

      // ADMIN은 코드에서 자동으로 모든 권한 부여
    ];

    for (const perm of defaultPermissions) {
      // 권한 생성 또는 조회
      await prisma.permission.upsert({
        where: {
          resource_action: {
            resource: perm.resource,
            action: perm.action,
          },
        },
        update: {},
        create: {
          name: `${perm.resource}:${perm.action}`,
          resource: perm.resource,
          action: perm.action,
          description: `${perm.role} - ${perm.action} ${perm.resource}`,
        },
      });
    }
  }

  /**
   * 리소스별 권한 확인
   */
  static async canAccessResource(
    userId: string,
    resourceType: string,
    resourceId: string,
    action: string
  ): Promise<boolean> {
    // 기본 권한 확인
    const hasBasicPermission = await this.hasPermission(userId, resourceType, action);
    if (!hasBasicPermission) return false;

    // 리소스별 추가 확인 (예: 자신의 리소스만 접근 가능)
    switch (resourceType) {
      case 'application':
        const application = await prisma.application.findUnique({
          where: { id: resourceId },
          select: { userId: true },
        });
        return application?.userId === userId;

      case 'bookmark':
        const bookmark = await prisma.bookmark.findUnique({
          where: { id: resourceId },
          select: { userId: true },
        });
        return bookmark?.userId === userId;

      case 'jobposting':
        if (action === 'update' || action === 'delete') {
          const jobPosting = await prisma.jobPosting.findUnique({
            where: { id: resourceId },
            include: {
              company: {
                select: {
                  id: true,
                },
              },
            },
          });
          // 회사 소유자 확인 로직 추가 필요
          return true; // 임시로 true 반환
        }
        return true;

      default:
        return true;
    }
  }

  /**
   * 만료된 권한 정리
   */
  static async cleanupExpiredPermissions(): Promise<void> {
    await prisma.userPermission.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });
  }
}

export default PermissionManager;