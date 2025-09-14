# Development Guide

JobMap Korea 개발 가이드 문서입니다. 프로젝트 개발에 참여하는 모든 개발자를 위한 상세한 가이드를 제공합니다.

## 목차

- [개발 환경 설정](#개발-환경-설정)
- [프로젝트 구조](#프로젝트-구조)
- [코딩 컨벤션](#코딩-컨벤션)
- [컴포넌트 개발](#컴포넌트-개발)
- [API 개발](#api-개발)
- [데이터베이스 작업](#데이터베이스-작업)
- [테스트 가이드](#테스트-가이드)
- [디버깅](#디버깅)
- [성능 최적화](#성능-최적화)
- [배포 프로세스](#배포-프로세스)

## 개발 환경 설정

### 필수 도구

```bash
# Node.js 버전 관리 (nvm 사용 권장)
nvm install 20
nvm use 20

# 패키지 매니저
npm install -g pnpm  # pnpm 사용 권장

# 개발 도구
npm install -g typescript
npm install -g @vercel/cli
```

### VS Code 설정

**.vscode/settings.json:**
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.enablePromptUseWorkspaceTsdk": true,
  "tailwindCSS.experimental.classRegex": [
    ["clsx\\(([^)]*)\\)", "(?:'|\"|`)([^']*)(?:'|\"|`)"]
  ]
}
```

### 권장 VS Code 확장

- ESLint
- Prettier
- Tailwind CSS IntelliSense
- Prisma
- GitLens
- Thunder Client (API 테스트)
- Error Lens

### 환경 변수 설정

**.env.local:**
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/jobmap_dev"

# Redis
REDIS_URL="redis://localhost:6379"

# Map APIs
NEXT_PUBLIC_KAKAO_MAP_KEY="your_kakao_key"
NEXT_PUBLIC_NAVER_MAP_CLIENT_ID="your_naver_id"

# Auth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="development_secret_key_change_in_production"

# AWS (개발용 LocalStack 사용 가능)
AWS_ACCESS_KEY_ID="test"
AWS_SECRET_ACCESS_KEY="test"
AWS_REGION="ap-northeast-2"
S3_BUCKET="jobmap-dev"

# Crawler
CRAWLER_USER_AGENT="Mozilla/5.0 JobMapKorea/1.0"
CRAWLER_TIMEOUT=30000
CRAWLER_RETRY_ATTEMPTS=3

# Monitoring
SENTRY_DSN="your_sentry_dsn"
NEXT_PUBLIC_GA_ID="your_ga_id"

# Feature Flags
ENABLE_SOCIAL_LOGIN=true
ENABLE_CRAWLER=false
ENABLE_NOTIFICATIONS=false
```

## 프로젝트 구조

### 디렉토리 구조

```
jobmap-korea/
├── app/                      # Next.js App Router
│   ├── (auth)/              # 인증 관련 페이지 그룹
│   │   ├── login/
│   │   └── signup/
│   ├── (main)/              # 메인 페이지 그룹
│   │   ├── page.tsx         # 홈페이지
│   │   ├── jobs/            # 채용공고 페이지
│   │   └── companies/       # 회사 페이지
│   ├── api/                 # API 라우트
│   │   ├── auth/
│   │   ├── jobs/
│   │   └── companies/
│   ├── components/          # 페이지별 컴포넌트
│   ├── layout.tsx           # 루트 레이아웃
│   └── global.css           # 전역 스타일
│
├── components/              # 공통 컴포넌트
│   ├── ui/                 # 기본 UI 컴포넌트
│   │   ├── Button/
│   │   ├── Input/
│   │   └── Modal/
│   ├── map/                # 지도 관련 컴포넌트
│   │   ├── MapContainer.tsx
│   │   ├── MapMarker.tsx
│   │   └── MapCluster.tsx
│   ├── job/                # 채용공고 컴포넌트
│   │   ├── JobCard.tsx
│   │   ├── JobList.tsx
│   │   └── JobFilter.tsx
│   └── layout/             # 레이아웃 컴포넌트
│       ├── Header.tsx
│       ├── Footer.tsx
│       └── Sidebar.tsx
│
├── lib/                     # 유틸리티 및 설정
│   ├── api/                # API 클라이언트
│   │   ├── client.ts
│   │   └── endpoints.ts
│   ├── db/                 # 데이터베이스 관련
│   │   ├── prisma.ts
│   │   └── queries/
│   ├── services/           # 비즈니스 로직
│   │   ├── job.service.ts
│   │   └── company.service.ts
│   ├── utils/              # 유틸리티 함수
│   │   ├── format.ts
│   │   └── validation.ts
│   └── hooks/              # Custom React Hooks
│       ├── useMap.ts
│       └── useJobs.ts
│
├── prisma/                  # Prisma 설정
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
│
├── public/                  # 정적 파일
│   ├── images/
│   └── fonts/
│
├── tests/                   # 테스트 파일
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
└── types/                   # TypeScript 타입 정의
    ├── api.d.ts
    ├── models.d.ts
    └── global.d.ts
```

### 파일 네이밍 컨벤션

```typescript
// 컴포넌트: PascalCase
JobCard.tsx
MapContainer.tsx

// 유틸리티/훅: camelCase
useJobs.ts
formatDate.ts

// 상수: UPPER_SNAKE_CASE
API_ENDPOINTS.ts
CONSTANTS.ts

// 타입: PascalCase with .d.ts or .types.ts
Job.types.ts
api.d.ts
```

## 코딩 컨벤션

### TypeScript 스타일 가이드

```typescript
// 1. 인터페이스 정의
interface JobData {
  id: string;
  title: string;
  company: Company;
  location: Location;
  salary?: SalaryRange;  // 선택적 속성
  skills: string[];       // 배열
  isActive: boolean;      // boolean은 is/has 접두사
  createdAt: Date;
}

// 2. 타입 별칭
type JobStatus = 'draft' | 'published' | 'expired';
type JobId = string;

// 3. 함수 정의
// 명시적 반환 타입 선언
const calculateSalary = (base: number, bonus: number): number => {
  return base + bonus;
};

// async 함수
const fetchJobs = async (filters: JobFilters): Promise<Job[]> => {
  try {
    const response = await api.get('/jobs', { params: filters });
    return response.data;
  } catch (error) {
    console.error('Failed to fetch jobs:', error);
    throw error;
  }
};

// 4. React 컴포넌트
interface JobCardProps {
  job: Job;
  onBookmark?: (id: string) => void;
  className?: string;
}

const JobCard: React.FC<JobCardProps> = ({ job, onBookmark, className }) => {
  const handleBookmark = useCallback(() => {
    onBookmark?.(job.id);
  }, [job.id, onBookmark]);

  return (
    <div className={clsx('job-card', className)}>
      {/* 컴포넌트 내용 */}
    </div>
  );
};

// 5. Custom Hook
const useJobs = (initialFilters?: JobFilters) => {
  const [filters, setFilters] = useState(initialFilters);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // 로직
  }, [filters]);

  return { jobs, loading, error, setFilters };
};
```

### React 베스트 프랙티스

```typescript
// 1. 컴포넌트 구조
const JobList: React.FC<JobListProps> = ({ filters }) => {
  // 1. Hooks
  const router = useRouter();
  const { jobs, loading } = useJobs(filters);

  // 2. State
  const [selectedJob, setSelectedJob] = useState<string | null>(null);

  // 3. Computed values
  const filteredJobs = useMemo(() => {
    return jobs.filter(job => job.isActive);
  }, [jobs]);

  // 4. Effects
  useEffect(() => {
    // Side effects
  }, []);

  // 5. Event handlers
  const handleJobSelect = useCallback((id: string) => {
    setSelectedJob(id);
  }, []);

  // 6. Render helpers
  const renderJobCard = (job: Job) => (
    <JobCard key={job.id} job={job} />
  );

  // 7. Main render
  if (loading) return <Loading />;
  if (!jobs.length) return <EmptyState />;

  return (
    <div className="job-list">
      {filteredJobs.map(renderJobCard)}
    </div>
  );
};

// 2. 성능 최적화
// memo 사용
const ExpensiveComponent = memo(({ data }) => {
  // 렌더링 비용이 높은 컴포넌트
});

// useMemo 사용
const expensiveValue = useMemo(() => {
  return computeExpensiveValue(data);
}, [data]);

// useCallback 사용
const handleClick = useCallback((id: string) => {
  // 이벤트 핸들러
}, [dependency]);
```

### CSS/Tailwind 컨벤션

```tsx
// 1. Tailwind 클래스 순서
// 레이아웃 → 스페이싱 → 크기 → 배경 → 테두리 → 텍스트 → 효과
<div className="flex flex-col gap-4 p-4 w-full bg-white border rounded-lg text-gray-900 shadow-sm hover:shadow-md transition-shadow">

// 2. 조건부 스타일링 (clsx 사용)
import clsx from 'clsx';

<button
  className={clsx(
    'px-4 py-2 rounded-lg font-medium transition-colors',
    {
      'bg-blue-500 text-white hover:bg-blue-600': variant === 'primary',
      'bg-gray-200 text-gray-900 hover:bg-gray-300': variant === 'secondary',
      'opacity-50 cursor-not-allowed': disabled,
    }
  )}
/>

// 3. 컴포넌트별 스타일 분리
const styles = {
  container: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
  grid: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6',
  card: 'bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow',
};

<div className={styles.container}>
  <div className={styles.grid}>
    <div className={styles.card}>
```

## 컴포넌트 개발

### 컴포넌트 생성 템플릿

```typescript
// components/job/JobCard.tsx
import { memo, useCallback } from 'react';
import clsx from 'clsx';
import type { Job } from '@/types/models';

interface JobCardProps {
  job: Job;
  selected?: boolean;
  onSelect?: (job: Job) => void;
  className?: string;
}

/**
 * JobCard 컴포넌트
 * 채용공고 카드를 표시하는 컴포넌트
 */
const JobCard = memo<JobCardProps>(({
  job,
  selected = false,
  onSelect,
  className
}) => {
  const handleClick = useCallback(() => {
    onSelect?.(job);
  }, [job, onSelect]);

  return (
    <article
      className={clsx(
        'job-card p-4 bg-white rounded-lg shadow-sm',
        'hover:shadow-md transition-shadow cursor-pointer',
        {
          'ring-2 ring-blue-500': selected,
        },
        className
      )}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      aria-label={`${job.title} at ${job.company.name}`}
    >
      <h3 className="text-lg font-semibold">{job.title}</h3>
      <p className="text-gray-600">{job.company.name}</p>
      {/* 추가 내용 */}
    </article>
  );
});

JobCard.displayName = 'JobCard';

export default JobCard;
```

### Storybook 스토리 작성

```typescript
// components/job/JobCard.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import JobCard from './JobCard';
import { mockJob } from '@/tests/mocks/job';

const meta: Meta<typeof JobCard> = {
  title: 'Components/Job/JobCard',
  component: JobCard,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    selected: { control: 'boolean' },
    onSelect: { action: 'selected' },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    job: mockJob,
  },
};

export const Selected: Story = {
  args: {
    job: mockJob,
    selected: true,
  },
};

export const WithLongTitle: Story = {
  args: {
    job: {
      ...mockJob,
      title: 'Senior Full Stack Developer with Cloud Architecture Experience',
    },
  },
};
```

## API 개발

### API Route 템플릿

```typescript
// app/api/jobs/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { withAuth } from '@/lib/api/middleware';
import { ApiError, handleApiError } from '@/lib/api/errors';

// 요청 검증 스키마
const querySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  sort: z.enum(['created_at', 'deadline', 'salary']).optional(),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export async function GET(request: NextRequest) {
  try {
    // 1. 쿼리 파라미터 파싱 및 검증
    const searchParams = request.nextUrl.searchParams;
    const query = querySchema.parse({
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
      sort: searchParams.get('sort'),
      order: searchParams.get('order'),
    });

    // 2. 데이터 조회
    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: query.sort ? { [query.sort]: query.order } : undefined,
        include: {
          company: true,
          location: true,
        },
      }),
      prisma.job.count(),
    ]);

    // 3. 응답 포맷팅
    return NextResponse.json({
      success: true,
      data: {
        jobs,
        pagination: {
          page: query.page,
          limit: query.limit,
          total,
          totalPages: Math.ceil(total / query.limit),
        },
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

// POST 요청 (인증 필요)
export const POST = withAuth(async (request: NextRequest) => {
  try {
    const body = await request.json();

    // 요청 본문 검증
    const jobSchema = z.object({
      title: z.string().min(1).max(255),
      description: z.string(),
      companyId: z.string().uuid(),
      // ... 추가 필드
    });

    const data = jobSchema.parse(body);

    // 데이터 생성
    const job = await prisma.job.create({
      data,
      include: {
        company: true,
        location: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: job,
    }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
});
```

### 서비스 레이어

```typescript
// lib/services/job.service.ts
import { prisma } from '@/lib/db/prisma';
import { redis } from '@/lib/cache/redis';
import type { Job, JobFilters, PaginationParams } from '@/types/models';

export class JobService {
  private static CACHE_TTL = 60 * 5; // 5분

  /**
   * 채용공고 목록 조회
   */
  static async findJobs(
    filters: JobFilters,
    pagination: PaginationParams
  ): Promise<{ jobs: Job[]; total: number }> {
    // 캐시 키 생성
    const cacheKey = this.getCacheKey('jobs', { filters, pagination });

    // 캐시 확인
    const cached = await redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    // DB 쿼리 빌드
    const where = this.buildWhereClause(filters);

    // 데이터 조회
    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        skip: (pagination.page - 1) * pagination.limit,
        take: pagination.limit,
        include: {
          company: true,
          location: true,
        },
      }),
      prisma.job.count({ where }),
    ]);

    // 결과 캐싱
    const result = { jobs, total };
    await redis.setex(cacheKey, this.CACHE_TTL, JSON.stringify(result));

    return result;
  }

  /**
   * WHERE 절 생성
   */
  private static buildWhereClause(filters: JobFilters) {
    const where: any = {
      isActive: true,
    };

    if (filters.keyword) {
      where.OR = [
        { title: { contains: filters.keyword, mode: 'insensitive' } },
        { description: { contains: filters.keyword, mode: 'insensitive' } },
      ];
    }

    if (filters.location) {
      where.location = {
        city: filters.location.city,
        district: filters.location.district,
      };
    }

    if (filters.salary) {
      where.salaryMin = { gte: filters.salary.min };
      where.salaryMax = { lte: filters.salary.max };
    }

    return where;
  }

  /**
   * 캐시 키 생성
   */
  private static getCacheKey(prefix: string, params: any): string {
    const hash = crypto
      .createHash('md5')
      .update(JSON.stringify(params))
      .digest('hex');
    return `${prefix}:${hash}`;
  }

  /**
   * 캐시 무효화
   */
  static async invalidateCache(pattern: string): Promise<void> {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  }
}
```

## 데이터베이스 작업

### Prisma 스키마 정의

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Company {
  id            String   @id @default(cuid())
  name          String
  logo          String?
  website       String?
  description   String?
  industry      String?
  employeeCount Int?
  foundedYear   Int?

  jobs          Job[]
  locations     CompanyLocation[]

  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@index([name])
  @@map("companies")
}

model Job {
  id             String   @id @default(cuid())
  title          String
  description    String?
  requirements   String[]
  benefits       String[]

  companyId      String
  company        Company  @relation(fields: [companyId], references: [id])

  locationId     String
  location       Location @relation(fields: [locationId], references: [id])

  salaryMin      Int?
  salaryMax      Int?
  salaryCurrency String   @default("KRW")

  experienceMin  Int?
  experienceMax  Int?

  employmentType String?
  deadline       DateTime?
  sourceUrl      String?

  isActive       Boolean  @default(true)
  viewCount      Int      @default(0)
  applyCount     Int      @default(0)

  bookmarks      Bookmark[]

  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  @@index([companyId])
  @@index([locationId])
  @@index([deadline])
  @@index([createdAt])
  @@map("jobs")
}
```

### 마이그레이션

```bash
# 새 마이그레이션 생성
npx prisma migrate dev --name add_job_table

# 마이그레이션 적용 (프로덕션)
npx prisma migrate deploy

# 스키마 변경 후 클라이언트 재생성
npx prisma generate

# 데이터베이스 리셋 (개발용)
npx prisma migrate reset
```

### Seed 데이터

```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker/locale/ko';

const prisma = new PrismaClient();

async function main() {
  // 회사 생성
  const companies = await Promise.all(
    Array.from({ length: 10 }).map(() =>
      prisma.company.create({
        data: {
          name: faker.company.name(),
          website: faker.internet.url(),
          description: faker.company.catchPhrase(),
          industry: faker.helpers.arrayElement(['IT', '금융', '제조', '서비스']),
          employeeCount: faker.number.int({ min: 10, max: 1000 }),
          foundedYear: faker.number.int({ min: 1990, max: 2023 }),
        },
      })
    )
  );

  // 위치 생성
  const locations = await Promise.all(
    Array.from({ length: 20 }).map(() =>
      prisma.location.create({
        data: {
          address: faker.location.streetAddress(),
          city: faker.helpers.arrayElement(['서울', '부산', '대구', '인천']),
          district: faker.location.county(),
          latitude: faker.location.latitude({ min: 33, max: 38 }),
          longitude: faker.location.longitude({ min: 126, max: 130 }),
        },
      })
    )
  );

  // 채용공고 생성
  for (const company of companies) {
    for (let i = 0; i < 5; i++) {
      await prisma.job.create({
        data: {
          title: faker.person.jobTitle(),
          description: faker.lorem.paragraphs(3),
          requirements: faker.lorem.sentences(5).split('.').filter(Boolean),
          benefits: faker.lorem.sentences(3).split('.').filter(Boolean),
          companyId: company.id,
          locationId: faker.helpers.arrayElement(locations).id,
          salaryMin: faker.number.int({ min: 3000, max: 5000 }) * 10000,
          salaryMax: faker.number.int({ min: 5000, max: 10000 }) * 10000,
          experienceMin: faker.number.int({ min: 0, max: 3 }),
          experienceMax: faker.number.int({ min: 3, max: 10 }),
          employmentType: faker.helpers.arrayElement(['full_time', 'contract', 'intern']),
          deadline: faker.date.future(),
        },
      });
    }
  }

  console.log('Seed data created successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

## 테스트 가이드

### 단위 테스트

```typescript
// tests/unit/services/job.service.test.ts
import { JobService } from '@/lib/services/job.service';
import { prismaMock } from '@/tests/mocks/prisma';

describe('JobService', () => {
  describe('findJobs', () => {
    it('should return jobs with pagination', async () => {
      // Given
      const mockJobs = [
        { id: '1', title: 'Developer' },
        { id: '2', title: 'Designer' },
      ];

      prismaMock.job.findMany.mockResolvedValue(mockJobs);
      prismaMock.job.count.mockResolvedValue(10);

      // When
      const result = await JobService.findJobs(
        {},
        { page: 1, limit: 20 }
      );

      // Then
      expect(result.jobs).toEqual(mockJobs);
      expect(result.total).toBe(10);
      expect(prismaMock.job.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 20,
        })
      );
    });

    it('should filter jobs by keyword', async () => {
      // Test implementation
    });
  });
});
```

### 통합 테스트

```typescript
// tests/integration/api/jobs.test.ts
import { GET } from '@/app/api/jobs/route';
import { createMockRequest } from '@/tests/utils';
import { prisma } from '@/lib/db/prisma';

describe('GET /api/jobs', () => {
  beforeEach(async () => {
    // 테스트 데이터 준비
    await prisma.job.createMany({
      data: [
        { title: 'Backend Developer', companyId: '1', locationId: '1' },
        { title: 'Frontend Developer', companyId: '2', locationId: '2' },
      ],
    });
  });

  afterEach(async () => {
    // 테스트 데이터 정리
    await prisma.job.deleteMany();
  });

  it('should return paginated jobs', async () => {
    // Given
    const request = createMockRequest({
      url: '/api/jobs?page=1&limit=10',
    });

    // When
    const response = await GET(request);
    const data = await response.json();

    // Then
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.jobs).toHaveLength(2);
    expect(data.data.pagination).toEqual({
      page: 1,
      limit: 10,
      total: 2,
      totalPages: 1,
    });
  });
});
```

### E2E 테스트

```typescript
// tests/e2e/job-search.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Job Search', () => {
  test('should search and filter jobs', async ({ page }) => {
    // 홈페이지 방문
    await page.goto('/');

    // 검색어 입력
    await page.fill('[data-testid="search-input"]', 'Developer');
    await page.click('[data-testid="search-button"]');

    // 결과 확인
    await expect(page.locator('[data-testid="job-card"]')).toHaveCount(5);

    // 필터 적용
    await page.click('[data-testid="filter-location"]');
    await page.selectOption('[data-testid="location-select"]', '서울');

    // 필터링된 결과 확인
    await expect(page.locator('[data-testid="job-card"]')).toHaveCount(3);

    // 상세 페이지 이동
    await page.click('[data-testid="job-card"]:first-child');
    await expect(page).toHaveURL(/\/jobs\/\w+/);
    await expect(page.locator('h1')).toContainText('Developer');
  });

  test('should display job on map', async ({ page }) => {
    await page.goto('/map');

    // 지도 로드 대기
    await page.waitForSelector('[data-testid="map-container"]');

    // 마커 클릭
    await page.click('[data-testid="map-marker"]:first-child');

    // 팝업 확인
    await expect(page.locator('[data-testid="job-popup"]')).toBeVisible();
  });
});
```

## 디버깅

### 디버깅 설정

**.vscode/launch.json:**
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: debug server-side",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev"
    },
    {
      "name": "Next.js: debug client-side",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:3000"
    },
    {
      "name": "Debug Jest Tests",
      "type": "node",
      "request": "launch",
      "runtimeArgs": [
        "--inspect-brk",
        "${workspaceRoot}/node_modules/.bin/jest",
        "--runInBand"
      ],
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
```

### 디버깅 팁

```typescript
// 1. Console 디버깅
console.log('Data:', JSON.stringify(data, null, 2));
console.table(array);
console.time('operation');
// ... 코드
console.timeEnd('operation');

// 2. React DevTools
// Chrome Extension 설치 후 컴포넌트 트리 확인

// 3. Network 디버깅
// Chrome DevTools Network 탭에서 API 요청 확인

// 4. Performance 분석
if (typeof window !== 'undefined' && window.performance) {
  performance.mark('myFunction-start');
  // ... 함수 실행
  performance.mark('myFunction-end');
  performance.measure('myFunction', 'myFunction-start', 'myFunction-end');

  const measure = performance.getEntriesByName('myFunction')[0];
  console.log(`myFunction took ${measure.duration}ms`);
}
```

## 성능 최적화

### Next.js 최적화

```typescript
// 1. 이미지 최적화
import Image from 'next/image';

<Image
  src="/company-logo.png"
  alt="Company Logo"
  width={100}
  height={100}
  loading="lazy"
  placeholder="blur"
  blurDataURL="data:image/jpeg;base64,..."
/>

// 2. 동적 임포트
const MapComponent = dynamic(() => import('@/components/map/MapComponent'), {
  loading: () => <MapSkeleton />,
  ssr: false,
});

// 3. 프리페칭
import { prefetch } from '@/lib/api/client';

// 링크 호버 시 프리페칭
<Link
  href="/jobs/123"
  onMouseEnter={() => prefetch('/api/jobs/123')}
>

// 4. ISR (Incremental Static Regeneration)
export async function generateStaticParams() {
  const jobs = await getPopularJobs();
  return jobs.map((job) => ({
    id: job.id,
  }));
}

export const revalidate = 3600; // 1시간마다 재생성
```

### 데이터베이스 최적화

```typescript
// 1. 쿼리 최적화
// Bad - N+1 문제
const jobs = await prisma.job.findMany();
for (const job of jobs) {
  const company = await prisma.company.findUnique({
    where: { id: job.companyId },
  });
}

// Good - Include 사용
const jobs = await prisma.job.findMany({
  include: {
    company: true,
    location: true,
  },
});

// 2. 인덱스 활용
// prisma/schema.prisma
model Job {
  // ...
  @@index([companyId, createdAt])
  @@index([locationId, isActive])
}

// 3. 배치 처리
const batchSize = 100;
for (let i = 0; i < data.length; i += batchSize) {
  const batch = data.slice(i, i + batchSize);
  await prisma.job.createMany({ data: batch });
}
```

### 프론트엔드 최적화

```typescript
// 1. React.memo 사용
const JobCard = memo(({ job }) => {
  // 컴포넌트 로직
}, (prevProps, nextProps) => {
  // 커스텀 비교 로직
  return prevProps.job.id === nextProps.job.id;
});

// 2. Virtual Scrolling
import { FixedSizeList } from 'react-window';

<FixedSizeList
  height={600}
  itemCount={jobs.length}
  itemSize={100}
  width="100%"
>
  {({ index, style }) => (
    <div style={style}>
      <JobCard job={jobs[index]} />
    </div>
  )}
</FixedSizeList>

// 3. 디바운싱
const debouncedSearch = useMemo(
  () => debounce((query: string) => {
    searchJobs(query);
  }, 300),
  []
);
```

## 배포 프로세스

### 환경별 설정

```bash
# .env.development
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# .env.staging
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://staging.jobmapkorea.com/api

# .env.production
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://api.jobmapkorea.com
```

### CI/CD Pipeline

**.github/workflows/deploy.yml:**
```yaml
name: Deploy

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm run test:ci

      - name: Run E2E tests
        run: npm run test:e2e

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    steps:
      - uses: actions/checkout@v3

      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

### 모니터링 설정

```typescript
// lib/monitoring/sentry.ts
import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
  beforeSend(event) {
    // 민감한 정보 필터링
    if (event.request?.cookies) {
      delete event.request.cookies;
    }
    return event;
  },
});

// 에러 리포팅
export const reportError = (error: Error, context?: any) => {
  Sentry.captureException(error, {
    extra: context,
  });
};
```

## 트러블슈팅

### 일반적인 문제 해결

```typescript
// 1. Hydration 에러
// 문제: 서버와 클라이언트 렌더링 불일치
// 해결:
const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
}, []);

if (!mounted) return null;

// 2. 메모리 누수
// 문제: 컴포넌트 언마운트 후 상태 업데이트
// 해결:
useEffect(() => {
  let cancelled = false;

  fetchData().then((data) => {
    if (!cancelled) {
      setData(data);
    }
  });

  return () => {
    cancelled = true;
  };
}, []);

// 3. TypeScript 타입 에러
// 문제: 타입 추론 실패
// 해결:
const data = await fetch('/api/jobs').then(
  (res) => res.json() as Promise<JobResponse>
);
```

## 참고 자료

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Best Practices](https://www.prisma.io/docs/guides)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Tailwind CSS](https://tailwindcss.com/docs)