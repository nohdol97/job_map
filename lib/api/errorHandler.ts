export interface ErrorDetail {
  message: string;
  code: string;
  statusCode: number;
  timestamp: string;
  retry?: boolean;
  details?: any;
}

export function parseError(error: any): ErrorDetail {
  const timestamp = new Date().toISOString();

  if (error instanceof Error) {
    return {
      message: error.message,
      code: (error as any).code || 'UNKNOWN_ERROR',
      statusCode: (error as any).statusCode || 500,
      timestamp,
      retry: (error as any).retry || false,
      details: (error as any).details,
    };
  }

  return {
    message: String(error),
    code: 'UNKNOWN_ERROR',
    statusCode: 500,
    timestamp,
    retry: false,
  };
}

export function formatErrorForDisplay(error: ErrorDetail): string {
  // Map error codes to user-friendly messages
  const errorMessages: Record<string, string> = {
    NETWORK_ERROR: '네트워크 연결에 문제가 있습니다. 잠시 후 다시 시도해주세요.',
    UNAUTHORIZED: '로그인이 필요합니다.',
    FORBIDDEN: '접근 권한이 없습니다.',
    NOT_FOUND: '요청한 리소스를 찾을 수 없습니다.',
    VALIDATION_ERROR: '입력한 정보를 확인해주세요.',
    SERVER_ERROR: '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
    UNKNOWN_ERROR: '알 수 없는 오류가 발생했습니다.',
  };

  return errorMessages[error.code] || error.message || errorMessages.UNKNOWN_ERROR;
}

export function applyRecoveryStrategy(error: ErrorDetail): void {
  // Apply recovery strategies based on error type
  switch (error.code) {
    case 'UNAUTHORIZED':
      // Redirect to login page
      if (typeof window !== 'undefined' && window.location) {
        window.location.href = '/login';
      }
      break;

    case 'NETWORK_ERROR':
      // Retry logic can be implemented here
      console.log('Network error detected, retry logic can be implemented');
      break;

    case 'VALIDATION_ERROR':
      // Focus on first error field
      console.log('Validation error, focus on error field');
      break;

    default:
      // Log error for monitoring
      console.error('Error occurred:', error);
  }
}

export class ApiError extends Error {
  code: string;
  statusCode: number;
  retry: boolean;
  details?: any;

  constructor(
    message: string,
    code: string = 'UNKNOWN_ERROR',
    statusCode: number = 500,
    retry: boolean = false,
    details?: any
  ) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.statusCode = statusCode;
    this.retry = retry;
    this.details = details;
  }
}