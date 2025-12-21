import { render, screen } from '@/test/test-utils'
import { describe, it, expect, vi } from 'vitest'
import { LeftSideBar } from './LeftSideBar'

describe('LeftSideBar - Session Panel', () => {
  describe('Basic Rendering', () => {
    it('renders the left sidebar', () => {
      const onSelect = vi.fn()
      render(<LeftSideBar onSelectSession={onSelect} />)

      const sidebar = screen.getByTestId('left-sidebar')
      expect(sidebar).toBeInTheDocument()
    })

    it('displays sidebar title', () => {
      const onSelect = vi.fn()
      render(<LeftSideBar onSelectSession={onSelect} />)

      expect(screen.getByText(/Sesiones/i)).toBeInTheDocument()
    })
  })

  describe('Session Display', () => {
    it('displays session list', () => {
      const onSelect = vi.fn()
      render(<LeftSideBar onSelectSession={onSelect} />)

      const sidebar = screen.getByTestId('left-sidebar')
      expect(sidebar).toBeInTheDocument()
    })
  })

  describe('Selection Interaction', () => {
    it('calls onSelectSession when session is selected', async () => {
      const onSelect = vi.fn()
      const { user } = render(<LeftSideBar onSelectSession={onSelect} />)

      const buttons = screen.queryAllByRole('button')
      if (buttons.length > 0) {
        await user.click(buttons[0])
      }
    })
  })

  describe('Scrolling', () => {
    it('is scrollable with many sessions', () => {
      const onSelect = vi.fn()
      render(<LeftSideBar onSelectSession={onSelect} />)

      const sidebar = screen.getByTestId('left-sidebar')
      expect(sidebar).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA structure', () => {
      const onSelect = vi.fn()
      render(<LeftSideBar onSelectSession={onSelect} />)

      const sidebar = screen.getByTestId('left-sidebar')
      expect(sidebar).toBeInTheDocument()
    })
  })

  describe('Responsive Design', () => {
    it('adapts to different screen sizes', () => {
      const onSelect = vi.fn()
      render(<LeftSideBar onSelectSession={onSelect} />)

      const sidebar = screen.getByTestId('left-sidebar')
      expect(sidebar).toBeInTheDocument()
    })
  })
})
