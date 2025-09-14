# 데이터베이스 설정 가이드

## 개요
JobMap Korea는 PostgreSQL 데이터베이스와 Prisma ORM을 사용합니다.

## 사전 요구사항
- PostgreSQL 14 이상
- Node.js 18 이상

## PostgreSQL 설치

### macOS
```bash
# Homebrew를 사용한 설치
brew install postgresql@14
brew services start postgresql@14
```

### Windows
[PostgreSQL 공식 사이트](https://www.postgresql.org/download/windows/)에서 설치 프로그램을 다운로드하여 설치

### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

## 데이터베이스 생성

### 1. PostgreSQL 접속
```bash
psql -U postgres
```

### 2. 데이터베이스 생성
```sql
CREATE DATABASE jobmap_korea;
CREATE USER jobmap_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE jobmap_korea TO jobmap_user;
\q
```

## 환경 변수 설정

### 1. `.env.local` 파일 생성
프로젝트 루트에 `.env.local` 파일을 생성하고 다음 내용을 입력:

```env
DATABASE_URL="postgresql://jobmap_user:your_secure_password@localhost:5432/jobmap_korea?schema=public"
```

## Prisma 설정

### 1. 의존성 설치
```bash
npm install
```

### 2. Prisma 클라이언트 생성
```bash
npm run db:generate
```

### 3. 데이터베이스 마이그레이션
```bash
npm run db:migrate
```

### 4. 시드 데이터 생성 (개발용)
```bash
npm run db:seed
```

## 유용한 명령어

### Prisma Studio 실행 (GUI 데이터베이스 관리 도구)
```bash
npm run db:studio
```

### 스키마 변경 후 마이그레이션
```bash
npm run db:migrate
```

### 스키마 변경을 마이그레이션 없이 적용 (개발용)
```bash
npm run db:push
```

## 데이터베이스 스키마

### 주요 테이블

#### Company (회사)
- 회사 기본 정보
- 본사 위치 (위도/경도)
- 산업 분야, 직원 수 등

#### CompanyLocation (회사 지점)
- 회사의 여러 지점/사무실 위치
- 각 지점별 위도/경도

#### JobPosting (채용공고)
- 채용 상세 정보
- 급여, 경력, 직무 카테고리
- 원본 채용 사이트 정보

#### User (사용자)
- 사용자 계정 정보
- 선호 설정
- OAuth 연동 정보

#### Application (지원 내역)
- 사용자의 채용공고 지원 기록

#### Bookmark (북마크)
- 채용공고 또는 회사 북마크

#### SearchHistory (검색 기록)
- 사용자 검색 이력

#### Notification (알림)
- 사용자 알림 메시지

#### CrawlLog (크롤링 로그)
- 채용 정보 크롤링 기록

## 트러블슈팅

### PostgreSQL 연결 오류
```
Error: P1001
Can't reach database server at localhost:5432
```

**해결 방법:**
1. PostgreSQL 서비스가 실행 중인지 확인
   ```bash
   # macOS
   brew services list

   # Linux
   sudo systemctl status postgresql
   ```

2. 방화벽 설정 확인

3. PostgreSQL 설정 파일에서 연결 허용 확인
   - `postgresql.conf`: `listen_addresses = 'localhost'`
   - `pg_hba.conf`: 로컬 연결 허용 설정

### Prisma 마이그레이션 오류
```
Error: P3009
migrate found failed migrations in the target database
```

**해결 방법:**
```bash
# 마이그레이션 재설정
npx prisma migrate reset
```

## 프로덕션 배포

### 1. 프로덕션 데이터베이스 URL 설정
```env
DATABASE_URL="postgresql://username:password@production-host:5432/database_name?schema=public&sslmode=require"
```

### 2. 마이그레이션 실행
```bash
npx prisma migrate deploy
```

### 3. 연결 풀링 설정 (선택사항)
PgBouncer 또는 Prisma Data Proxy 사용 권장

## 백업 및 복구

### 백업
```bash
pg_dump -U jobmap_user -h localhost jobmap_korea > backup.sql
```

### 복구
```bash
psql -U jobmap_user -h localhost jobmap_korea < backup.sql
```

## 성능 최적화

### 인덱스
스키마에 정의된 인덱스:
- Company: name, (latitude, longitude)
- CompanyLocation: companyId, (latitude, longitude)
- JobPosting: 여러 필드에 대한 인덱스

### 쿼리 최적화
- N+1 문제 방지를 위해 include 사용
- 필요한 필드만 select
- 페이지네이션 구현

## 모니터링

### 쿼리 로깅 (개발 환경)
```typescript
const prisma = new PrismaClient({
  log: ['query', 'error', 'warn'],
})
```

### 성능 모니터링 도구
- pgAdmin
- DataGrip
- Prisma Studio