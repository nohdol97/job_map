import { NextRequest, NextResponse } from 'next/server';
import { AuthMiddleware } from '@/lib/auth/middleware';
import { AuthService } from '@/lib/auth/auth-service';
import { z } from 'zod';

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, '현재 비밀번호를 입력해주세요'),
  newPassword: z.string().min(8, '새 비밀번호는 최소 8자 이상이어야 합니다'),
  confirmPassword: z.string().min(1, '비밀번호 확인을 입력해주세요'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: '새 비밀번호가 일치하지 않습니다',
  path: ['confirmPassword'],
});

export async function POST(request: NextRequest) {
  // 인증 확인
  const authResponse = await AuthMiddleware.authenticate(request);
  if (authResponse) return authResponse;

  try {
    const user = (request as any).user;
    const body = await request.json();

    // 입력 검증
    const validation = changePasswordSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    // 비밀번호 변경
    await AuthService.changePassword(
      user.id,
      validation.data.currentPassword,
      validation.data.newPassword
    );

    // 쿠키 삭제 (재로그인 필요)
    const response = NextResponse.json({
      message: '비밀번호가 변경되었습니다. 다시 로그인해주세요.'
    });

    response.cookies.delete('refreshToken');
    response.cookies.delete('sessionToken');
    response.cookies.delete('token');

    return response;
  } catch (error) {
    console.error('Change password error:', error);

    if (error instanceof Error) {
      if (error.message === 'Current password is incorrect') {
        return NextResponse.json(
          { error: '현재 비밀번호가 올바르지 않습니다' },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: '비밀번호 변경 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}