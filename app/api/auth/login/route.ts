import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/auth/auth-service';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email('유효한 이메일을 입력해주세요'),
  password: z.string().min(1, '비밀번호를 입력해주세요'),
  rememberMe: z.boolean().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // 입력 검증
    const validation = loginSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    // User-Agent와 IP 주소 추출
    const userAgent = request.headers.get('user-agent') || undefined;
    const ipAddress = request.headers.get('x-forwarded-for') ||
                     request.headers.get('x-real-ip') ||
                     undefined;

    // 로그인 처리
    const result = await AuthService.login({
      ...validation.data,
      userAgent,
      ipAddress,
    });

    // 응답 생성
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
        maxAge: validation.data.rememberMe ? 30 * 24 * 60 * 60 : 7 * 24 * 60 * 60, // 30일 또는 7일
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
    console.error('Login error:', error);

    if (error instanceof Error) {
      if (error.message === 'Account locked due to too many failed attempts') {
        return NextResponse.json(
          { error: '너무 많은 로그인 시도로 계정이 잠겼습니다. 30분 후 다시 시도해주세요.' },
          { status: 429 }
        );
      }
      if (error.message === 'Invalid credentials') {
        return NextResponse.json(
          { error: '이메일 또는 비밀번호가 올바르지 않습니다' },
          { status: 401 }
        );
      }
      if (error.message === 'Account is inactive') {
        return NextResponse.json(
          { error: '비활성화된 계정입니다. 관리자에게 문의해주세요.' },
          { status: 403 }
        );
      }
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: '로그인 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}