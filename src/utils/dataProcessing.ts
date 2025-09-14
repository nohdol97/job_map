import { format, formatDistance, parseISO, isValid } from 'date-fns';
import { ko } from 'date-fns/locale';
import { DISTANCE, DATE_FORMATS, EXPERIENCE_LEVELS, EMPLOYMENT_TYPES } from '@/constants/businessRules';

// Additional utility functions for testing
export function formatCurrency(amount: number, currency: string = 'KRW'): string {
  const formatter = new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
  return formatter.format(amount);
}

export function formatNumber(num: number, decimals: number = 0): string {
  return new Intl.NumberFormat('ko-KR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(num);
}

export function parseJSON(str: string, defaultValue: any = null): any {
  try {
    return JSON.parse(str);
  } catch {
    return defaultValue;
  }
}

export function groupBy<T>(array: T[], key: string | ((item: T) => string)): Record<string, T[]> {
  return array.reduce((result, item) => {
    const groupKey = typeof key === 'function' ? key(item) : (item as any)[key];
    if (!result[groupKey]) result[groupKey] = [];
    result[groupKey].push(item);
    return result;
  }, {} as Record<string, T[]>);
}

export function sortBy<T>(array: T[], key: string | null, order: 'asc' | 'desc' = 'asc'): T[] {
  return [...array].sort((a, b) => {
    const aVal = key ? (a as any)[key] : a;
    const bVal = key ? (b as any)[key] : b;
    if (order === 'asc') {
      return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
    } else {
      return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
    }
  });
}

export function filterBy<T>(array: T[], predicate: ((item: T) => boolean) | Record<string, any>): T[] {
  if (typeof predicate === 'function') {
    return array.filter(predicate);
  }
  return array.filter(item =>
    Object.entries(predicate).every(([key, value]) => (item as any)[key] === value)
  );
}

export function uniqueBy<T>(array: T[], key?: string): T[] {
  if (!key) {
    return [...new Set(array)];
  }
  const seen = new Set();
  return array.filter(item => {
    const k = (item as any)[key];
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function chunk<T>(array: T[], size: number): T[][] {
  if (!array.length) return [];
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

export function flatten<T>(array: any[], depth: number = Infinity): T[] {
  return depth > 0
    ? array.reduce((acc, val) =>
        acc.concat(Array.isArray(val) ? flatten(val, depth - 1) : val), [])
    : array.slice();
}

export function mergeDeep(...objects: any[]): any {
  return objects.reduce((prev, obj) => {
    Object.keys(obj).forEach(key => {
      const pVal = prev[key];
      const oVal = obj[key];

      if (Array.isArray(pVal) && Array.isArray(oVal)) {
        prev[key] = pVal.concat(...oVal);
      } else if (pVal && typeof pVal === 'object' && oVal && typeof oVal === 'object') {
        prev[key] = mergeDeep(pVal, oVal);
      } else {
        prev[key] = oVal;
      }
    });
    return prev;
  }, {});
}

export function pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  const result = {} as Pick<T, K>;
  keys.forEach(key => {
    if (key in obj) {
      result[key] = obj[key];
    }
  });
  return result;
}

export function omit<T extends object, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
  const result = { ...obj } as any;
  keys.forEach(key => {
    delete result[key];
  });
  return result;
}

export function isEmpty(value: any): boolean {
  if (value == null) return true;
  if (typeof value === 'string' || Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

export function calculatePercentage(value: number, total: number, decimals: number = 0): number {
  if (total === 0) return 0;
  return Math.round(((value / total) * 100) * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

export function calculateAverage(numbers: number[]): number {
  if (numbers.length === 0) return 0;
  return numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
}

export function calculateMedian(numbers: number[]): number {
  if (numbers.length === 0) return 0;
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Haversine 공식을 사용한 두 지점 간 거리 계산 (km)
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (value: number) => (value * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = DISTANCE.EARTH_RADIUS_KM * c;

  return Math.round(distance * Math.pow(10, DISTANCE.DEFAULT_PRECISION)) /
         Math.pow(10, DISTANCE.DEFAULT_PRECISION);
}

/**
 * 채용 공고 데이터 정규화
 */
export function normalizeJobData(job: any): any {
  return {
    ...job,
    formattedSalary: formatSalary(job.salary, job.salaryMax),
    formattedDeadline: formatDate(job.deadline),
    remainingDays: calculateRemainingDays(job.deadline),
    experienceLevelLabel: getExperienceLevelLabel(job.experienceLevel),
    employmentTypeLabel: getEmploymentTypeLabel(job.employmentType),
    isNew: isNewJob(job.createdAt),
    isUrgent: isUrgentJob(job.deadline),
    applicationCount: job._count?.applications || 0
  };
}

/**
 * 급여 포맷팅
 */
export function formatSalary(min?: number, max?: number): string {
  if (!min && !max) {
    return '협의';
  }

  const formatNumber = (num: number) => {
    if (num >= 100000000) {
      return `${(num / 100000000).toFixed(1)}억`;
    } else if (num >= 10000) {
      return `${Math.floor(num / 10000)}만원`;
    }
    return `${num.toLocaleString()}원`;
  };

  if (min && !max) {
    return `${formatNumber(min)} 이상`;
  }

  if (!min && max) {
    return `${formatNumber(max)} 이하`;
  }

  if (min === max) {
    return formatNumber(min!);
  }

  return `${formatNumber(min!)} ~ ${formatNumber(max!)}`;
}

/**
 * 날짜 포맷팅
 */
export function formatDate(date: string | Date, formatStr?: string): string {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;

  if (!isValid(parsedDate)) {
    return '유효하지 않은 날짜';
  }

  return format(parsedDate, formatStr || DATE_FORMATS.DISPLAY, { locale: ko });
}

/**
 * 상대 시간 포맷팅
 */
export function formatRelativeTime(date: string | Date): string {
  const parsedDate = typeof date === 'string' ? parseISO(date) : date;

  if (!isValid(parsedDate)) {
    return '유효하지 않은 날짜';
  }

  return formatDistance(parsedDate, new Date(), {
    addSuffix: true,
    locale: ko
  });
}

/**
 * 마감일까지 남은 일수 계산
 */
export function calculateRemainingDays(deadline: string | Date): number {
  const deadlineDate = typeof deadline === 'string' ? parseISO(deadline) : deadline;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  deadlineDate.setHours(0, 0, 0, 0);

  const diffTime = deadlineDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return Math.max(0, diffDays);
}

/**
 * 새로운 공고 여부 확인 (3일 이내)
 */
export function isNewJob(createdAt: string | Date): boolean {
  const created = typeof createdAt === 'string' ? parseISO(createdAt) : createdAt;
  const threeDaysAgo = new Date();
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

  return created > threeDaysAgo;
}

/**
 * 긴급 공고 여부 확인 (마감 7일 이내)
 */
export function isUrgentJob(deadline: string | Date): boolean {
  const remainingDays = calculateRemainingDays(deadline);
  return remainingDays <= 7 && remainingDays > 0;
}

/**
 * 경력 레벨 라벨 가져오기
 */
export function getExperienceLevelLabel(level: string): string {
  return EXPERIENCE_LEVELS[level as keyof typeof EXPERIENCE_LEVELS]?.label || level;
}

/**
 * 고용 형태 라벨 가져오기
 */
export function getEmploymentTypeLabel(type: string): string {
  return EMPLOYMENT_TYPES[type as keyof typeof EMPLOYMENT_TYPES]?.label || type;
}

/**
 * 문자열 줄이기
 */
export function truncateString(str: string, maxLength: number): string {
  if (str.length <= maxLength) {
    return str;
  }
  return str.slice(0, maxLength - 3) + '...';
}

/**
 * HTML 태그 제거
 */
export function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]*>/g, '');
}

/**
 * 검색어 하이라이팅
 */
export function highlightKeyword(text: string, keyword: string): string {
  if (!keyword) return text;

  const regex = new RegExp(`(${keyword})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
}

/**
 * 배열을 청크로 분할
 */
export function chunkArray<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

/**
 * 객체 깊은 복사
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime()) as unknown as T;
  }

  if (obj instanceof Array) {
    return obj.map(item => deepClone(item)) as unknown as T;
  }

  if (obj instanceof Object) {
    const clonedObj = {} as T;
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }

  return obj;
}

/**
 * 디바운스 함수
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };

    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * 쓰로틀 함수
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func.apply(null, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * URL 쿼리 파라미터 파싱
 */
export function parseQueryParams(queryString: string): Record<string, string> {
  const params: Record<string, string> = {};
  const searchParams = new URLSearchParams(queryString);

  searchParams.forEach((value, key) => {
    params[key] = value;
  });

  return params;
}

/**
 * 객체를 쿼리 스트링으로 변환
 */
export function objectToQueryString(obj: Record<string, any>): string {
  const params = new URLSearchParams();

  Object.entries(obj).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        value.forEach(item => params.append(key, String(item)));
      } else {
        params.append(key, String(value));
      }
    }
  });

  return params.toString();
}

/**
 * 이메일 마스킹
 */
export function maskEmail(email: string): string {
  const [username, domain] = email.split('@');
  if (!username || !domain) return email;

  const maskedUsername = username.length > 3
    ? username.slice(0, 3) + '*'.repeat(Math.min(username.length - 3, 5))
    : username[0] + '*'.repeat(username.length - 1);

  return `${maskedUsername}@${domain}`;
}

/**
 * 전화번호 포맷팅
 */
export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');

  if (cleaned.length === 11) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`;
  } else if (cleaned.length === 10) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }

  return phone;
}

/**
 * 파일 크기 포맷팅
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * 스킬 태그 정규화
 */
export function normalizeSkillTags(skills: string[]): string[] {
  return skills
    .map(skill => skill.trim().toLowerCase())
    .filter(skill => skill.length > 0)
    .filter((skill, index, self) => self.indexOf(skill) === index);
}

/**
 * 좌표 유효성 검사
 */
export function isValidCoordinate(lat: number, lng: number): boolean {
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

/**
 * 안전한 JSON 파싱
 */
export function safeJsonParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
}

/**
 * 랜덤 ID 생성
 */
export function generateRandomId(prefix: string = ''): string {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substr(2, 9);
  return prefix ? `${prefix}_${timestamp}_${randomStr}` : `${timestamp}_${randomStr}`;
}