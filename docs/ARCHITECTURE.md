# Architecture Documentation

JobMap Korea의 시스템 아키텍처 문서입니다.

## 목차

- [시스템 개요](#시스템-개요)
- [아키텍처 원칙](#아키텍처-원칙)
- [기술 스택](#기술-스택)
- [시스템 구성도](#시스템-구성도)
- [컴포넌트 설명](#컴포넌트-설명)
- [데이터 흐름](#데이터-흐름)
- [데이터베이스 설계](#데이터베이스-설계)
- [보안 아키텍처](#보안-아키텍처)
- [확장성 전략](#확장성-전략)
- [모니터링 및 로깅](#모니터링-및-로깅)

## 시스템 개요

JobMap Korea는 마이크로서비스 기반의 모놀리식 하이브리드 아키텍처를 채택하고 있습니다. 초기에는 모놀리식으로 시작하여 빠른 개발과 배포를 목표로 하며, 향후 트래픽 증가에 따라 점진적으로 마이크로서비스로 전환할 수 있는 구조입니다.

### 핵심 특징
- **서버리스 우선**: Vercel의 서버리스 환경에서 최적화된 성능
- **이벤트 기반**: 비동기 작업 처리를 위한 큐 시스템
- **캐싱 전략**: 다층 캐싱으로 응답 속도 최적화
- **확장 가능**: 수평적 확장이 가능한 구조

## 아키텍처 원칙

### 1. Domain-Driven Design (DDD)
- 비즈니스 도메인별로 명확한 경계 설정
- Job, Company, User, Map 도메인으로 구분

### 2. Clean Architecture
- 의존성 역전 원칙 준수
- 비즈니스 로직과 인프라 분리
- 테스트 가능한 코드 구조

### 3. API First
- RESTful API 설계 원칙 준수
- OpenAPI 3.0 스펙 문서화
- 버전 관리 전략

### 4. Progressive Enhancement
- 기본 기능 우선 구현
- 점진적 기능 향상
- 브라우저 호환성 보장

## 기술 스택

### Frontend
```yaml
Framework: Next.js 15 (App Router)
Language: TypeScript 5.0
Styling:
  - Tailwind CSS 3.0
  - CSS Modules
State Management:
  - Zustand (Client)
  - TanStack Query (Server State)
Map:
  - Kakao Maps SDK
  - Naver Maps SDK (Fallback)
UI Components:
  - Radix UI (Headless)
  - Framer Motion (Animation)
Build Tools:
  - Turbopack
  - SWC
```

### Backend
```yaml
Runtime: Node.js 20 LTS
Framework: Next.js API Routes
Database:
  - PostgreSQL 15 (Primary)
  - Redis 7 (Cache & Queue)
ORM: Prisma 5
Queue: Bull
Authentication: NextAuth.js v5
File Storage: AWS S3
Search: Elasticsearch (Future)
```

### Infrastructure
```yaml
Hosting:
  - Vercel (Application)
  - AWS RDS (Database)
  - AWS ElastiCache (Redis)
CDN: Cloudflare
CI/CD: GitHub Actions
Container: Docker
Monitoring:
  - Sentry (Error Tracking)
  - Google Analytics (Usage)
  - Grafana (Metrics)
```

## 시스템 구성도

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[Web Browser]
        MOB[Mobile Browser]
    end

    subgraph "CDN Layer"
        CF[Cloudflare CDN]
    end

    subgraph "Application Layer"
        subgraph "Vercel Edge Network"
            EF[Edge Functions]
            MW[Middleware]
        end

        subgraph "Next.js Application"
            APP[App Router]
            API[API Routes]
            SSR[SSR/SSG]
        end
    end

    subgraph "Service Layer"
        AUTH[Auth Service]
        JOB[Job Service]
        COMPANY[Company Service]
        MAP[Map Service]
        CRAWLER[Crawler Service]
    end

    subgraph "Data Layer"
        subgraph "Primary Storage"
            PG[(PostgreSQL)]
        end

        subgraph "Cache Layer"
            REDIS[(Redis)]
        end

        subgraph "Queue System"
            BULL[Bull Queue]
        end

        subgraph "Object Storage"
            S3[AWS S3]
        end
    end

    subgraph "External Services"
        KAKAO[Kakao Maps API]
        NAVER[Naver Maps API]
        SARAMIN[Saramin API]
        JOBKOREA[JobKorea API]
    end

    WEB --> CF
    MOB --> CF
    CF --> EF
    EF --> MW
    MW --> APP
    APP --> API
    API --> AUTH
    API --> JOB
    API --> COMPANY
    API --> MAP

    JOB --> PG
    JOB --> REDIS
    COMPANY --> PG
    COMPANY --> REDIS
    MAP --> KAKAO
    MAP --> NAVER

    CRAWLER --> SARAMIN
    CRAWLER --> JOBKOREA
    CRAWLER --> BULL
    BULL --> PG

    AUTH --> PG
    APP --> S3
```

## 컴포넌트 설명

### Frontend Components

#### 1. Map Component
```typescript
// 주요 기능
- 지도 렌더링 및 상호작용
- 마커 클러스터링
- 실시간 위치 업데이트
- 필터 적용

// 기술적 구현
- React.memo로 불필요한 리렌더링 방지
- Virtual DOM 최적화
- Lazy loading for markers
- Web Workers for clustering calculations
```

#### 2. Filter Component
```typescript
// 주요 기능
- 다중 필터 관리
- 필터 상태 저장
- URL 동기화

// 기술적 구현
- Zustand를 통한 상태 관리
- URL query params 동기화
- Debounced search
```

#### 3. Job List Component
```typescript
// 주요 기능
- 무한 스크롤
- 정렬 및 필터링
- 북마크 기능

// 기술적 구현
- React Query infinite queries
- Intersection Observer API
- Optimistic updates
```

### Backend Services

#### 1. Job Service
```typescript
class JobService {
  // 핵심 메서드
  - findJobs(filters, pagination)
  - getJobById(id)
  - createJob(data)
  - updateJob(id, data)
  - deleteJob(id)
  - searchJobs(query)

  // 비즈니스 로직
  - 중복 제거
  - 데이터 정규화
  - 위치 정보 검증
  - 급여 범위 검증
}
```

#### 2. Company Service
```typescript
class CompanyService {
  // 핵심 메서드
  - findCompanies(filters)
  - getCompanyById(id)
  - createCompany(data)
  - updateCompany(id, data)
  - getCompanyJobs(id)

  // 비즈니스 로직
  - 회사 정보 검증
  - 위치 지오코딩
  - 로고 업로드 처리
}
```

#### 3. Crawler Service
```typescript
class CrawlerService {
  // 핵심 메서드
  - scheduleCrawling()
  - crawlSaramin()
  - crawlJobKorea()
  - processRawData()
  - detectDuplicates()

  // 스케줄링
  - Cron 기반 자동 실행
  - 실패 시 재시도 로직
  - Rate limiting
}
```

#### 4. Map Service
```typescript
class MapService {
  // 핵심 메서드
  - geocodeAddress(address)
  - reverseGeocode(lat, lng)
  - getJobsInBounds(bounds)
  - clusterMarkers(markers, zoom)

  // 최적화
  - 지오코딩 결과 캐싱
  - 공간 인덱싱 (PostGIS)
  - 동적 클러스터링
}
```

## 데이터 흐름

### 1. 채용 공고 조회 플로우
```
1. Client → Request with filters
2. API Route → Validate request
3. Job Service → Query builder
4. Cache Check → Redis
5. If miss → PostgreSQL query
6. Transform → Response formatting
7. Cache Update → Store in Redis
8. Response → Client
```

### 2. 크롤링 데이터 플로우
```
1. Scheduler → Trigger crawling job
2. Queue → Add to Bull queue
3. Worker → Fetch external data
4. Processor → Clean & normalize
5. Validator → Check duplicates
6. Database → Insert/Update
7. Cache → Invalidate affected
8. Notification → Alert subscribers
```

### 3. 지도 데이터 플로우
```
1. Map Init → Load base map
2. Bounds Change → Get visible area
3. API Call → Fetch jobs in bounds
4. Clustering → Group nearby markers
5. Render → Display on map
6. Interaction → Handle clicks/hovers
7. Detail Load → Fetch job details
8. Cache → Store viewed items
```

## 데이터베이스 설계

### ERD (Entity Relationship Diagram)

```sql
-- 주요 테이블 구조

-- 회사 테이블
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    logo_url VARCHAR(500),
    website VARCHAR(500),
    description TEXT,
    industry VARCHAR(100),
    employee_count INTEGER,
    founded_year INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 위치 테이블
CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    address VARCHAR(500) NOT NULL,
    detail_address VARCHAR(255),
    city VARCHAR(100),
    district VARCHAR(100),
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 채용공고 테이블
CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id),
    location_id UUID REFERENCES locations(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    requirements TEXT[],
    benefits TEXT[],
    salary_min INTEGER,
    salary_max INTEGER,
    salary_currency VARCHAR(3) DEFAULT 'KRW',
    experience_min INTEGER,
    experience_max INTEGER,
    employment_type VARCHAR(50),
    deadline TIMESTAMP,
    source_url VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    view_count INTEGER DEFAULT 0,
    apply_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 사용자 테이블
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100),
    password_hash VARCHAR(255),
    role VARCHAR(50) DEFAULT 'user',
    email_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 북마크 테이블
CREATE TABLE bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    job_id UUID REFERENCES jobs(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, job_id)
);

-- 인덱스 생성
CREATE INDEX idx_jobs_company ON jobs(company_id);
CREATE INDEX idx_jobs_location ON jobs(location_id);
CREATE INDEX idx_jobs_deadline ON jobs(deadline);
CREATE INDEX idx_jobs_created ON jobs(created_at);
CREATE INDEX idx_locations_coords ON locations(latitude, longitude);
CREATE INDEX idx_bookmarks_user ON bookmarks(user_id);
```

### 데이터 모델링 원칙
- 정규화: 3NF 준수
- 인덱싱: 검색 성능 최적화
- 파티셔닝: 시간 기반 파티셔닝 (향후)
- 샤딩: 지역별 샤딩 (향후)

## 보안 아키텍처

### 1. 인증 및 인가
```yaml
Authentication:
  - JWT 기반 토큰 인증
  - Refresh Token 전략
  - OAuth 2.0 소셜 로그인

Authorization:
  - RBAC (Role-Based Access Control)
  - API Key for external access
  - Rate limiting per user/IP
```

### 2. 데이터 보안
```yaml
Encryption:
  - HTTPS/TLS 1.3
  - Database encryption at rest
  - Sensitive data hashing (bcrypt)

Data Protection:
  - SQL Injection 방지 (Parameterized queries)
  - XSS 방지 (Content Security Policy)
  - CSRF 토큰
```

### 3. 인프라 보안
```yaml
Network:
  - VPC 격리
  - Security Groups
  - WAF (Web Application Firewall)

Monitoring:
  - 실시간 위협 탐지
  - 감사 로그
  - 이상 행동 감지
```

## 확장성 전략

### 1. 수평적 확장
```yaml
Application:
  - Stateless 설계
  - Load balancing
  - Auto-scaling

Database:
  - Read replicas
  - Connection pooling
  - Query optimization
```

### 2. 캐싱 전략
```yaml
Multi-level Caching:
  1. Browser Cache (Static assets)
  2. CDN Cache (Global distribution)
  3. Application Cache (In-memory)
  4. Redis Cache (Distributed)
  5. Database Cache (Query results)

Cache Invalidation:
  - TTL 기반
  - Event-driven invalidation
  - Cache tags
```

### 3. 성능 최적화
```yaml
Frontend:
  - Code splitting
  - Lazy loading
  - Image optimization (WebP, AVIF)
  - Bundle size optimization

Backend:
  - Database query optimization
  - N+1 query prevention
  - Batch processing
  - Async/await patterns
```

### 4. 마이크로서비스 전환 계획
```yaml
Phase 1 (Current):
  - Monolithic with clear boundaries
  - Service layer abstraction

Phase 2 (6 months):
  - Extract Crawler Service
  - Separate Queue system

Phase 3 (1 year):
  - Extract Map Service
  - API Gateway implementation

Phase 4 (Future):
  - Full microservices
  - Service mesh (Istio)
  - Kubernetes orchestration
```

## 모니터링 및 로깅

### 1. Application Monitoring
```yaml
Metrics:
  - Response time
  - Error rate
  - Throughput
  - Apdex score

Tools:
  - Sentry (Error tracking)
  - New Relic APM
  - Custom dashboards
```

### 2. Infrastructure Monitoring
```yaml
Metrics:
  - CPU/Memory usage
  - Disk I/O
  - Network throughput
  - Database connections

Tools:
  - CloudWatch
  - Grafana
  - Prometheus
```

### 3. Logging Strategy
```yaml
Log Levels:
  - ERROR: System errors
  - WARN: Potential issues
  - INFO: Important events
  - DEBUG: Detailed information

Log Aggregation:
  - ELK Stack (Elasticsearch, Logstash, Kibana)
  - Structured logging (JSON)
  - Correlation IDs
```

### 4. Alerting
```yaml
Alert Channels:
  - Slack
  - Email
  - PagerDuty

Alert Rules:
  - Error rate > 1%
  - Response time > 2s
  - Database connection failures
  - Queue backlog > 1000
```

## Disaster Recovery

### 1. Backup Strategy
```yaml
Database:
  - Daily automated backups
  - Point-in-time recovery
  - Cross-region replication

Application:
  - Infrastructure as Code
  - Configuration management
  - Deployment rollback
```

### 2. Recovery Objectives
```yaml
RTO (Recovery Time Objective): 1 hour
RPO (Recovery Point Objective): 1 hour
Availability Target: 99.9% (8.76 hours/year)
```

### 3. Failover Procedures
```yaml
Automatic:
  - Database failover
  - Load balancer health checks
  - Auto-scaling triggers

Manual:
  - DNS failover
  - Region switching
  - Data restoration
```

## Development Workflow

### 1. Git Workflow
```yaml
Branches:
  - main: Production
  - develop: Integration
  - feature/*: New features
  - hotfix/*: Emergency fixes

PR Process:
  - Code review required
  - CI/CD checks must pass
  - Automated testing
```

### 2. CI/CD Pipeline
```yaml
Continuous Integration:
  1. Code push
  2. Lint & Format check
  3. Unit tests
  4. Integration tests
  5. Build verification

Continuous Deployment:
  1. Merge to main
  2. Build production
  3. Run E2E tests
  4. Deploy to staging
  5. Smoke tests
  6. Deploy to production
  7. Health checks
```

### 3. Environment Management
```yaml
Environments:
  - Local: Development
  - Staging: Pre-production testing
  - Production: Live environment

Configuration:
  - Environment variables
  - Secret management (AWS Secrets Manager)
  - Feature flags
```

## Future Enhancements

### Short-term (3 months)
- Elasticsearch integration for advanced search
- GraphQL API layer
- WebSocket for real-time updates
- PWA capabilities

### Medium-term (6 months)
- Machine learning for job recommendations
- Mobile application (React Native)
- Multi-language support
- Advanced analytics dashboard

### Long-term (1 year)
- AI-powered resume matching
- Video interview platform
- Blockchain for credential verification
- Global expansion

## 참고 자료

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Best Practices](https://wiki.postgresql.org/wiki/Main_Page)
- [System Design Primer](https://github.com/donnemartin/system-design-primer)
- [Twelve-Factor App](https://12factor.net/)