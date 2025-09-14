import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/auth/auth-service';

export async function POST(request: NextRequest) {
  try {
    // 쿠키에서 토큰 가져오기
    const refreshToken = request.cookies.get('refreshToken')?.value;
    const sessionToken = request.cookies.get('sessionToken')?.value;

    if (refreshToken || sessionToken) {
      await AuthService.logout(refreshToken || '', sessionToken);
    }

    // 쿠키 삭제
    const response = NextResponse.json({ message: '로그아웃되었습니다' });

    response.cookies.delete('refreshToken');
    response.cookies.delete('sessionToken');
    response.cookies.delete('token'); // 액세스 토큰이 쿠키에 있는 경우

    return response;
  } catch (error) {
    console.error('Logout error:', error);

    // 오류가 발생해도 쿠키는 삭제
    const response = NextResponse.json({ message: '로그아웃되었습니다' });
    response.cookies.delete('refreshToken');
    response.cookies.delete('sessionToken');
    response.cookies.delete('token');

    return response;
  }
}