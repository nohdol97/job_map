import { NextRequest, NextResponse } from 'next/server';
import { AuthMiddleware } from '@/lib/auth/middleware';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  // 인증 확인
  const authResponse = await AuthMiddleware.authenticate(request);
  if (authResponse) return authResponse;

  try {
    const user = (request as any).user;

    // 사용자 정보 조회
    const userData = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        profileImage: true,
        phone: true,
        portfolioUrl: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
        preferredJobTypes: true,
        preferredCategories: true,
        preferredLocations: true,
        emailNotification: true,
        pushNotification: true,
      },
    });

    if (!userData) {
      return NextResponse.json(
        { error: '사용자를 찾을 수 없습니다' },
        { status: 404 }
      );
    }

    return NextResponse.json(userData);
  } catch (error) {
    console.error('Get user error:', error);
    return NextResponse.json(
      { error: '사용자 정보 조회 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  // 인증 확인
  const authResponse = await AuthMiddleware.authenticate(request);
  if (authResponse) return authResponse;

  try {
    const user = (request as any).user;
    const body = await request.json();

    // 보안상 변경 불가능한 필드 제거
    const { id, email, password, role, emailVerified, ...updateData } = body;

    // 사용자 정보 업데이트
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        profileImage: true,
        phone: true,
        portfolioUrl: true,
        preferredJobTypes: true,
        preferredCategories: true,
        preferredLocations: true,
        emailNotification: true,
        pushNotification: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json(
      { error: '사용자 정보 업데이트 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}