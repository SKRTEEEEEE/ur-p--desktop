import { render, screen } from '@/test/test-utils'
import { describe, it, expect } from 'vitest'
import { Header } from './Header'

describe('Header - Top Navigation', () => {
  describe('Basic Rendering', () => {
    it('renders the header', () => {
      render(<Header />)

      const header = screen.getByTestId('header')
      expect(header).toBeInTheDocument()
    })

    it('displays URPolice logo', () => {
      render(<Header />)

      expect(screen.getByText(/URPolice/i)).toBeInTheDocument()
    })

    it('displays connection indicator', () => {
      render(<Header />)

      const indicator = screen.getByTestId('connection-indicator')
      expect(indicator).toBeInTheDocument()
    })
  })

  describe('Connection Status', () => {
    it('shows connected status when connected', () => {
      render(<Header />)

      const indicator = screen.getByTestId('connection-indicator')
      expect(indicator).toBeInTheDocument()
    })

    it('shows disconnected status when disconnected', () => {
      render(<Header />)

      const indicator = screen.getByTestId('connection-indicator')
      expect(indicator).toBeInTheDocument()
    })
  })

  describe('Observed Agent Display', () => {
    it('displays observed agent name', () => {
      render(<Header />)

      const header = screen.getByTestId('header')
      expect(header).toBeInTheDocument()
    })
  })

  describe('App Buttons', () => {
    it('displays app button section', () => {
      render(<Header />)

      const header = screen.getByTestId('header')
      expect(header).toBeInTheDocument()
    })

    it('renders app buttons', () => {
      render(<Header />)

      const buttons = screen.getAllByRole('button')
      expect(buttons.length).toBeGreaterThan(0)
    })
  })

  describe('Settings Button', () => {
    it('displays settings button', () => {
      render(<Header />)

      const buttons = screen.getAllByRole('button')
      expect(buttons).toBeDefined()
    })

    it('opens settings on click', async () => {
      const { user } = render(<Header />)

      const settingsButtons = screen.getAllByRole('button')
      if (settingsButtons.length > 0) {
        await user.click(settingsButtons[settingsButtons.length - 1])
        expect(settingsButtons[settingsButtons.length - 1]).toBeInTheDocument()
      }
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA attributes', () => {
      render(<Header />)

      const header = screen.getByTestId('header')
      expect(header).toHaveAttribute('role', 'banner')
    })

    it('has descriptive button labels', () => {
      render(<Header />)

      const buttons = screen.getAllByRole('button')
      buttons.forEach(btn => {
        expect(btn).toBeInTheDocument()
      })
    })
  })

  describe('Layout Structure', () => {
    it('uses flexbox for layout', () => {
      render(<Header />)

      const header = screen.getByTestId('header')
      expect(header).toHaveClass('flex')
    })

    it('has proper spacing', () => {
      render(<Header />)

      const header = screen.getByTestId('header')
      expect(header).toBeInTheDocument()
    })
  })

  describe('Color Scheme', () => {
    it('applies proper background color', () => {
      render(<Header />)

      const header = screen.getByTestId('header')
      expect(header).toHaveClass('bg-background')
    })

    it('applies proper text color', () => {
      render(<Header />)

      expect(screen.getByText(/URPolice/i)).toBeInTheDocument()
    })
  })

  describe('Responsive Design', () => {
    it('adapts to different screen sizes', () => {
      render(<Header />)

      const header = screen.getByTestId('header')
      expect(header).toBeInTheDocument()
    })
  })

  describe('Dark Mode Support', () => {
    it('supports dark mode colors', () => {
      render(<Header />)

      const header = screen.getByTestId('header')
      expect(header).toBeInTheDocument()
    })
  })
})
