import React from 'react';
import { AlertCircle, RefreshCw, Home, WifiOff } from 'lucide-react';
import { ErrorDetail, ErrorType } from '@/lib/api/errorHandler';

interface ApiErrorFallbackProps {
  error: ErrorDetail;
  onRetry?: () => void;
  onGoHome?: () => void;
}

const ApiErrorFallback: React.FC<ApiErrorFallbackProps> = ({
  error,
  onRetry,
  onGoHome,
}) => {
  const getErrorIcon = () => {
    switch (error.type) {
      case ErrorType.NETWORK:
        return <WifiOff className="w-8 h-8 text-gray-400" />;
      case ErrorType.AUTHENTICATION:
      case ErrorType.AUTHORIZATION:
        return (
          <svg
            className="w-8 h-8 text-yellow-500"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        );
      default:
        return <AlertCircle className="w-8 h-8 text-red-500" />;
    }
  };

  const getErrorTitle = () => {
    switch (error.type) {
      case ErrorType.NETWORK:
        return 'Connection Problem';
      case ErrorType.AUTHENTICATION:
        return 'Authentication Required';
      case ErrorType.AUTHORIZATION:
        return 'Access Denied';
      case ErrorType.NOT_FOUND:
        return 'Not Found';
      case ErrorType.RATE_LIMIT:
        return 'Too Many Requests';
      case ErrorType.SERVER:
        return 'Server Error';
      default:
        return 'Something Went Wrong';
    }
  };

  const getErrorDescription = () => {
    if (error.type === ErrorType.RATE_LIMIT && error.retryAfter) {
      const seconds = Math.ceil(error.retryAfter / 1000);
      return `Please wait ${seconds} seconds before trying again.`;
    }
    return error.message;
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white rounded-lg shadow-sm">
      <div className="mb-4">{getErrorIcon()}</div>

      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        {getErrorTitle()}
      </h3>

      <p className="text-sm text-gray-600 text-center mb-6 max-w-md">
        {getErrorDescription()}
      </p>

      <div className="flex gap-3">
        {error.retry && onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
        )}

        {onGoHome && (
          <button
            onClick={onGoHome}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
          >
            <Home className="w-4 h-4" />
            Go Home
          </button>
        )}
      </div>

      {process.env.NODE_ENV === 'development' && (
        <div className="mt-6 text-xs text-gray-500">
          <details className="cursor-pointer">
            <summary className="hover:text-gray-700">Debug Info</summary>
            <div className="mt-2 p-3 bg-gray-50 rounded">
              <p>Type: {error.type}</p>
              {error.code && <p>Code: {error.code}</p>}
              {error.status && <p>Status: {error.status}</p>}
              <p>Timestamp: {new Date(error.timestamp).toLocaleString()}</p>
            </div>
          </details>
        </div>
      )}
    </div>
  );
};

export default ApiErrorFallback;