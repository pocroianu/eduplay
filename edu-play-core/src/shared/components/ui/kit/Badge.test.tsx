import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders children with standard defaults', () => {
    render(<Badge>New</Badge>);
    expect(screen.getByText('New')).toBeInTheDocument();
  });

  it('applies the raised kid chip border when mode=kid', () => {
    const { container } = render(
      <Badge mode="kid" tone="success">
        Live
      </Badge>,
    );
    const badge = container.querySelector('[data-slot="badge"]') as HTMLElement;
    expect(badge).toHaveClass('border-2', 'shadow-soft');
  });

  it('renders danger tone with EduPlay error-soft classes', () => {
    render(<Badge tone="danger">Err</Badge>);
    const badge = screen.getByText('Err').closest('[data-slot="badge"]')!;
    expect(badge.className).toContain('bg-error-soft');
    expect(badge.className).toContain('text-on-error-container');
    expect(badge.className).not.toContain('text-coral-deep');
  });
});
