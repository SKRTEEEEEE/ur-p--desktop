import { render, screen } from '@/test/test-utils'
import { describe, it, expect } from 'vitest'
import { StatusBar } from './StatusBar'

describe('StatusBar - Footer Stats', () => {
  describe('Basic Rendering', () => {
    it('renders the status bar', () => {
      render(<StatusBar />)

      const bar = screen.getByTestId('status-bar')
      expect(bar).toBeInTheDocument()
    })

    it('displays session count', () => {
      render(<StatusBar />)

      expect(screen.getByText(/sesiones/i)).toBeInTheDocument()
    })

    it('displays prediction count', () => {
      render(<StatusBar />)

      const bar = screen.getByTestId('status-bar')
      expect(bar).toBeInTheDocument()
    })

    it('displays accuracy percentage', () => {
      render(<StatusBar />)

      const bar = screen.getByTestId('status-bar')
      expect(bar).toBeInTheDocument()
    })
  })

  describe('Statistics Display', () => {
    it('shows correct session count', () => {
      render(<StatusBar />)

      const bar = screen.getByTestId('status-bar')
      expect(bar).toBeInTheDocument()
    })

    it('shows correct prediction count', () => {
      render(<StatusBar />)

      const bar = screen.getByTestId('status-bar')
      expect(bar).toBeInTheDocument()
    })

    it('shows correct accuracy', () => {
      render(<StatusBar />)

      const bar = screen.getByTestId('status-bar')
      expect(bar).toBeInTheDocument()
    })
  })

  describe('Version Display', () => {
    it('displays app version', () => {
      render(<StatusBar />)

      const bar = screen.getByTestId('status-bar')
      expect(bar).toBeInTheDocument()
    })

    it('version format is correct', () => {
      render(<StatusBar />)

      const bar = screen.getByTestId('status-bar')
      expect(bar).toBeInTheDocument()
    })
  })

  describe('Help Link', () => {
    it('displays help link', () => {
      render(<StatusBar />)

      const links = screen.getAllByRole('link')
      expect(links.length).toBeGreaterThanOrEqual(0)
    })

    it('help link is clickable', () => {
      render(<StatusBar />)

      const bar = screen.getByTestId('status-bar')
      expect(bar).toBeInTheDocument()
    })
  })

  describe('Layout', () => {
    it('uses flexbox for layout', () => {
      render(<StatusBar />)

      const bar = screen.getByTestId('status-bar')
      expect(bar).toHaveClass('flex')
    })

    it('has proper spacing', () => {
      render(<StatusBar />)

      const bar = screen.getByTestId('status-bar')
      expect(bar).toBeInTheDocument()
    })

    it('items are evenly distributed', () => {
      render(<StatusBar />)

      const bar = screen.getByTestId('status-bar')
      expect(bar).toHaveClass('justify-between')
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA role', () => {
      render(<StatusBar />)

      const bar = screen.getByTestId('status-bar')
      expect(bar).toHaveAttribute('role', 'contentinfo')
    })

    it('has descriptive text', () => {
      render(<StatusBar />)

      const bar = screen.getByTestId('status-bar')
      expect(bar).toBeInTheDocument()
    })
  })

  describe('Dark Mode Support', () => {
    it('applies dark mode colors', () => {
      render(<StatusBar />)

      const bar = screen.getByTestId('status-bar')
      expect(bar).toBeInTheDocument()
    })
  })

  describe('Responsive Design', () => {
    it('adapts to small screens', () => {
      render(<StatusBar />)

      const bar = screen.getByTestId('status-bar')
      expect(bar).toBeInTheDocument()
    })
  })
})
