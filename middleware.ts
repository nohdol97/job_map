import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// 보호된 라우트 목록
const protectedRoutes = [
  '/dashboard',
  '/profile',
  '/applications',
  '/bookmarks',
  '/settings',
];

// 인증이 필요한 API 라우트
const protectedApiRoutes = [
  '/api/auth/me',
  '/api/auth/change-password',
  '/api/applications',
  '/api/bookmarks',
  '/api/user',
];

// 관리자 전용 라우트
const adminRoutes = [
  '/admin',
  '/api/admin',
];

// 채용 담당자 전용 라우트
const employerRoutes = [
  '/employer',
  '/api/employer',
  '/api/companies/manage',
  '/api/jobpostings/manage',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 토큰 확인
  const token = request.cookies.get('token')?.value ||
                request.headers.get('authorization')?.replace('Bearer ', '');

  // 보호된 페이지 접근 확인
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
  const isProtectedApiRoute = protectedApiRoutes.some(route => pathname.startsWith(route));
  const isAdminRoute = adminRoutes.some(route => pathname.startsWith(route));
  const isEmployerRoute = employerRoutes.some(route => pathname.startsWith(route));

  // 인증이 필요한 라우트인데 토큰이 없는 경우
  if ((isProtectedRoute || isProtectedApiRoute || isAdminRoute || isEmployerRoute) && !token) {
    if (isProtectedApiRoute || pathname.startsWith('/api/')) {
      // API 라우트의 경우 401 응답
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    } else {
      // 페이지의 경우 로그인 페이지로 리다이렉트
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 토큰이 있는 경우 역할 기반 접근 제어 (실제로는 JWT 디코딩 필요)
  // 여기서는 간단한 예시만 제공
  if (token) {
    // TODO: JWT 토큰 검증 및 역할 확인
    // const decoded = verifyToken(token);
    // const userRole = decoded.role;

    // if (isAdminRoute && userRole !== 'ADMIN') {
    //   return NextResponse.json(
    //     { error: 'Admin access only' },
    //     { status: 403 }
    //   );
    // }

    // if (isEmployerRoute && userRole !== 'EMPLOYER' && userRole !== 'ADMIN') {
    //   return NextResponse.json(
    //     { error: 'Employer access only' },
    //     { status: 403 }
    //   );
    // }
  }

  // CORS 헤더 추가 (API 라우트용)
  if (pathname.startsWith('/api/')) {
    const response = NextResponse.next();

    response.headers.set('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    response.headers.set('Access-Control-Allow-Credentials', 'true');

    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // API 라우트
    '/api/:path*',
    // 보호된 페이지
    '/dashboard/:path*',
    '/profile/:path*',
    '/applications/:path*',
    '/bookmarks/:path*',
    '/settings/:path*',
    '/admin/:path*',
    '/employer/:path*',
  ],
};