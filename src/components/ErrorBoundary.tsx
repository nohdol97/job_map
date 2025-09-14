'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { parseError, formatErrorForDisplay, ErrorDetail, applyRecoveryStrategy } from '@/lib/api/errorHandler';

interface Props {
  children: ReactNode;
  fallback?: (error: ErrorDetail, reset: () => void) => ReactNode;
  onError?: (error: ErrorDetail, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: ErrorDetail | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    const errorDetail = parseError(error);
    return {
      hasError: true,
      error: errorDetail,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const errorDetail = parseError(error);

    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error caught by boundary:', error, errorInfo);
    }

    // Call onError prop if provided
    if (this.props.onError) {
      this.props.onError(errorDetail, errorInfo);
    }

    // Apply recovery strategy
    applyRecoveryStrategy(errorDetail);

    // Log to error reporting service in production
    if (process.env.NODE_ENV === 'production') {
      // TODO: Send to error tracking service (e.g., Sentry)
      console.error('Production error:', {
        error: errorDetail,
        componentStack: errorInfo.componentStack,
      });
    }
  }

  resetErrorBoundary = () => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.resetErrorBoundary);
      }

      // Default fallback UI
      return <DefaultErrorFallback error={this.state.error} reset={this.resetErrorBoundary} />;
    }

    return this.props.children;
  }
}

// Default error fallback component
const DefaultErrorFallback: React.FC<{ error: ErrorDetail; reset: () => void }> = ({ error, reset }) => {
  const displayMessage = formatErrorForDisplay(error);
  const isRetryable = error.retry || false;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full">
          <svg
            className="w-6 h-6 text-red-600"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>

        <h2 className="mt-4 text-xl font-semibold text-center text-gray-900">
          Oops! Something went wrong
        </h2>

        <p className="mt-2 text-sm text-center text-gray-600">{displayMessage}</p>

        {error.code && (
          <p className="mt-2 text-xs text-center text-gray-500">
            Error Code: {error.code}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-3">
          {isRetryable && (
            <button
              onClick={reset}
              className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              Try Again
            </button>
          )}

          <button
            onClick={() => window.location.href = '/'}
            className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
          >
            Go to Home
          </button>
        </div>

        {process.env.NODE_ENV === 'development' && error.details && (
          <details className="mt-6 text-xs text-gray-500">
            <summary className="cursor-pointer hover:text-gray-700">Debug Info</summary>
            <pre className="mt-2 p-2 bg-gray-100 rounded overflow-auto">
              {JSON.stringify(error.details, null, 2)}
            </pre>
          </details>
        )}
      </div>
    </div>
  );
};

export default ErrorBoundary;