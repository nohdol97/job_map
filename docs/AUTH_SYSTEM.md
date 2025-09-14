# 인증/인가 시스템 문서

## 개요
JWT 기반의 강력한 인증 및 권한 관리 시스템으로, 토큰 관리, 세션 관리, 역할 기반 접근 제어(RBAC), 그리고 세밀한 권한 관리를 제공합니다.

## 주요 기능

### 1. JWT 토큰 관리 (`lib/auth/jwt.ts`)
- **액세스 토큰**: 단기 유효 (기본 15분)
- **리프레시 토큰**: 장기 유효 (기본 7일)
- 토큰 자동 갱신
- 토큰 무효화 기능

### 2. 비밀번호 관리 (`lib/auth/password.ts`)
- bcrypt를 사용한 안전한 해싱
- 비밀번호 강도 검증
- 임시 비밀번호 생성

### 3. 인증 미들웨어 (`lib/auth/middleware.ts`)
- 요청별 인증 확인
- 역할 기반 접근 제어
- 로그인 시도 제한 (브루트포스 방지)
- 선택적 인증 지원

### 4. 권한 관리 시스템 (`lib/auth/permissions.ts`)
- 세밀한 권한 제어
- 리소스별 접근 권한
- 권한 만료 기능
- 역할별 기본 권한 설정

### 5. 세션 관리 (`lib/auth/session.ts`)
- 서버 측 세션 관리
- 동시 세션 제한
- 세션 보안 검증
- 자동 세션 정리

## 사용자 역할

### USER (일반 사용자)
- 프로필 관리
- 채용 공고 조회 및 지원
- 북마크 관리
- 검색 기록 관리

### EMPLOYER (채용 담당자)
- USER의 모든 권한
- 회사 정보 관리
- 채용 공고 관리
- 지원자 관리

### MODERATOR (관리자)
- 콘텐츠 관리
- 사용자 관리
- 신고 처리

### ADMIN (최고 관리자)
- 모든 권한 보유
- 시스템 설정 관리
- 권한 부여/취소

## API 엔드포인트

### 인증 관련

#### POST `/api/auth/register`
사용자 회원가입
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "name": "홍길동",
  "role": "USER"
}
```

#### POST `/api/auth/login`
로그인
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "rememberMe": true
}
```

#### POST `/api/auth/logout`
로그아웃 (인증 필요)

#### POST `/api/auth/refresh`
토큰 갱신

#### GET `/api/auth/me`
현재 사용자 정보 조회 (인증 필요)

#### PATCH `/api/auth/me`
사용자 정보 수정 (인증 필요)

#### POST `/api/auth/change-password`
비밀번호 변경 (인증 필요)
```json
{
  "currentPassword": "OldPassword123!",
  "newPassword": "NewPassword123!",
  "confirmPassword": "NewPassword123!"
}
```

## 보안 기능

### 1. 로그인 시도 제한
- 5회 실패 시 30분간 계정 잠금
- 성공적인 로그인 시 카운터 초기화

### 2. 토큰 보안
- HttpOnly 쿠키 사용
- Secure 플래그 (프로덕션)
- SameSite 설정

### 3. 세션 보안
- User-Agent 검증
- IP 주소 모니터링
- 자동 세션 만료

### 4. 비밀번호 정책
- 최소 8자 이상
- 대소문자 포함
- 숫자 포함
- 특수문자 포함

## 데이터베이스 스키마

### User 모델
- 기본 정보 (이메일, 이름, 비밀번호)
- 인증 상태 (이메일 인증, 활성 상태)
- 로그인 제한 (시도 횟수, 잠금 시간)
- OAuth 정보 (제공자, ID)

### Session 모델
- 세션 토큰
- 사용자 정보
- 디바이스 정보 (User-Agent, IP)
- 만료 시간

### RefreshToken 모델
- 리프레시 토큰
- 사용자 연결
- 만료 시간

### Permission 모델
- 권한 이름
- 리소스 타입
- 액션 타입

### UserPermission 모델
- 사용자별 권한 할당
- 권한 부여자
- 만료 시간

## 설치 및 설정

### 1. 환경 변수 설정
`.env` 파일 생성:
```env
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

### 2. 데이터베이스 마이그레이션
```bash
npx prisma migrate dev
npx prisma generate
```

### 3. 기본 권한 설정
```typescript
import { PermissionManager } from '@/lib/auth/permissions';

// 기본 권한 초기화
await PermissionManager.setupDefaultPermissions();
```

## 사용 예시

### 클라이언트 측 인증
```typescript
// 로그인
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password }),
  credentials: 'include',
});

const { user, accessToken } = await response.json();

// 인증이 필요한 요청
const profileResponse = await fetch('/api/auth/me', {
  headers: {
    'Authorization': `Bearer ${accessToken}`,
  },
  credentials: 'include',
});
```

### 서버 측 인증 확인
```typescript
import { AuthMiddleware } from '@/lib/auth/middleware';

export async function GET(request: NextRequest) {
  // 인증 확인
  const authResponse = await AuthMiddleware.authenticate(request);
  if (authResponse) return authResponse;

  // 인증된 사용자 정보 사용
  const user = (request as any).user;
  // ...
}
```

### 권한 확인
```typescript
import { PermissionManager } from '@/lib/auth/permissions';

// 권한 확인
const hasPermission = await PermissionManager.hasPermission(
  userId,
  'jobposting',
  'create'
);

if (!hasPermission) {
  return new Response('Permission denied', { status: 403 });
}
```

## 주기적 작업

### 1. 만료된 토큰 정리
```typescript
// 크론 작업 또는 스케줄러에서 실행
await JWTManager.cleanupExpiredTokens();
await SessionManager.cleanupExpiredSessions();
await PermissionManager.cleanupExpiredPermissions();
```

### 2. 보안 감사
- 로그인 패턴 모니터링
- 비정상적인 세션 활동 감지
- 권한 사용 로그 분석

## 보안 모범 사례

1. **환경 변수 관리**: 프로덕션 환경에서는 강력한 시크릿 키 사용
2. **HTTPS 사용**: 모든 인증 관련 통신은 HTTPS로 처리
3. **정기적인 토큰 갱신**: 액세스 토큰을 짧게 유지하고 자주 갱신
4. **감사 로그**: 모든 인증 및 권한 관련 활동 기록
5. **2FA 구현**: 중요한 작업에 대해 2단계 인증 고려

## 문제 해결

### 토큰 만료 오류
- 리프레시 토큰을 사용하여 새 액세스 토큰 발급
- 리프레시 토큰도 만료된 경우 재로그인 필요

### 계정 잠금
- 30분 후 자동 해제
- 관리자가 수동으로 해제 가능

### 권한 문제
- 사용자의 역할 및 개별 권한 확인
- 권한 만료 여부 확인