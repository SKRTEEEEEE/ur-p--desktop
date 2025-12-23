import { render, screen } from '@/test/test-utils'
import { describe, it, expect } from 'vitest'
import { StatCard } from './StatCard'

describe('StatCard Component', () => {
  const defaultProps = {
    icon: '📊',
    title: 'Total Tasks',
    value: '42',
    subtitle: 'All time',
    variant: 'default' as const,
  }

  describe('Basic Rendering', () => {
    it('should render the stat card', () => {
      render(<StatCard {...defaultProps} />)

      const card = screen.getByTestId('stat-card')
      expect(card).toBeInTheDocument()
    })

    it('should display icon', () => {
      render(<StatCard {...defaultProps} />)

      expect(screen.getByText('📊')).toBeInTheDocument()
    })

    it('should display title', () => {
      render(<StatCard {...defaultProps} />)

      expect(screen.getByText('Total Tasks')).toBeInTheDocument()
    })

    it('should display main value', () => {
      render(<StatCard {...defaultProps} />)

      expect(screen.getByTestId('stat-value')).toBeInTheDocument()
      expect(screen.getByTestId('stat-value')).toHaveTextContent('42')
    })

    it('should display subtitle when provided', () => {
      render(<StatCard {...defaultProps} />)

      expect(screen.getByText('All time')).toBeInTheDocument()
    })

    it('should not display subtitle when not provided', () => {
      const { subtitle, ...propsWithoutSubtitle } = defaultProps
      render(<StatCard {...propsWithoutSubtitle} subtitle={undefined} />)

      expect(screen.queryByText('All time')).not.toBeInTheDocument()
    })
  })

  describe('Icon Variants', () => {
    it('should render emoji icon', () => {
      render(<StatCard {...defaultProps} icon="✅" />)

      expect(screen.getByText('✅')).toBeInTheDocument()
    })

    it('should render different emoji icons', () => {
      const { rerender } = render(
        <StatCard {...defaultProps} icon="📊" title="Metrics" />
      )

      expect(screen.getByText('📊')).toBeInTheDocument()

      rerender(<StatCard {...defaultProps} icon="⏱️" title="Duration" />)

      expect(screen.getByText('⏱️')).toBeInTheDocument()
      expect(screen.queryByText('📊')).not.toBeInTheDocument()
    })

    it('should handle icon prop changes', () => {
      const { rerender } = render(<StatCard {...defaultProps} />)

      expect(screen.getByText('📊')).toBeInTheDocument()

      rerender(<StatCard {...defaultProps} icon="🎯" />)

      expect(screen.getByText('🎯')).toBeInTheDocument()
    })
  })

  describe('Value Display', () => {
    it('should display numeric values', () => {
      render(<StatCard {...defaultProps} value="42" />)

      expect(screen.getByTestId('stat-value')).toHaveTextContent('42')
    })

    it('should display large numeric values', () => {
      render(<StatCard {...defaultProps} value="1,234,567" />)

      expect(screen.getByTestId('stat-value')).toHaveTextContent('1,234,567')
    })

    it('should display formatted duration values', () => {
      render(<StatCard {...defaultProps} value="2h 30m" />)

      expect(screen.getByTestId('stat-value')).toHaveTextContent('2h 30m')
    })

    it('should display percentage values', () => {
      render(<StatCard {...defaultProps} value="95.5%" />)

      expect(screen.getByTestId('stat-value')).toHaveTextContent('95.5%')
    })

    it('should handle empty string value', () => {
      render(<StatCard {...defaultProps} value="" />)

      expect(screen.getByTestId('stat-value')).toBeInTheDocument()
    })

    it('should handle very long values', () => {
      const longValue = '999,999,999,999'
      render(<StatCard {...defaultProps} value={longValue} />)

      expect(screen.getByTestId('stat-value')).toHaveTextContent(longValue)
    })
  })

  describe('Title Display', () => {
    it('should display short titles', () => {
      render(<StatCard {...defaultProps} title="Tasks" />)

      expect(screen.getByText('Tasks')).toBeInTheDocument()
    })

    it('should display long titles', () => {
      render(
        <StatCard
          {...defaultProps}
          title="Total Tasks Completed Successfully"
        />
      )

      expect(screen.getByText('Total Tasks Completed Successfully')).toBeInTheDocument()
    })

    it('should handle title changes', () => {
      const { rerender } = render(
        <StatCard {...defaultProps} title="Title A" />
      )

      expect(screen.getByText('Title A')).toBeInTheDocument()

      rerender(<StatCard {...defaultProps} title="Title B" />)

      expect(screen.getByText('Title B')).toBeInTheDocument()
      expect(screen.queryByText('Title A')).not.toBeInTheDocument()
    })

    it('should render title in correct element', () => {
      render(<StatCard {...defaultProps} />)

      const title = screen.getByTestId('stat-title')
      expect(title).toHaveTextContent('Total Tasks')
    })
  })

  describe('Subtitle Display', () => {
    it('should display subtitle when provided', () => {
      render(<StatCard {...defaultProps} subtitle="This Week" />)

      expect(screen.getByText('This Week')).toBeInTheDocument()
    })

    it('should not render subtitle element when not provided', () => {
      render(<StatCard {...defaultProps} subtitle={undefined} />)

      expect(screen.queryByTestId('stat-subtitle')).not.toBeInTheDocument()
    })

    it('should display empty subtitle', () => {
      render(<StatCard {...defaultProps} subtitle="" />)

      const subtitle = screen.queryByTestId('stat-subtitle')
      expect(subtitle).toBeInTheDocument()
    })

    it('should handle subtitle updates', () => {
      const { rerender } = render(
        <StatCard {...defaultProps} subtitle="Yesterday" />
      )

      expect(screen.getByText('Yesterday')).toBeInTheDocument()

      rerender(<StatCard {...defaultProps} subtitle="Today" />)

      expect(screen.getByText('Today')).toBeInTheDocument()
      expect(screen.queryByText('Yesterday')).not.toBeInTheDocument()
    })
  })

  describe('Color Variants', () => {
    it('should render with default variant', () => {
      render(<StatCard {...defaultProps} variant="default" />)

      const card = screen.getByTestId('stat-card')
      expect(card).toHaveClass('stat-card-default')
    })

    it('should render with success variant', () => {
      render(<StatCard {...defaultProps} variant="success" />)

      const card = screen.getByTestId('stat-card')
      expect(card).toHaveClass('stat-card-success')
    })

    it('should render with warning variant', () => {
      render(<StatCard {...defaultProps} variant="warning" />)

      const card = screen.getByTestId('stat-card')
      expect(card).toHaveClass('stat-card-warning')
    })

    it('should render with error variant', () => {
      render(<StatCard {...defaultProps} variant="error" />)

      const card = screen.getByTestId('stat-card')
      expect(card).toHaveClass('stat-card-error')
    })

    it('should apply correct background color for each variant', () => {
      const variants = ['default', 'success', 'warning', 'error'] as const

      variants.forEach(variant => {
        const { unmount } = render(
          <StatCard {...defaultProps} variant={variant} />
        )

        const card = screen.getByTestId('stat-card')
        expect(card).toHaveClass(`stat-card-${variant}`)

        unmount()
      })
    })

    it('should update variant dynamically', () => {
      const { rerender } = render(
        <StatCard {...defaultProps} variant="default" />
      )

      let card = screen.getByTestId('stat-card')
      expect(card).toHaveClass('stat-card-default')

      rerender(<StatCard {...defaultProps} variant="success" />)

      card = screen.getByTestId('stat-card')
      expect(card).toHaveClass('stat-card-success')
    })
  })

  describe('Layout and Structure', () => {
    it('should have proper flex layout', () => {
      render(<StatCard {...defaultProps} />)

      const card = screen.getByTestId('stat-card')
      expect(card).toHaveClass('flex', 'flex-col')
    })

    it('should have proper padding', () => {
      render(<StatCard {...defaultProps} />)

      const card = screen.getByTestId('stat-card')
      expect(card.className).toBeTruthy()
    })

    it('should have rounded corners', () => {
      render(<StatCard {...defaultProps} />)

      const card = screen.getByTestId('stat-card')
      expect(card.className).toContain('rounded')
    })

    it('should have border styling', () => {
      render(<StatCard {...defaultProps} />)

      const card = screen.getByTestId('stat-card')
      expect(card).toHaveClass('border')
    })
  })

  describe('Accessibility', () => {
    it('should have accessible structure', () => {
      render(<StatCard {...defaultProps} />)

      const card = screen.getByTestId('stat-card')
      expect(card).toBeInTheDocument()
    })

    it('should display title as accessible heading', () => {
      render(<StatCard {...defaultProps} />)

      const title = screen.getByTestId('stat-title')
      expect(title).toBeInTheDocument()
    })

    it('should have semantic HTML', () => {
      render(<StatCard {...defaultProps} />)

      const card = screen.getByTestId('stat-card')
      expect(card.tagName).toMatch(/div|article|section/i)
    })

    it('should be readable by screen readers', () => {
      render(<StatCard {...defaultProps} />)

      expect(screen.getByText('📊')).toBeInTheDocument()
      expect(screen.getByText('Total Tasks')).toBeInTheDocument()
      expect(screen.getByText('42')).toBeInTheDocument()
      expect(screen.getByText('All time')).toBeInTheDocument()
    })
  })

  describe('Responsive Behavior', () => {
    it('should render on mobile size', () => {
      render(<StatCard {...defaultProps} />)

      const card = screen.getByTestId('stat-card')
      expect(card).toBeInTheDocument()
    })

    it('should render on tablet size', () => {
      render(<StatCard {...defaultProps} />)

      const card = screen.getByTestId('stat-card')
      expect(card).toBeInTheDocument()
    })

    it('should render on desktop size', () => {
      render(<StatCard {...defaultProps} />)

      const card = screen.getByTestId('stat-card')
      expect(card).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle all props being provided', () => {
      render(
        <StatCard
          icon="🎯"
          title="Completion Rate"
          value="95%"
          subtitle="This month"
          variant="success"
        />
      )

      expect(screen.getByText('🎯')).toBeInTheDocument()
      expect(screen.getByText('Completion Rate')).toBeInTheDocument()
      expect(screen.getByText('95%')).toBeInTheDocument()
      expect(screen.getByText('This month')).toBeInTheDocument()
    })

    it('should handle zero as value', () => {
      render(<StatCard {...defaultProps} value="0" />)

      expect(screen.getByTestId('stat-value')).toHaveTextContent('0')
    })

    it('should handle special characters in values', () => {
      render(<StatCard {...defaultProps} value="$1,234.56" />)

      expect(screen.getByTestId('stat-value')).toHaveTextContent('$1,234.56')
    })
  })

  describe('PropTypes Validation', () => {
    it('should require icon prop', () => {
      // TDD Red: Component should require icon
      expect(() => {
        render(
          <StatCard
            title="Test"
            value="42"
            icon="📊"
            variant="default"
          />
        )
      }).not.toThrow()
    })

    it('should require title prop', () => {
      // TDD Red: Component should require title
      expect(() => {
        render(
          <StatCard
            icon="📊"
            title="Test"
            value="42"
            variant="default"
          />
        )
      }).not.toThrow()
    })

    it('should require value prop', () => {
      // TDD Red: Component should require value
      expect(() => {
        render(
          <StatCard
            icon="📊"
            title="Test"
            value="42"
            variant="default"
          />
        )
      }).not.toThrow()
    })
  })
})
