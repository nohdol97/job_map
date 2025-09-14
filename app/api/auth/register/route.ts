import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/auth/auth-service';
import { z } from 'zod';

const registerSchema = z.object({
  email: z.string().email('유효한 이메일을 입력해주세요'),
  password: z.string().min(8, '비밀번호는 최소 8자 이상이어야 합니다'),
  name: z.string().optional(),
  role: z.enum(['USER', 'EMPLOYER']).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 입력 검증
    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    // 회원가입 처리
    const result = await AuthService.register(validation.data);

    // 쿠키 설정
    const response = NextResponse.json({
      user: result.user,
      accessToken: result.tokens.accessToken,
    });

    // HttpOnly 쿠키로 리프레시 토큰 저장
    if (result.tokens.refreshToken) {
      response.cookies.set('refreshToken', result.tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60, // 7일
        path: '/',
      });
    }

    // 세션 토큰 쿠키
    if (result.sessionToken) {
      response.cookies.set('sessionToken', result.sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 24 * 60 * 60, // 24시간
        path: '/',
      });
    }

    return response;
  } catch (error) {
    console.error('Registration error:', error);

    if (error instanceof Error) {
      if (error.message === 'Email already registered') {
        return NextResponse.json(
          { error: '이미 등록된 이메일입니다' },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: '회원가입 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}