# API Documentation

JobMap Korea API 문서입니다. 모든 API는 RESTful 규칙을 따르며 JSON 형식으로 응답합니다.

## 목차

- [인증](#인증)
- [채용 공고 API](#채용-공고-api)
- [회사 정보 API](#회사-정보-api)
- [필터 API](#필터-api)
- [북마크 API](#북마크-api)
- [에러 핸들링](#에러-핸들링)

## Base URL

```
Development: http://localhost:3000/api
Production: https://api.jobmapkorea.com
```

## 인증

일부 API는 인증이 필요합니다. JWT 토큰을 사용하며, 헤더에 포함시켜야 합니다.

```http
Authorization: Bearer {token}
```

## 채용 공고 API

### 채용 공고 목록 조회

채용 공고 목록을 페이지네이션과 함께 조회합니다.

**Endpoint:** `GET /api/jobs`

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| page | number | No | 페이지 번호 (기본값: 1) |
| limit | number | No | 페이지당 항목 수 (기본값: 20, 최대: 100) |
| sort | string | No | 정렬 기준 (created_at, deadline, salary) |
| order | string | No | 정렬 순서 (asc, desc) |

**Response:**
```json
{
  "success": true,
  "data": {
    "jobs": [
      {
        "id": "job_123",
        "title": "백엔드 개발자",
        "company": {
          "id": "company_456",
          "name": "테크 컴퍼니",
          "logo": "https://example.com/logo.png"
        },
        "location": {
          "address": "서울특별시 강남구 테헤란로 123",
          "lat": 37.5012,
          "lng": 127.0396
        },
        "salary": {
          "min": 4000,
          "max": 6000,
          "currency": "KRW",
          "period": "year"
        },
        "experience": {
          "min": 3,
          "max": 5
        },
        "employment_type": "full_time",
        "deadline": "2024-12-31T23:59:59Z",
        "created_at": "2024-01-01T00:00:00Z",
        "updated_at": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "total_pages": 8
    }
  }
}
```

### 채용 공고 상세 조회

특정 채용 공고의 상세 정보를 조회합니다.

**Endpoint:** `GET /api/jobs/:id`

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | string | Yes | 채용 공고 ID |

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "job_123",
    "title": "백엔드 개발자",
    "description": "우리 회사는 혁신적인 기술로...",
    "requirements": [
      "Node.js 경력 3년 이상",
      "PostgreSQL 경험",
      "RESTful API 설계 경험"
    ],
    "benefits": [
      "4대 보험",
      "유연 근무제",
      "교육 지원"
    ],
    "company": {
      "id": "company_456",
      "name": "테크 컴퍼니",
      "logo": "https://example.com/logo.png",
      "website": "https://techcompany.com",
      "employee_count": 150,
      "founded_year": 2015,
      "industry": "IT/소프트웨어"
    },
    "location": {
      "address": "서울특별시 강남구 테헤란로 123",
      "detail_address": "테크빌딩 10층",
      "lat": 37.5012,
      "lng": 127.0396,
      "subway_stations": [
        {
          "name": "선릉역",
          "line": "2호선",
          "distance": 200
        }
      ]
    },
    "salary": {
      "min": 4000,
      "max": 6000,
      "currency": "KRW",
      "period": "year",
      "negotiable": true
    },
    "experience": {
      "min": 3,
      "max": 5,
      "required": true
    },
    "education": {
      "level": "bachelor",
      "major": ["컴퓨터공학", "소프트웨어공학"],
      "required": false
    },
    "skills": ["Node.js", "PostgreSQL", "Docker", "AWS"],
    "employment_type": "full_time",
    "work_hours": {
      "start": "09:00",
      "end": "18:00",
      "flexible": true
    },
    "application_process": [
      "서류 전형",
      "1차 기술 면접",
      "2차 임원 면접"
    ],
    "deadline": "2024-12-31T23:59:59Z",
    "source_url": "https://saramin.co.kr/job/123456",
    "view_count": 1234,
    "apply_count": 56,
    "bookmark_count": 89,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
}
```

### 지도 범위 내 채용 공고 조회

지도의 특정 범위 내에 있는 채용 공고를 조회합니다.

**Endpoint:** `POST /api/jobs/map`

**Request Body:**
```json
{
  "bounds": {
    "north": 37.5326,
    "south": 37.4633,
    "east": 127.0824,
    "west": 126.9652
  },
  "zoom_level": 14,
  "cluster": true,
  "filters": {
    "job_category": ["backend", "frontend"],
    "experience": {
      "min": 0,
      "max": 5
    },
    "salary": {
      "min": 3000
    }
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "type": "FeatureCollection",
    "features": [
      {
        "type": "Feature",
        "geometry": {
          "type": "Point",
          "coordinates": [127.0396, 37.5012]
        },
        "properties": {
          "id": "job_123",
          "title": "백엔드 개발자",
          "company_name": "테크 컴퍼니",
          "salary_range": "4000-6000만원",
          "deadline": "2024-12-31",
          "cluster": false
        }
      },
      {
        "type": "Feature",
        "geometry": {
          "type": "Point",
          "coordinates": [127.0296, 37.5112]
        },
        "properties": {
          "cluster": true,
          "cluster_id": "cluster_1",
          "point_count": 15,
          "point_count_abbreviated": "15"
        }
      }
    ],
    "total": 45,
    "clusters": 3
  }
}
```

### 채용 공고 필터링

다양한 조건으로 채용 공고를 필터링합니다.

**Endpoint:** `POST /api/jobs/filter`

**Request Body:**
```json
{
  "filters": {
    "keyword": "Node.js",
    "job_category": ["backend", "fullstack"],
    "company_size": ["startup", "medium"],
    "location": {
      "city": "서울",
      "district": ["강남구", "서초구"]
    },
    "salary": {
      "min": 4000,
      "max": 8000
    },
    "experience": {
      "min": 2,
      "max": 5
    },
    "employment_type": ["full_time", "contract"],
    "education": ["bachelor", "master"],
    "skills": ["Node.js", "React"],
    "benefits": ["재택근무", "유연근무제"]
  },
  "sort": {
    "field": "created_at",
    "order": "desc"
  },
  "pagination": {
    "page": 1,
    "limit": 20
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "jobs": [...],
    "aggregations": {
      "job_category": {
        "backend": 45,
        "frontend": 32,
        "fullstack": 28
      },
      "salary_range": {
        "0-3000": 12,
        "3000-5000": 34,
        "5000-7000": 23,
        "7000+": 15
      },
      "location": {
        "서울": 65,
        "경기": 19
      }
    },
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 84,
      "total_pages": 5
    }
  }
}
```

## 회사 정보 API

### 회사 목록 조회

등록된 회사 목록을 조회합니다.

**Endpoint:** `GET /api/companies`

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| page | number | No | 페이지 번호 (기본값: 1) |
| limit | number | No | 페이지당 항목 수 (기본값: 20) |
| industry | string | No | 산업 분야 필터 |
| size | string | No | 회사 규모 (startup, small, medium, large) |

**Response:**
```json
{
  "success": true,
  "data": {
    "companies": [
      {
        "id": "company_456",
        "name": "테크 컴퍼니",
        "logo": "https://example.com/logo.png",
        "industry": "IT/소프트웨어",
        "employee_count": 150,
        "founded_year": 2015,
        "location": {
          "address": "서울특별시 강남구",
          "lat": 37.5012,
          "lng": 127.0396
        },
        "active_job_count": 5
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 200,
      "total_pages": 10
    }
  }
}
```

### 회사 상세 정보 조회

특정 회사의 상세 정보와 채용 공고를 조회합니다.

**Endpoint:** `GET /api/companies/:id`

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | string | Yes | 회사 ID |

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "company_456",
    "name": "테크 컴퍼니",
    "logo": "https://example.com/logo.png",
    "description": "혁신적인 기술로 세상을 바꾸는 회사입니다.",
    "website": "https://techcompany.com",
    "industry": "IT/소프트웨어",
    "employee_count": 150,
    "founded_year": 2015,
    "ceo": "김대표",
    "revenue": "100억원",
    "locations": [
      {
        "type": "headquarters",
        "address": "서울특별시 강남구 테헤란로 123",
        "lat": 37.5012,
        "lng": 127.0396
      }
    ],
    "benefits": [
      "4대 보험",
      "유연 근무제",
      "교육 지원",
      "스톡옵션"
    ],
    "culture": {
      "work_life_balance": 4.2,
      "career_growth": 4.0,
      "compensation": 3.8,
      "management": 3.9,
      "culture": 4.1,
      "overall": 4.0
    },
    "tech_stack": ["Node.js", "React", "PostgreSQL", "AWS"],
    "active_jobs": [
      {
        "id": "job_123",
        "title": "백엔드 개발자",
        "deadline": "2024-12-31",
        "employment_type": "full_time"
      }
    ],
    "stats": {
      "total_jobs_posted": 45,
      "active_jobs": 5,
      "avg_salary": 5500,
      "hiring_rate": 0.85
    }
  }
}
```

### 지도 범위 내 회사 조회

지도의 특정 범위 내에 있는 회사들을 조회합니다.

**Endpoint:** `POST /api/companies/map`

**Request Body:**
```json
{
  "bounds": {
    "north": 37.5326,
    "south": 37.4633,
    "east": 127.0824,
    "west": 126.9652
  },
  "filters": {
    "industry": ["IT/소프트웨어", "금융"],
    "size": ["medium", "large"],
    "has_active_jobs": true
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "companies": [
      {
        "id": "company_456",
        "name": "테크 컴퍼니",
        "location": {
          "lat": 37.5012,
          "lng": 127.0396
        },
        "active_job_count": 5,
        "industry": "IT/소프트웨어"
      }
    ],
    "total": 23
  }
}
```

## 필터 API

### 필터 옵션 조회

사용 가능한 필터 옵션들을 조회합니다.

**Endpoint:** `GET /api/filters`

**Response:**
```json
{
  "success": true,
  "data": {
    "job_categories": [
      {"value": "backend", "label": "백엔드", "count": 234},
      {"value": "frontend", "label": "프론트엔드", "count": 189},
      {"value": "fullstack", "label": "풀스택", "count": 145}
    ],
    "locations": {
      "cities": [
        {"value": "seoul", "label": "서울", "count": 456},
        {"value": "gyeonggi", "label": "경기", "count": 234}
      ],
      "districts": {
        "seoul": [
          {"value": "gangnam", "label": "강남구", "count": 89},
          {"value": "seocho", "label": "서초구", "count": 67}
        ]
      }
    },
    "company_sizes": [
      {"value": "startup", "label": "스타트업 (1-10명)", "count": 123},
      {"value": "small", "label": "소기업 (11-50명)", "count": 234},
      {"value": "medium", "label": "중견기업 (51-200명)", "count": 156},
      {"value": "large", "label": "대기업 (200명+)", "count": 89}
    ],
    "employment_types": [
      {"value": "full_time", "label": "정규직", "count": 567},
      {"value": "contract", "label": "계약직", "count": 123},
      {"value": "intern", "label": "인턴", "count": 45}
    ],
    "experience_levels": [
      {"value": "entry", "label": "신입", "range": [0, 0], "count": 234},
      {"value": "junior", "label": "주니어", "range": [1, 3], "count": 345},
      {"value": "mid", "label": "미드레벨", "range": [4, 7], "count": 234},
      {"value": "senior", "label": "시니어", "range": [8, null], "count": 123}
    ],
    "skills": [
      {"value": "javascript", "label": "JavaScript", "count": 456},
      {"value": "python", "label": "Python", "count": 389},
      {"value": "java", "label": "Java", "count": 345}
    ],
    "benefits": [
      {"value": "remote", "label": "재택근무", "count": 234},
      {"value": "flexible", "label": "유연근무제", "count": 345},
      {"value": "stock", "label": "스톡옵션", "count": 123}
    ]
  }
}
```

## 북마크 API

### 북마크 목록 조회

사용자의 북마크 목록을 조회합니다. (인증 필요)

**Endpoint:** `GET /api/bookmarks`

**Headers:**
```http
Authorization: Bearer {token}
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| type | string | No | 북마크 타입 (job, company, all) |
| page | number | No | 페이지 번호 |
| limit | number | No | 페이지당 항목 수 |

**Response:**
```json
{
  "success": true,
  "data": {
    "bookmarks": [
      {
        "id": "bookmark_789",
        "type": "job",
        "target_id": "job_123",
        "target": {
          "id": "job_123",
          "title": "백엔드 개발자",
          "company_name": "테크 컴퍼니",
          "deadline": "2024-12-31"
        },
        "created_at": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 15,
      "total_pages": 1
    }
  }
}
```

### 북마크 추가

채용 공고나 회사를 북마크에 추가합니다. (인증 필요)

**Endpoint:** `POST /api/bookmarks`

**Headers:**
```http
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "type": "job",
  "target_id": "job_123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "bookmark_789",
    "type": "job",
    "target_id": "job_123",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

### 북마크 삭제

북마크를 삭제합니다. (인증 필요)

**Endpoint:** `DELETE /api/bookmarks/:id`

**Headers:**
```http
Authorization: Bearer {token}
```

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | string | Yes | 북마크 ID |

**Response:**
```json
{
  "success": true,
  "message": "북마크가 삭제되었습니다."
}
```

## 에러 핸들링

모든 API는 일관된 에러 응답 형식을 사용합니다.

### 에러 응답 형식

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "사용자 친화적인 에러 메시지",
    "details": {
      "field": "추가 정보"
    }
  }
}
```

### 에러 코드

| Code | HTTP Status | Description |
|------|-------------|-------------|
| UNAUTHORIZED | 401 | 인증되지 않은 요청 |
| FORBIDDEN | 403 | 권한이 없는 요청 |
| NOT_FOUND | 404 | 리소스를 찾을 수 없음 |
| VALIDATION_ERROR | 400 | 요청 데이터 검증 실패 |
| RATE_LIMIT_EXCEEDED | 429 | API 호출 제한 초과 |
| INTERNAL_SERVER_ERROR | 500 | 서버 내부 오류 |

### 에러 응답 예시

**400 Bad Request:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "요청 데이터가 올바르지 않습니다.",
    "details": {
      "salary.min": "최소 급여는 0보다 커야 합니다.",
      "experience.max": "최대 경력은 최소 경력보다 커야 합니다."
    }
  }
}
```

**404 Not Found:**
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "요청한 채용 공고를 찾을 수 없습니다.",
    "details": {
      "id": "job_999"
    }
  }
}
```

**429 Too Many Requests:**
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "API 호출 제한을 초과했습니다. 잠시 후 다시 시도해주세요.",
    "details": {
      "limit": 100,
      "reset_at": "2024-01-01T01:00:00Z"
    }
  }
}
```

## Rate Limiting

API 호출은 다음과 같이 제한됩니다:

- **인증되지 않은 요청**: 시간당 100회
- **인증된 요청**: 시간당 1000회
- **기업 계정**: 시간당 10000회

Rate limit 정보는 응답 헤더에 포함됩니다:

```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1672531200
```

## Pagination

페이지네이션이 지원되는 엔드포인트는 다음 파라미터를 사용합니다:

- `page`: 페이지 번호 (1부터 시작)
- `limit`: 페이지당 항목 수 (최대 100)

응답에는 다음 정보가 포함됩니다:

```json
{
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "total_pages": 8,
    "has_next": true,
    "has_prev": false
  }
}
```

## Webhooks

실시간 알림을 위한 Webhook을 설정할 수 있습니다.

### Webhook 이벤트

- `job.created`: 새로운 채용 공고 등록
- `job.updated`: 채용 공고 수정
- `job.expired`: 채용 공고 마감
- `company.created`: 새로운 회사 등록

### Webhook 페이로드 예시

```json
{
  "event": "job.created",
  "timestamp": "2024-01-01T00:00:00Z",
  "data": {
    "id": "job_123",
    "title": "백엔드 개발자",
    "company_id": "company_456",
    "company_name": "테크 컴퍼니"
  }
}
```

## SDK 및 클라이언트 라이브러리

다양한 언어별 SDK를 제공합니다:

- [JavaScript/TypeScript SDK](https://github.com/jobmapkorea/js-sdk)
- [Python SDK](https://github.com/jobmapkorea/python-sdk)
- [Go SDK](https://github.com/jobmapkorea/go-sdk)

### JavaScript SDK 사용 예시

```javascript
import { JobMapClient } from '@jobmapkorea/sdk';

const client = new JobMapClient({
  apiKey: 'your-api-key'
});

// 채용 공고 조회
const jobs = await client.jobs.list({
  page: 1,
  limit: 20,
  filters: {
    location: { city: '서울' },
    salary: { min: 4000 }
  }
});

// 회사 정보 조회
const company = await client.companies.get('company_456');
```

## 문의 및 지원

- API 관련 문의: api@jobmapkorea.com
- 기술 지원: [GitHub Issues](https://github.com/jobmapkorea/api/issues)
- API 상태: [status.jobmapkorea.com](https://status.jobmapkorea.com)