import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
      <div {...props}>{children}</div>
    ),
  },
  useReducedMotion: () => false,
}));

import { Pufi, Vulpita } from './Vulpita';

describe('Pufi / Vulpita mascot', () => {
  it('renders with default props (idle mood) and Pufi accessible label', () => {
    render(<Vulpita />);
    const img = screen.getByRole('img', { name: /pufi/i });
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('aria-label', 'Pufi, mascota EduPlay');
  });

  it('exports Pufi as the canonical alias', () => {
    expect(Pufi).toBe(Vulpita);
  });

  it('allows custom ariaLabel', () => {
    render(<Vulpita ariaLabel="Mascotă" />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('aria-label', 'Mascotă');
  });

  it.each([
    ['idle', '/mascot/pufi-happy.webp'],
    ['happy', '/mascot/pufi-happy.webp'],
    ['cheer', '/mascot/pufi-cheer.webp'],
    ['think', '/mascot/pufi-think.webp'],
    ['sad', '/mascot/pufi-think.webp'],
    ['sleep', '/mascot/pufi-sleep.webp'],
  ] as const)('renders mood=%s with matching Nano Banana Pufi asset %s', (mood, expectedSrc) => {
    render(<Vulpita mood={mood} />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', expectedSrc);
    expect(img).toHaveAttribute('data-mascot-mood', mood);
  });

  it('respects size prop on the image', () => {
    render(<Vulpita size={200} />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('width', '200');
    expect(img).toHaveAttribute('height', '200');
  });

  it('defaults to size 120', () => {
    render(<Vulpita />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('width', '120');
    expect(img).toHaveAttribute('height', '120');
  });

  it('applies className to the mascot medallion wrapper', () => {
    const { container } = render(<Vulpita className="pufi-class" />);
    expect(container.querySelector('.pufi-class')).toBeInTheDocument();
  });
});
