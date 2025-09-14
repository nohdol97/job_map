/**
 * 커스텀 에러 클래스
 */

/**
 * 기본 애플리케이션 에러
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly isOperational: boolean;

  constructor(
    message: string,
    code: string = 'APP_ERROR',
    statusCode: number = 500,
    isOperational: boolean = true
  ) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 검증 에러
 */
export class ValidationError extends AppError {
  public readonly fields?: Record<string, string>;

  constructor(message: string, fields?: Record<string, string>) {
    super(message, 'VALIDATION_ERROR', 400);
    this.fields = fields;
  }
}

/**
 * 비즈니스 로직 에러
 */
export class BusinessError extends AppError {
  constructor(message: string, code: string = 'BUSINESS_ERROR') {
    super(message, code, 400);
  }
}

/**
 * 인증 에러
 */
export class AuthenticationError extends AppError {
  constructor(message: string = '인증이 필요합니다.') {
    super(message, 'AUTHENTICATION_ERROR', 401);
  }
}

/**
 * 권한 에러
 */
export class AuthorizationError extends AppError {
  constructor(message: string = '권한이 없습니다.') {
    super(message, 'AUTHORIZATION_ERROR', 403);
  }
}

/**
 * 리소스 찾을 수 없음 에러
 */
export class NotFoundError extends AppError {
  constructor(resource: string = '리소스') {
    super(`${resource}를 찾을 수 없습니다.`, 'NOT_FOUND', 404);
  }
}

/**
 * 충돌 에러
 */
export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 'CONFLICT', 409);
  }
}

/**
 * 요청 제한 에러
 */
export class RateLimitError extends AppError {
  public readonly retryAfter?: number;

  constructor(message: string = '요청 한도를 초과했습니다.', retryAfter?: number) {
    super(message, 'RATE_LIMIT_ERROR', 429);
    this.retryAfter = retryAfter;
  }
}

/**
 * 데이터베이스 에러
 */
export class DatabaseError extends AppError {
  constructor(message: string = '데이터베이스 오류가 발생했습니다.') {
    super(message, 'DATABASE_ERROR', 500);
  }
}

/**
 * 외부 서비스 에러
 */
export class ExternalServiceError extends AppError {
  public readonly service: string;

  constructor(service: string, message: string) {
    super(message, 'EXTERNAL_SERVICE_ERROR', 502);
    this.service = service;
  }
}

/**
 * 에러 처리 유틸리티
 */
export class ErrorHandler {
  /**
   * 에러가 운영상 에러인지 확인
   */
  static isOperationalError(error: Error): boolean {
    if (error instanceof AppError) {
      return error.isOperational;
    }
    return false;
  }

  /**
   * 에러를 클라이언트에 전송 가능한 형태로 변환
   */
  static formatErrorResponse(error: Error): {
    success: boolean;
    error: {
      message: string;
      code: string;
      statusCode: number;
      fields?: Record<string, string>;
      retryAfter?: number;
    };
  } {
    if (error instanceof AppError) {
      return {
        success: false,
        error: {
          message: error.message,
          code: error.code,
          statusCode: error.statusCode,
          ...(error instanceof ValidationError && error.fields && { fields: error.fields }),
          ...(error instanceof RateLimitError && error.retryAfter && { retryAfter: error.retryAfter })
        }
      };
    }

    // 알 수 없는 에러는 일반적인 메시지로 변환
    return {
      success: false,
      error: {
        message: '서버 오류가 발생했습니다.',
        code: 'INTERNAL_SERVER_ERROR',
        statusCode: 500
      }
    };
  }

  /**
   * 에러 로깅
   */
  static logError(error: Error, context?: Record<string, any>): void {
    console.error('Error occurred:', {
      name: error.name,
      message: error.message,
      stack: error.stack,
      ...(error instanceof AppError && {
        code: error.code,
        statusCode: error.statusCode,
        isOperational: error.isOperational
      }),
      ...(context && { context })
    });
  }

  /**
   * Prisma 에러를 앱 에러로 변환
   */
  static handlePrismaError(error: any): AppError {
    switch (error.code) {
      case 'P2002':
        return new ConflictError('이미 존재하는 데이터입니다.');
      case 'P2025':
        return new NotFoundError('데이터');
      case 'P2003':
        return new ValidationError('외래 키 제약 조건 위반');
      case 'P2014':
        return new ValidationError('관계 제약 조건 위반');
      default:
        return new DatabaseError();
    }
  }

  /**
   * 비동기 함수 래퍼
   */
  static asyncWrapper = (fn: Function) => {
    return (req: any, res: any, next: any) => {
      Promise.resolve(fn(req, res, next)).catch(next);
    };
  };

  /**
   * 에러 재시도 로직
   */
  static async retryOnError<T>(
    fn: () => Promise<T>,
    maxAttempts: number = 3,
    delay: number = 1000
  ): Promise<T> {
    let lastError: Error;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error as Error;

        if (attempt === maxAttempts) {
          throw lastError;
        }

        // 재시도 불가능한 에러는 즉시 throw
        if (
          error instanceof ValidationError ||
          error instanceof AuthenticationError ||
          error instanceof AuthorizationError ||
          error instanceof NotFoundError
        ) {
          throw error;
        }

        // 지수 백오프
        const waitTime = delay * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }

    throw lastError!;
  }
}

/**
 * 에러 타입 가드
 */
export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

export function isValidationError(error: unknown): error is ValidationError {
  return error instanceof ValidationError;
}

export function isBusinessError(error: unknown): error is BusinessError {
  return error instanceof BusinessError;
}

export function isAuthenticationError(error: unknown): error is AuthenticationError {
  return error instanceof AuthenticationError;
}

export function isAuthorizationError(error: unknown): error is AuthorizationError {
  return error instanceof AuthorizationError;
}

export function isNotFoundError(error: unknown): error is NotFoundError {
  return error instanceof NotFoundError;
}

export function isDatabaseError(error: unknown): error is DatabaseError {
  return error instanceof DatabaseError;
}