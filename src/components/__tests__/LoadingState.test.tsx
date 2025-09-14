import React from 'react'
import { render, screen } from '@testing-library/react'
import LoadingState from '../LoadingState'

describe('LoadingState', () => {
  it('renders with default props', () => {
    render(<LoadingState />)

    const message = screen.getByText('Loading...')
    expect(message).toBeInTheDocument()
    expect(message).toHaveClass('text-base')
  })

  it('renders with custom message', () => {
    render(<LoadingState message="Please wait..." />)

    expect(screen.getByText('Please wait...')).toBeInTheDocument()
  })

  it('renders without message when message is empty', () => {
    render(<LoadingState message="" />)

    expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
  })

  it('renders with small size', () => {
    render(<LoadingState size="small" />)

    const loader = document.querySelector('.animate-spin')
    expect(loader).toHaveClass('w-4', 'h-4')

    const message = screen.getByText('Loading...')
    expect(message).toHaveClass('text-sm')
  })

  it('renders with medium size', () => {
    render(<LoadingState size="medium" />)

    const loader = document.querySelector('.animate-spin')
    expect(loader).toHaveClass('w-8', 'h-8')

    const message = screen.getByText('Loading...')
    expect(message).toHaveClass('text-base')
  })

  it('renders with large size', () => {
    render(<LoadingState size="large" />)

    const loader = document.querySelector('.animate-spin')
    expect(loader).toHaveClass('w-12', 'h-12')

    const message = screen.getByText('Loading...')
    expect(message).toHaveClass('text-lg')
  })

  it('renders as fullscreen', () => {
    render(<LoadingState fullScreen />)

    const fullScreenContainer = document.querySelector('.fixed.inset-0')
    expect(fullScreenContainer).toBeInTheDocument()
    expect(fullScreenContainer).toHaveClass('z-50', 'bg-white', 'bg-opacity-90')
  })

  it('renders as overlay', () => {
    render(<LoadingState overlay />)

    const overlayContainer = document.querySelector('.absolute.inset-0')
    expect(overlayContainer).toBeInTheDocument()
    expect(overlayContainer).toHaveClass('z-10', 'bg-white', 'bg-opacity-75')
  })

  it('renders regular content when neither fullScreen nor overlay', () => {
    const { container } = render(<LoadingState />)

    expect(container.querySelector('.fixed')).not.toBeInTheDocument()
    expect(container.querySelector('.absolute')).not.toBeInTheDocument()
    expect(container.querySelector('.flex.flex-col')).toBeInTheDocument()
  })

  it('prioritizes fullScreen over overlay when both are true', () => {
    render(<LoadingState fullScreen overlay />)

    const fullScreenContainer = document.querySelector('.fixed.inset-0')
    expect(fullScreenContainer).toBeInTheDocument()

    const overlayContainer = document.querySelector('.absolute.inset-0')
    expect(overlayContainer).not.toBeInTheDocument()
  })

  it('applies correct animation class to loader', () => {
    render(<LoadingState />)

    const loader = document.querySelector('.animate-spin')
    expect(loader).toBeInTheDocument()
    expect(loader).toHaveClass('text-blue-600')
  })
})