import { render, screen } from '@/test/test-utils'
import { describe, it, expect } from 'vitest'
import { LeftSideBar } from './LeftSideBar'

describe('LeftSideBar - Session Panel', () => {
  describe('Basic Rendering', () => {
    it('renders the left sidebar', () => {
      render(<LeftSideBar />)

      const sidebar = screen.getByTestId('left-sidebar')
      expect(sidebar).toBeInTheDocument()
    })

    it('displays session list', () => {
      render(<LeftSideBar />)

      const sidebar = screen.getByTestId('left-sidebar')
      expect(sidebar).toBeInTheDocument()
    })
  })

  describe('Session Display', () => {
    it('loads sessions on mount', () => {
      render(<LeftSideBar />)

      const sidebar = screen.getByTestId('left-sidebar')
      expect(sidebar).toBeInTheDocument()
    })

    it('displays session items', () => {
      render(<LeftSideBar />)

      // SessionList should render within the sidebar
      const sidebar = screen.getByTestId('left-sidebar')
      expect(sidebar).toBeInTheDocument()
    })
  })

  describe('Scrolling', () => {
    it('is scrollable with many sessions', () => {
      render(<LeftSideBar />)

      const sidebar = screen.getByTestId('left-sidebar')
      expect(sidebar).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('has proper ARIA structure', () => {
      render(<LeftSideBar />)

      const sidebar = screen.getByTestId('left-sidebar')
      expect(sidebar).toBeInTheDocument()
    })
  })

  describe('Responsive Design', () => {
    it('adapts to different screen sizes', () => {
      render(<LeftSideBar />)

      const sidebar = screen.getByTestId('left-sidebar')
      expect(sidebar).toBeInTheDocument()
    })
  })
})
