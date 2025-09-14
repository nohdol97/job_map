import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import ErrorBoundary from '../ErrorBoundary'
import { ErrorDetail } from '@/lib/api/errorHandler'

// Mock the errorHandler module
jest.mock('@/lib/api/errorHandler', () => ({
  parseError: jest.fn((error: Error) => ({
    message: error.message,
    code: 'UNKNOWN_ERROR',
    statusCode: 500,
    timestamp: new Date().toISOString(),
    retry: true,
  })),
  formatErrorForDisplay: jest.fn((error: ErrorDetail) => error.message),
  applyRecoveryStrategy: jest.fn(),
  ErrorDetail: {} as any,
}))

// Component that throws an error for testing
const ThrowError: React.FC<{ shouldThrow: boolean }> = ({ shouldThrow }) => {
  if (shouldThrow) {
    throw new Error('Test error')
  }
  return <div>No error</div>
}

describe('ErrorBoundary', () => {
  // Suppress console.error for these tests
  const originalConsoleError = console.error
  beforeAll(() => {
    console.error = jest.fn()
  })

  afterAll(() => {
    console.error = originalConsoleError
  })

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <div>Test content</div>
      </ErrorBoundary>
    )

    expect(screen.getByText('Test content')).toBeInTheDocument()
  })

  it('renders default error fallback when error occurs', () => {
    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    )

    expect(screen.getByText('Test error')).toBeInTheDocument()
    expect(screen.getByText('다시 시도')).toBeInTheDocument()
  })

  it('renders custom fallback when provided', () => {
    const customFallback = (error: ErrorDetail, reset: () => void) => (
      <div>
        <p>Custom error: {error.message}</p>
        <button onClick={reset}>Custom reset</button>
      </div>
    )

    render(
      <ErrorBoundary fallback={customFallback}>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    )

    expect(screen.getByText('Custom error: Test error')).toBeInTheDocument()
    expect(screen.getByText('Custom reset')).toBeInTheDocument()
  })

  it('calls onError callback when error occurs', () => {
    const onError = jest.fn()

    render(
      <ErrorBoundary onError={onError}>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    )

    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Test error',
        code: 'UNKNOWN_ERROR',
      }),
      expect.any(Object)
    )
  })

  it('resets error boundary when reset button is clicked', () => {
    const { rerender } = render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    )

    expect(screen.getByText('Test error')).toBeInTheDocument()

    const resetButton = screen.getByText('다시 시도')
    fireEvent.click(resetButton)

    rerender(
      <ErrorBoundary>
        <ThrowError shouldThrow={false} />
      </ErrorBoundary>
    )

    expect(screen.getByText('No error')).toBeInTheDocument()
    expect(screen.queryByText('Test error')).not.toBeInTheDocument()
  })

  it('shows retry button only for retryable errors', () => {
    const { parseError } = require('@/lib/api/errorHandler')

    parseError.mockReturnValueOnce({
      message: 'Non-retryable error',
      code: 'UNKNOWN_ERROR',
      statusCode: 500,
      timestamp: new Date().toISOString(),
      retry: false,
    })

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    )

    expect(screen.getByText('Non-retryable error')).toBeInTheDocument()
    expect(screen.queryByText('다시 시도')).not.toBeInTheDocument()
  })

  it('applies recovery strategy when error occurs', () => {
    const { applyRecoveryStrategy } = require('@/lib/api/errorHandler')

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    )

    expect(applyRecoveryStrategy).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Test error',
        code: 'UNKNOWN_ERROR',
      })
    )
  })

  it('logs error in development mode', () => {
    const originalEnv = process.env.NODE_ENV
    process.env.NODE_ENV = 'development'

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    )

    expect(console.error).toHaveBeenCalledWith(
      'Error caught by boundary:',
      expect.any(Error),
      expect.any(Object)
    )

    process.env.NODE_ENV = originalEnv
  })

  it('logs error differently in production mode', () => {
    const originalEnv = process.env.NODE_ENV
    process.env.NODE_ENV = 'production'

    render(
      <ErrorBoundary>
        <ThrowError shouldThrow={true} />
      </ErrorBoundary>
    )

    expect(console.error).toHaveBeenCalledWith(
      'Production error:',
      expect.objectContaining({
        error: expect.objectContaining({
          message: 'Test error',
        }),
        componentStack: expect.any(String),
      })
    )

    process.env.NODE_ENV = originalEnv
  })

  it('handles errors during rendering', () => {
    const BrokenComponent = () => {
      throw new Error('Render error')
    }

    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>
    )

    expect(screen.getByText('Render error')).toBeInTheDocument()
  })

  it('handles errors in lifecycle methods', () => {
    class BrokenLifecycle extends React.Component {
      componentDidMount() {
        throw new Error('Lifecycle error')
      }
      render() {
        return <div>Component</div>
      }
    }

    render(
      <ErrorBoundary>
        <BrokenLifecycle />
      </ErrorBoundary>
    )

    expect(screen.getByText('Lifecycle error')).toBeInTheDocument()
  })
})