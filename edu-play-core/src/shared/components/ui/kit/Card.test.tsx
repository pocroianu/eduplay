import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import type { ReactNode } from 'react';
import { Card, CardHeader, CardBody } from './Card';

function renderWithMantine(ui: ReactNode) {
  return render(<MantineProvider>{ui}</MantineProvider>);
}

describe('Card', () => {
  it('renders children with standard defaults', () => {
    renderWithMantine(
      <Card>
        <p>Body</p>
      </Card>,
    );
    expect(screen.getByText('Body')).toBeInTheDocument();
  });
  it('uses flat-soft standard card chrome without scale-hover behavior', () => {
    renderWithMantine(<Card>Standard card</Card>);
    const card = screen.getByText('Standard card').closest('div') as HTMLElement;
    expect(card).toHaveAttribute('data-slot', 'card');
    expect(card).toHaveClass('bg-surface-container-lowest', 'border-outline', 'rounded-xl', 'shadow-soft-sm');
    expect(card.className).not.toMatch(/hover:scale-|group-hover:scale-/);
  });

  it('composes CardHeader and CardBody', () => {
    renderWithMantine(
      <Card>
        <CardHeader>
          <h3>Title</h3>
        </CardHeader>
        <CardBody>
          <p>Content</p>
        </CardBody>
      </Card>,
    );
    expect(screen.getByRole('heading', { name: /title/i })).toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('renders kid mode as a clay surface', () => {
    renderWithMantine(
      <Card mode="kid" tone="lime" depth={6}>
        Kid card
      </Card>,
    );
    const card = screen.getByText('Kid card').closest('div') as HTMLElement;
    expect(card).toHaveClass('clay', 'bg-primary');
    expect(card).not.toHaveClass('shadow-soft-sm');
  });

  it('tints kid sky cards softly instead of using a chunky border', () => {
    renderWithMantine(
      <Card mode="kid" tone="sky" depth={6}>
        Kid card
      </Card>,
    );

    const card = screen.getByText('Kid card').closest('div') as HTMLElement;
    expect(card).toHaveClass('clay', 'bg-blue-soft');
  });
});
