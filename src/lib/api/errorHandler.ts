import { AxiosError } from 'axios';

// Error types
export enum ErrorType {
  NETWORK = 'NETWORK',
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  VALIDATION = 'VALIDATION',
  NOT_FOUND = 'NOT_FOUND',
  SERVER = 'SERVER',
  RATE_LIMIT = 'RATE_LIMIT',
  TIMEOUT = 'TIMEOUT',
  UNKNOWN = 'UNKNOWN',
}

export interface ErrorDetail {
  type: ErrorType;
  message: string;
  code?: string;
  status?: number;
  details?: any;
  timestamp: string;
  retry?: boolean;
  retryAfter?: number;
}

// Error messages map
const ERROR_MESSAGES: Record<number, string> = {
  400: 'Invalid request. Please check your input.',
  401: 'Authentication required. Please login.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource was not found.',
  408: 'Request timeout. Please try again.',
  409: 'Conflict detected. The resource may have been modified.',
  422: 'Validation error. Please check your input.',
  429: 'Too many requests. Please slow down.',
  500: 'Server error. Please try again later.',
  502: 'Bad gateway. The server is temporarily unavailable.',
  503: 'Service unavailable. Please try again later.',
  504: 'Gateway timeout. The server took too long to respond.',
};

// Get error type from status code
const getErrorType = (status?: number): ErrorType => {
  if (!status) return ErrorType.UNKNOWN;

  if (status === 401) return ErrorType.AUTHENTICATION;
  if (status === 403) return ErrorType.AUTHORIZATION;
  if (status === 404) return ErrorType.NOT_FOUND;
  if (status === 408 || status === 504) return ErrorType.TIMEOUT;
  if (status === 422 || status === 400) return ErrorType.VALIDATION;
  if (status === 429) return ErrorType.RATE_LIMIT;
  if (status >= 500) return ErrorType.SERVER;

  return ErrorType.UNKNOWN;
};

// Check if error is retryable
const isRetryableError = (error: ErrorDetail): boolean => {
  const retryableTypes = [
    ErrorType.NETWORK,
    ErrorType.SERVER,
    ErrorType.TIMEOUT,
    ErrorType.RATE_LIMIT,
  ];

  return retryableTypes.includes(error.type);
};

// Parse error response
export const parseError = (error: unknown): ErrorDetail => {
  const timestamp = new Date().toISOString();

  // Handle Axios errors
  if (error instanceof AxiosError) {
    const status = error.response?.status;
    const type = getErrorType(status);
    const data = error.response?.data;

    // Check for rate limit headers
    let retryAfter: number | undefined;
    if (status === 429) {
      const retryHeader = error.response?.headers['retry-after'];
      if (retryHeader) {
        retryAfter = parseInt(retryHeader, 10) * 1000; // Convert to milliseconds
      }
    }

    return {
      type,
      message: data?.message || ERROR_MESSAGES[status || 0] || error.message,
      code: data?.code || error.code,
      status,
      details: data?.details || data?.errors,
      timestamp,
      retry: isRetryableError({ type } as ErrorDetail),
      retryAfter,
    };
  }

  // Handle network errors
  if (error instanceof Error) {
    if (error.message.includes('Network Error')) {
      return {
        type: ErrorType.NETWORK,
        message: 'Network error. Please check your connection.',
        timestamp,
        retry: true,
      };
    }

    return {
      type: ErrorType.UNKNOWN,
      message: error.message,
      timestamp,
      retry: false,
    };
  }

  // Handle unknown errors
  return {
    type: ErrorType.UNKNOWN,
    message: 'An unexpected error occurred.',
    timestamp,
    retry: false,
  };
};

// Retry configuration
export interface RetryConfig {
  maxRetries: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  retryCondition?: (error: ErrorDetail) => boolean;
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  initialDelay: 1000,
  maxDelay: 30000,
  backoffMultiplier: 2,
  retryCondition: (error) => error.retry || false,
};

// Calculate retry delay with exponential backoff
export const calculateRetryDelay = (
  attemptNumber: number,
  config: RetryConfig = DEFAULT_RETRY_CONFIG
): number => {
  const delay = Math.min(
    config.initialDelay * Math.pow(config.backoffMultiplier, attemptNumber - 1),
    config.maxDelay
  );

  // Add jitter to prevent thundering herd
  const jitter = Math.random() * 0.1 * delay;
  return Math.floor(delay + jitter);
};

// Retry wrapper for async functions
export async function withRetry<T>(
  fn: () => Promise<T>,
  config: Partial<RetryConfig> = {}
): Promise<T> {
  const retryConfig = { ...DEFAULT_RETRY_CONFIG, ...config };
  let lastError: ErrorDetail | null = null;

  for (let attempt = 1; attempt <= retryConfig.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = parseError(error);

      // Check if we should retry
      const shouldRetry =
        attempt < retryConfig.maxRetries &&
        (retryConfig.retryCondition?.(lastError) ?? lastError.retry);

      if (!shouldRetry) {
        throw lastError;
      }

      // Wait before retrying
      const delay = lastError.retryAfter || calculateRetryDelay(attempt, retryConfig);
      await new Promise((resolve) => setTimeout(resolve, delay));

      console.log(`Retrying request (attempt ${attempt + 1}/${retryConfig.maxRetries})...`);
    }
  }

  // All retries exhausted
  throw lastError || new Error('All retry attempts failed');
}

// Error recovery strategies
export interface RecoveryStrategy {
  type: ErrorType;
  recover: (error: ErrorDetail) => void;
}

export const recoveryStrategies: RecoveryStrategy[] = [
  {
    type: ErrorType.AUTHENTICATION,
    recover: (error) => {
      // Clear auth tokens and redirect to login
      if (typeof window !== 'undefined') {
        localStorage.removeItem('authToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    },
  },
  {
    type: ErrorType.RATE_LIMIT,
    recover: (error) => {
      // Show rate limit warning
      if (error.retryAfter) {
        const seconds = Math.ceil(error.retryAfter / 1000);
        console.warn(`Rate limited. Please wait ${seconds} seconds before retrying.`);
      }
    },
  },
];

// Apply recovery strategy
export const applyRecoveryStrategy = (error: ErrorDetail): void => {
  const strategy = recoveryStrategies.find((s) => s.type === error.type);
  if (strategy) {
    strategy.recover(error);
  }
};

// Error boundary fallback component props
export interface ErrorFallbackProps {
  error: ErrorDetail;
  resetErrorBoundary: () => void;
}

// Format error for display
export const formatErrorForDisplay = (error: ErrorDetail): string => {
  if (error.type === ErrorType.VALIDATION && error.details) {
    // Format validation errors
    if (Array.isArray(error.details)) {
      return error.details.map((e: any) => e.message || e).join(', ');
    }
    if (typeof error.details === 'object') {
      return Object.values(error.details)
        .flat()
        .join(', ');
    }
  }

  return error.message;
};