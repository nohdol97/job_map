import { z } from 'zod';
import { ValidationError } from './errors';

/**
 * 채용 공고 데이터 검증 스키마
 */
const jobPostingSchema = z.object({
  title: z.string()
    .min(5, '제목은 최소 5자 이상이어야 합니다.')
    .max(100, '제목은 최대 100자까지 가능합니다.'),

  description: z.string()
    .min(50, '설명은 최소 50자 이상이어야 합니다.')
    .max(5000, '설명은 최대 5000자까지 가능합니다.'),

  companyId: z.string().uuid('유효한 회사 ID가 아닙니다.'),

  location: z.string()
    .min(2, '위치는 최소 2자 이상이어야 합니다.')
    .max(100, '위치는 최대 100자까지 가능합니다.'),

  salary: z.number()
    .min(0, '급여는 0 이상이어야 합니다.')
    .optional(),

  salaryMax: z.number()
    .min(0, '최대 급여는 0 이상이어야 합니다.')
    .optional(),

  experienceLevel: z.enum(['INTERN', 'JUNIOR', 'SENIOR', 'LEAD', 'EXECUTIVE'])
    .describe('유효한 경력 레벨이 아닙니다.'),

  employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'FREELANCE', 'INTERNSHIP'])
    .describe('유효한 고용 형태가 아닙니다.'),

  skills: z.array(z.string())
    .max(20, '스킬은 최대 20개까지 등록 가능합니다.')
    .optional(),

  benefits: z.array(z.string())
    .max(10, '복지혜택은 최대 10개까지 등록 가능합니다.')
    .optional(),

  deadline: z.string()
    .or(z.date())
    .transform(val => new Date(val))
    .refine(date => date > new Date(), '마감일은 현재 시간 이후여야 합니다.'),

  requirements: z.string()
    .max(2000, '요구사항은 최대 2000자까지 가능합니다.')
    .optional(),

  preferredQualifications: z.string()
    .max(2000, '우대사항은 최대 2000자까지 가능합니다.')
    .optional()
});

/**
 * 검색 파라미터 검증 스키마
 */
const searchParamsSchema = z.object({
  keyword: z.string()
    .max(50, '검색어는 최대 50자까지 가능합니다.')
    .optional(),

  location: z.string()
    .max(50, '위치는 최대 50자까지 가능합니다.')
    .optional(),

  experienceLevel: z.enum(['INTERN', 'JUNIOR', 'SENIOR', 'LEAD', 'EXECUTIVE'])
    .optional(),

  salaryMin: z.number()
    .min(0, '최소 급여는 0 이상이어야 합니다.')
    .optional(),

  salaryMax: z.number()
    .min(0, '최대 급여는 0 이상이어야 합니다.')
    .optional(),

  employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'FREELANCE', 'INTERNSHIP'])
    .optional(),

  companyIds: z.array(z.string().uuid())
    .max(10, '회사는 최대 10개까지 선택 가능합니다.')
    .optional(),

  page: z.number()
    .int('페이지는 정수여야 합니다.')
    .min(1, '페이지는 1 이상이어야 합니다.')
    .optional(),

  limit: z.number()
    .int('개수는 정수여야 합니다.')
    .min(1, '개수는 1 이상이어야 합니다.')
    .max(100, '개수는 최대 100개까지 가능합니다.')
    .optional(),

  sortBy: z.enum(['createdAt', 'deadline', 'salary', 'viewCount'])
    .optional(),

  sortOrder: z.enum(['asc', 'desc'])
    .optional(),

  userLat: z.number()
    .min(-90, '위도는 -90 이상이어야 합니다.')
    .max(90, '위도는 90 이하여야 합니다.')
    .optional(),

  userLng: z.number()
    .min(-180, '경도는 -180 이상이어야 합니다.')
    .max(180, '경도는 180 이하여야 합니다.')
    .optional(),

  maxDistance: z.number()
    .min(0, '거리는 0 이상이어야 합니다.')
    .max(100, '거리는 최대 100km까지 가능합니다.')
    .optional()
});

/**
 * 회사 데이터 검증 스키마
 */
const companySchema = z.object({
  name: z.string()
    .min(2, '회사명은 최소 2자 이상이어야 합니다.')
    .max(100, '회사명은 최대 100자까지 가능합니다.'),

  description: z.string()
    .min(10, '회사 설명은 최소 10자 이상이어야 합니다.')
    .max(2000, '회사 설명은 최대 2000자까지 가능합니다.')
    .optional(),

  industry: z.string()
    .min(2, '산업 분야는 최소 2자 이상이어야 합니다.')
    .max(50, '산업 분야는 최대 50자까지 가능합니다.'),

  size: z.enum(['STARTUP', 'SMALL', 'MEDIUM', 'LARGE', 'ENTERPRISE'])
    .describe('유효한 회사 규모가 아닙니다.'),

  website: z.string()
    .url('유효한 URL 형식이 아닙니다.')
    .optional(),

  logo: z.string()
    .url('유효한 로고 URL이 아닙니다.')
    .optional(),

  address: z.string()
    .min(5, '주소는 최소 5자 이상이어야 합니다.')
    .max(200, '주소는 최대 200자까지 가능합니다.'),

  latitude: z.number()
    .min(-90, '위도는 -90 이상이어야 합니다.')
    .max(90, '위도는 90 이하여야 합니다.')
    .optional(),

  longitude: z.number()
    .min(-180, '경도는 -180 이상이어야 합니다.')
    .max(180, '경도는 180 이하여야 합니다.')
    .optional()
});

/**
 * 지원서 데이터 검증 스키마
 */
const applicationSchema = z.object({
  jobPostingId: z.string().uuid('유효한 채용 공고 ID가 아닙니다.'),

  applicantName: z.string()
    .min(2, '이름은 최소 2자 이상이어야 합니다.')
    .max(50, '이름은 최대 50자까지 가능합니다.'),

  applicantEmail: z.string()
    .email('유효한 이메일 형식이 아닙니다.'),

  applicantPhone: z.string()
    .regex(/^01[0-9]-?[0-9]{4}-?[0-9]{4}$/, '유효한 전화번호 형식이 아닙니다.'),

  resume: z.string()
    .url('유효한 이력서 URL이 아닙니다.')
    .optional(),

  coverLetter: z.string()
    .max(3000, '자기소개서는 최대 3000자까지 가능합니다.')
    .optional(),

  portfolio: z.string()
    .url('유효한 포트폴리오 URL이 아닙니다.')
    .optional()
});

/**
 * Generic input validation
 */
export function validateInput(data: any, schema: any): {
  isValid: boolean;
  errors: Array<{ field: string; message: string }>;
  data?: any;
} {
  const errors: Array<{ field: string; message: string }> = [];

  for (const [field, rules] of Object.entries(schema)) {
    const value = data[field];
    const fieldRules = rules as any;

    // Check required
    if (fieldRules.required && (value === undefined || value === null || value === '')) {
      errors.push({ field, message: `${field} is required` });
      continue;
    }

    if (value === undefined || value === null) continue;

    // Type validation
    switch (fieldRules.type) {
      case 'string':
        if (typeof value !== 'string') {
          errors.push({ field, message: `${field} must be a string` });
        } else {
          if (fieldRules.minLength && value.length < fieldRules.minLength) {
            errors.push({ field, message: `${field} must be at least ${fieldRules.minLength} characters` });
          }
          if (fieldRules.maxLength && value.length > fieldRules.maxLength) {
            errors.push({ field, message: `${field} must be at most ${fieldRules.maxLength} characters` });
          }
        }
        break;

      case 'number':
        if (typeof value !== 'number') {
          errors.push({ field, message: `${field} must be a number` });
        } else {
          if (fieldRules.min !== undefined && value < fieldRules.min) {
            errors.push({ field, message: `${field} must be at least ${fieldRules.min}` });
          }
          if (fieldRules.max !== undefined && value > fieldRules.max) {
            errors.push({ field, message: `${field} must be at most ${fieldRules.max}` });
          }
        }
        break;

      case 'email':
        if (!validateEmail(value)) {
          errors.push({ field, message: `${field} must be a valid email` });
        }
        break;

      case 'url':
        if (!validateUrl(value)) {
          errors.push({ field, message: `${field} must be a valid URL` });
        }
        break;

      case 'date':
        if (!validateDate(value)) {
          errors.push({ field, message: `${field} must be a valid date` });
        }
        break;

      case 'enum':
        if (!fieldRules.values?.includes(value)) {
          errors.push({ field, message: `${field} must be one of: ${fieldRules.values?.join(', ')}` });
        }
        break;
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: errors.length === 0 ? data : undefined
  };
}

/**
 * Validate job posting data
 */
export function validateJobPosting(data: any): {
  isValid: boolean;
  errors: Array<{ field: string; message: string }>;
} {
  try {
    jobPostingSchema.parse(data);
    return { isValid: true, errors: [] };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        isValid: false,
        errors: error.errors.map(e => ({
          field: e.path.join('.'),
          message: e.message
        }))
      };
    }
    return { isValid: false, errors: [{ field: 'unknown', message: 'Validation failed' }] };
  }
}

/**
 * Sanitize input string
 */
export function sanitizeInput(input: string | null | undefined): string {
  if (!input) return '';

  // Remove HTML tags
  let sanitized = String(input).replace(/<[^>]*>/g, '');

  // Escape special characters
  sanitized = sanitized
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');

  // Remove SQL injection patterns
  sanitized = sanitized.replace(/(\b(DROP|DELETE|INSERT|UPDATE|SELECT)\b)/gi, '');

  // Trim whitespace
  return sanitized.trim();
}

/**
 * 이메일 검증
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * 전화번호 검증
 */
export function validatePhoneNumber(phone: string): boolean {
  const phoneRegex = /^01[0-9]-?[0-9]{4}-?[0-9]{4}$/;
  return phoneRegex.test(phone);
}

/**
 * URL 검증
 */
export function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * 채용 공고 데이터 검증
 */
export function validateJobData(data: any): any {
  try {
    return jobPostingSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.issues.map((e: any) => e.message).join(', ');
      throw new ValidationError(messages);
    }
    throw error;
  }
}

/**
 * 검색 파라미터 검증
 */
export function validateSearchParams(params: any): any {
  try {
    return searchParamsSchema.parse(params);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.issues.map((e: any) => e.message).join(', ');
      throw new ValidationError(messages);
    }
    throw error;
  }
}

/**
 * 회사 데이터 검증
 */
export function validateCompanyData(data: any): any {
  try {
    return companySchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.issues.map((e: any) => e.message).join(', ');
      throw new ValidationError(messages);
    }
    throw error;
  }
}

/**
 * 지원서 데이터 검증
 */
export function validateApplicationData(data: any): any {
  try {
    return applicationSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.issues.map((e: any) => e.message).join(', ');
      throw new ValidationError(messages);
    }
    throw error;
  }
}

/**
 * 날짜 유효성 검증
 */
export function validateDate(date: string | Date): boolean {
  const parsedDate = new Date(date);
  return !isNaN(parsedDate.getTime());
}

/**
 * 날짜 범위 검증
 */
export function validateDateRange(startDate: Date, endDate: Date): boolean {
  return startDate < endDate;
}

/**
 * 숫자 범위 검증
 */
export function validateNumberRange(min: number, max: number): boolean {
  return min <= max;
}

/**
 * 배열 길이 검증
 */
export function validateArrayLength(array: any[], minLength: number, maxLength: number): boolean {
  return array.length >= minLength && array.length <= maxLength;
}

/**
 * 문자열 길이 검증
 */
export function validateStringLength(str: string, minLength: number, maxLength: number): boolean {
  return str.length >= minLength && str.length <= maxLength;
}

/**
 * UUID 검증
 */
export function validateUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

/**
 * 좌표 검증
 */
export function validateCoordinates(lat: number, lng: number): boolean {
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

/**
 * 급여 범위 검증
 */
export function validateSalaryRange(min?: number, max?: number): boolean {
  if (min === undefined && max === undefined) return true;
  if (min !== undefined && min < 0) return false;
  if (max !== undefined && max < 0) return false;
  if (min !== undefined && max !== undefined && min > max) return false;
  return true;
}