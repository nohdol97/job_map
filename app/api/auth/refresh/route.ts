import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/auth/auth-service';

export async function POST(request: NextRequest) {
  try {
    // 쿠키에서 리프레시 토큰 가져오기
    const refreshToken = request.cookies.get('refreshToken')?.value;

    if (!refreshToken) {
      return NextResponse.json(
        { error: '리프레시 토큰이 없습니다' },
        { status: 401 }
      );
    }

    // 토큰 갱신
    const result = await AuthService.refreshTokens(refreshToken);

    // 응답 생성
    const response = NextResponse.json({
      accessToken: result.accessToken,
    });

    // 새 리프레시 토큰 쿠키 설정
    response.cookies.set('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7일
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Token refresh error:', error);

    if (error instanceof Error) {
      if (error.message.includes('expired')) {
        return NextResponse.json(
          { error: '리프레시 토큰이 만료되었습니다. 다시 로그인해주세요.' },
          { status: 401 }
        );
      }
      if (error.message.includes('not found')) {
        return NextResponse.json(
          { error: '유효하지 않은 리프레시 토큰입니다' },
          { status: 401 }
        );
      }
    }

    return NextResponse.json(
      { error: '토큰 갱신 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}