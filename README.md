# JobMap Korea 🗺️

한국 취업 공고를 지도 기반으로 시각화하여 회사 위치와 채용 정보를 직관적으로 확인할 수 있는 웹 서비스

![Next.js](https://img.shields.io/badge/Next.js-15.0-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Prisma](https://img.shields.io/badge/Prisma-5.0-2D3748)
![License](https://img.shields.io/badge/License-MIT-green)

## 📋 목차

- [개요](#개요)
- [주요 기능](#주요-기능)
- [기술 스택](#기술-스택)
- [시작하기](#시작하기)
- [프로젝트 구조](#프로젝트-구조)
- [API 문서](#api-문서)
- [개발 가이드](#개발-가이드)
- [기여하기](#기여하기)
- [라이센스](#라이센스)

## 🎯 개요

JobMap Korea는 구직자들이 지리적 위치를 고려하여 효율적으로 취업 기회를 탐색할 수 있도록 돕는 플랫폼입니다. 기존의 리스트 형태 채용 공고의 한계를 벗어나, 지도 기반 인터페이스를 통해 출퇴근 거리, 지역별 기회, 회사 위치 등을 한눈에 파악할 수 있습니다.

### 핵심 가치
- 🗺️ **직관적인 위치 기반 탐색**: 지도에서 바로 회사 위치 확인
- ⚡ **실시간 정보 업데이트**: 최신 채용 공고 자동 수집
- 🎯 **맞춤형 필터링**: 직무, 경력, 지역별 세분화된 검색
- 📱 **반응형 디자인**: 모바일/데스크톱 모든 환경 지원

## ✨ 주요 기능

### 1. 채용 공고 자동화
- 주요 채용 사이트 크롤링 및 데이터 수집
- 실시간 공고 업데이트 (1시간 단위)
- 중복 제거 및 데이터 정규화

### 2. 지도 기반 시각화
- 회사 위치 마커 표시
- 마커 클러스터링으로 대량 데이터 효율적 표시
- 줌 레벨별 동적 렌더링

### 3. 스마트 필터링
- **직무별**: 개발, 디자인, 마케팅, 영업 등
- **경력별**: 신입, 경력(연차별), 인턴
- **지역별**: 시/도, 구/군 단위 필터
- **기업 규모**: 대기업, 중견기업, 스타트업

### 4. 상세 정보 제공
- 회사 정보 팝업 (설립일, 직원수, 주요 사업)
- 채용 공고 미리보기
- 원본 사이트 바로가기

### 5. 개인화 기능
- 관심 회사 북마크
- 지원 내역 관리
- 맞춤 알림 설정

## 🛠 기술 스택

### Frontend
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Map**: Kakao Maps API / Naver Maps API
- **UI Components**: Radix UI, Headless UI
- **Data Fetching**: TanStack Query

### Backend
- **Runtime**: Node.js
- **API**: Next.js API Routes
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Caching**: Redis (선택사항)
- **Queue**: Bull (채용 공고 크롤링)

### DevOps
- **Hosting**: Vercel / AWS
- **CI/CD**: GitHub Actions
- **Monitoring**: Sentry, Google Analytics
- **Testing**: Jest, Playwright

## 🚀 시작하기

### 사전 요구사항
- Node.js 18.0 이상
- PostgreSQL 14.0 이상
- Redis 6.0 이상 (선택사항)
- Kakao/Naver Maps API 키

### 설치

1. **저장소 클론**
```bash
git clone https://github.com/yourusername/jobmap-korea.git
cd jobmap-korea
```

2. **의존성 설치**
```bash
npm install
# 또는
yarn install
```

3. **환경 변수 설정**
```bash
cp .env.example .env.local
```

`.env.local` 파일 수정:
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/jobmap"

# Redis (Optional)
REDIS_URL="redis://localhost:6379"

# Map API Keys
NEXT_PUBLIC_KAKAO_MAP_KEY="your_kakao_map_key"
NEXT_PUBLIC_NAVER_MAP_CLIENT_ID="your_naver_client_id"

# Crawler Settings
CRAWLER_SCHEDULE="0 */1 * * *"  # 매시간 실행
CRAWLER_TIMEOUT=30000

# Auth (Optional)
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your_secret_key"
```

4. **데이터베이스 설정**
```bash
# Prisma 마이그레이션 실행
npx prisma migrate dev

# 초기 데이터 시딩 (선택사항)
npm run seed
```

5. **개발 서버 실행**
```bash
npm run dev
# 또는
yarn dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속

### 프로덕션 빌드

```bash
# 빌드
npm run build

# 프로덕션 실행
npm start
```

## 📁 프로젝트 구조

```
jobmap-korea/
├── app/                    # Next.js App Router
│   ├── api/               # API 라우트
│   │   ├── jobs/         # 채용 공고 API
│   │   ├── companies/    # 회사 정보 API
│   │   └── auth/         # 인증 API
│   ├── components/        # React 컴포넌트
│   │   ├── map/         # 지도 관련 컴포넌트
│   │   ├── filters/     # 필터 컴포넌트
│   │   └── ui/          # 공통 UI 컴포넌트
│   ├── hooks/            # Custom React Hooks
│   ├── lib/              # 유틸리티 함수
│   └── styles/           # 전역 스타일
├── prisma/
│   ├── schema.prisma     # 데이터베이스 스키마
│   └── migrations/       # 마이그레이션 파일
├── lib/
│   ├── crawler/          # 크롤러 모듈
│   ├── geocoding/        # 지오코딩 서비스
│   └── queue/            # 작업 큐 관리
├── public/               # 정적 파일
├── tests/                # 테스트 파일
└── docs/                 # 프로젝트 문서
```

## 📚 API 문서

자세한 API 문서는 [API.md](./docs/API.md)를 참조하세요.

### 주요 엔드포인트

#### 채용 공고
- `GET /api/jobs` - 채용 공고 목록 조회
- `GET /api/jobs/:id` - 특정 공고 상세 조회
- `POST /api/jobs/filter` - 필터링된 공고 조회

#### 회사 정보
- `GET /api/companies` - 회사 목록 조회
- `GET /api/companies/:id` - 회사 상세 정보

## 🔧 개발 가이드

### 로컬 개발 환경

1. **코드 스타일**
```bash
# ESLint 실행
npm run lint

# Prettier 포맷팅
npm run format
```

2. **테스트**
```bash
# 단위 테스트
npm run test

# E2E 테스트
npm run test:e2e

# 테스트 커버리지
npm run test:coverage
```

3. **타입 체크**
```bash
npm run type-check
```

### 브랜치 전략

- `main`: 프로덕션 배포 브랜치
- `develop`: 개발 통합 브랜치
- `feature/*`: 기능 개발 브랜치
- `hotfix/*`: 긴급 수정 브랜치

### 커밋 컨벤션

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Type**:
- `feat`: 새로운 기능
- `fix`: 버그 수정
- `docs`: 문서 변경
- `style`: 코드 포맷팅
- `refactor`: 리팩토링
- `test`: 테스트 추가/수정
- `chore`: 빌드, 설정 변경

**예시**:
```
feat(map): 마커 클러스터링 기능 추가

- 대량의 마커 표시 시 성능 개선
- 줌 레벨에 따른 동적 클러스터링
- 클러스터 클릭 시 확대 기능

Closes #123
```

## 🤝 기여하기

JobMap Korea는 오픈소스 프로젝트입니다. 기여를 환영합니다!

### 기여 방법

1. 프로젝트 Fork
2. Feature 브랜치 생성 (`git checkout -b feature/AmazingFeature`)
3. 변경사항 커밋 (`git commit -m 'feat: Add some AmazingFeature'`)
4. 브랜치 Push (`git push origin feature/AmazingFeature`)
5. Pull Request 생성

### 기여 가이드라인

- 코드 스타일 가이드 준수
- 테스트 코드 작성
- 문서 업데이트
- PR 템플릿 작성

자세한 내용은 [CONTRIBUTING.md](./CONTRIBUTING.md)를 참조하세요.

## 📝 라이센스

이 프로젝트는 MIT 라이센스를 따릅니다. 자세한 내용은 [LICENSE](./LICENSE) 파일을 참조하세요.

## 📞 문의

- **이메일**: contact@jobmapkorea.com
- **이슈**: [GitHub Issues](https://github.com/yourusername/jobmap-korea/issues)
- **디스코드**: [JobMap Korea Community](https://discord.gg/jobmapkorea)

## 🙏 감사의 글

이 프로젝트는 다음 오픈소스 프로젝트들의 도움을 받았습니다:
- Next.js
- Prisma
- Tailwind CSS
- 그 외 모든 오픈소스 기여자들

---

Made with ❤️ by JobMap Korea Team