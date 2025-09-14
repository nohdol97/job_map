/**
 * 비즈니스 규칙 및 상수 정의
 */
export const BUSINESS_RULES = {
  /**
   * 급여 관련 규칙
   */
  SALARY: {
    MIN: 0,
    MAX: 999999999,
    MAX_RANGE: 100000000, // 최대 급여 범위 (1억)
    JUNIOR_MAX: 60000000, // 주니어 최대 급여 (6천만원)
    SENIOR_MIN: 50000000, // 시니어 최소 급여 (5천만원)
    CURRENCY: 'KRW'
  },

  /**
   * 마감일 관련 규칙
   */
  DEADLINE: {
    MIN_DAYS: 3, // 최소 마감일 (3일)
    MAX_DAYS: 90, // 최대 마감일 (90일)
    WARNING_DAYS: 7, // 마감 임박 경고 (7일)
    EXTENSION_MAX_DAYS: 30 // 최대 연장 가능 일수
  },

  /**
   * 페이지네이션 규칙
   */
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
    MIN_LIMIT: 1
  },

  /**
   * 지원서 관련 규칙
   */
  APPLICATION: {
    MAX_PER_USER_PER_DAY: 10, // 일일 최대 지원 횟수
    MAX_PER_JOB: 1000, // 공고당 최대 지원자 수
    DUPLICATE_CHECK_DAYS: 30, // 중복 지원 체크 기간
    WITHDRAWAL_ALLOWED_DAYS: 7 // 지원 취소 가능 기간
  },

  /**
   * 회사 관련 규칙
   */
  COMPANY: {
    MAX_ACTIVE_JOBS: 50, // 회사당 최대 활성 공고 수
    MIN_DESCRIPTION_LENGTH: 50,
    MAX_DESCRIPTION_LENGTH: 5000,
    VERIFICATION_REQUIRED_SIZE: ['MEDIUM', 'LARGE', 'ENTERPRISE'] // 검증 필요 회사 규모
  },

  /**
   * 검색 관련 규칙
   */
  SEARCH: {
    MIN_KEYWORD_LENGTH: 2,
    MAX_KEYWORD_LENGTH: 50,
    MAX_DISTANCE_KM: 100, // 최대 검색 거리
    DEFAULT_DISTANCE_KM: 10, // 기본 검색 거리
    MAX_FILTER_ITEMS: 10 // 필터당 최대 선택 개수
  },

  /**
   * 파일 업로드 규칙
   */
  FILE_UPLOAD: {
    MAX_RESUME_SIZE_MB: 10,
    MAX_PORTFOLIO_SIZE_MB: 50,
    MAX_COMPANY_LOGO_SIZE_MB: 5,
    ALLOWED_RESUME_FORMATS: ['.pdf', '.doc', '.docx'],
    ALLOWED_IMAGE_FORMATS: ['.jpg', '.jpeg', '.png', '.gif', '.webp']
  },

  /**
   * 보안 관련 규칙
   */
  SECURITY: {
    MAX_LOGIN_ATTEMPTS: 5,
    LOCKOUT_DURATION_MINUTES: 30,
    SESSION_TIMEOUT_HOURS: 24,
    PASSWORD_MIN_LENGTH: 8,
    PASSWORD_REQUIRE_SPECIAL: true,
    TWO_FACTOR_REQUIRED_ROLES: ['ADMIN', 'COMPANY_ADMIN']
  },

  /**
   * 캐싱 규칙
   */
  CACHE: {
    JOB_LIST_TTL_SECONDS: 300, // 5분
    JOB_DETAIL_TTL_SECONDS: 600, // 10분
    COMPANY_INFO_TTL_SECONDS: 3600, // 1시간
    POPULAR_JOBS_TTL_SECONDS: 1800, // 30분
    SEARCH_RESULTS_TTL_SECONDS: 180 // 3분
  },

  /**
   * 알림 규칙
   */
  NOTIFICATION: {
    MAX_DAILY_EMAILS: 10,
    BATCH_SIZE: 100,
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY_SECONDS: 60
  },

  /**
   * 리뷰 및 평점 규칙
   */
  RATING: {
    MIN_SCORE: 1,
    MAX_SCORE: 5,
    MIN_REVIEW_LENGTH: 20,
    MAX_REVIEW_LENGTH: 1000,
    REVIEW_EDIT_ALLOWED_DAYS: 30
  }
};

/**
 * 시스템 상태 코드
 */
export const STATUS_CODES = {
  JOB: {
    DRAFT: 'DRAFT',
    ACTIVE: 'ACTIVE',
    PAUSED: 'PAUSED',
    CLOSED: 'CLOSED',
    EXPIRED: 'EXPIRED'
  },
  APPLICATION: {
    PENDING: 'PENDING',
    REVIEWING: 'REVIEWING',
    ACCEPTED: 'ACCEPTED',
    REJECTED: 'REJECTED',
    WITHDRAWN: 'WITHDRAWN'
  },
  COMPANY: {
    PENDING_VERIFICATION: 'PENDING_VERIFICATION',
    VERIFIED: 'VERIFIED',
    SUSPENDED: 'SUSPENDED',
    ACTIVE: 'ACTIVE'
  },
  USER: {
    ACTIVE: 'ACTIVE',
    INACTIVE: 'INACTIVE',
    SUSPENDED: 'SUSPENDED',
    DELETED: 'DELETED'
  }
};

/**
 * 에러 코드
 */
export const ERROR_CODES = {
  // 인증 관련
  AUTH_FAILED: 'AUTH_FAILED',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  INVALID_TOKEN: 'INVALID_TOKEN',
  UNAUTHORIZED: 'UNAUTHORIZED',

  // 검증 관련
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',
  MISSING_REQUIRED_FIELD: 'MISSING_REQUIRED_FIELD',

  // 리소스 관련
  NOT_FOUND: 'NOT_FOUND',
  ALREADY_EXISTS: 'ALREADY_EXISTS',
  LIMIT_EXCEEDED: 'LIMIT_EXCEEDED',

  // 비즈니스 로직 관련
  BUSINESS_RULE_VIOLATION: 'BUSINESS_RULE_VIOLATION',
  INVALID_STATE_TRANSITION: 'INVALID_STATE_TRANSITION',
  OPERATION_NOT_ALLOWED: 'OPERATION_NOT_ALLOWED',

  // 시스템 관련
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  DATABASE_ERROR: 'DATABASE_ERROR'
};

/**
 * 경력 레벨 매핑
 */
export const EXPERIENCE_LEVELS = {
  INTERN: { label: '인턴', min: 0, max: 0 },
  JUNIOR: { label: '주니어', min: 0, max: 3 },
  SENIOR: { label: '시니어', min: 3, max: 7 },
  LEAD: { label: '리드', min: 7, max: 10 },
  EXECUTIVE: { label: '임원', min: 10, max: null }
};

/**
 * 고용 형태 매핑
 */
export const EMPLOYMENT_TYPES = {
  FULL_TIME: { label: '정규직', code: 'FT' },
  PART_TIME: { label: '계약직', code: 'PT' },
  CONTRACT: { label: '파견직', code: 'CT' },
  FREELANCE: { label: '프리랜서', code: 'FL' },
  INTERNSHIP: { label: '인턴십', code: 'IN' }
};

/**
 * 회사 규모 매핑
 */
export const COMPANY_SIZES = {
  STARTUP: { label: '스타트업', minEmployees: 1, maxEmployees: 10 },
  SMALL: { label: '소기업', minEmployees: 11, maxEmployees: 50 },
  MEDIUM: { label: '중기업', minEmployees: 51, maxEmployees: 250 },
  LARGE: { label: '대기업', minEmployees: 251, maxEmployees: 1000 },
  ENTERPRISE: { label: '대규모기업', minEmployees: 1001, maxEmployees: null }
};

/**
 * 정렬 옵션
 */
export const SORT_OPTIONS = {
  CREATED_AT_DESC: { field: 'createdAt', order: 'desc', label: '최신순' },
  CREATED_AT_ASC: { field: 'createdAt', order: 'asc', label: '오래된순' },
  DEADLINE_ASC: { field: 'deadline', order: 'asc', label: '마감임박순' },
  SALARY_DESC: { field: 'salary', order: 'desc', label: '급여높은순' },
  SALARY_ASC: { field: 'salary', order: 'asc', label: '급여낮은순' },
  VIEW_COUNT_DESC: { field: 'viewCount', order: 'desc', label: '조회수순' }
};

/**
 * 거리 계산 상수 (Haversine formula)
 */
export const DISTANCE = {
  EARTH_RADIUS_KM: 6371,
  DEFAULT_PRECISION: 2
};

/**
 * 날짜 포맷
 */
export const DATE_FORMATS = {
  DISPLAY: 'yyyy년 MM월 dd일',
  DISPLAY_WITH_TIME: 'yyyy년 MM월 dd일 HH:mm',
  API: 'yyyy-MM-dd',
  API_WITH_TIME: 'yyyy-MM-dd HH:mm:ss',
  RELATIVE: 'relative' // 상대 시간 표시용
};