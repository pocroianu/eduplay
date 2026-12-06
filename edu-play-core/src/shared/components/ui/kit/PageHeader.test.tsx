import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageHeader } from './PageHeader';

describe('PageHeader', () => {
  it('renders a transparent page header with eyebrow, title, description and actions', () => {
    render(
      <PageHeader
        title="Bun venit"
        eyebrow="Panou profesor"
        description="Rezumatul zilei"
        actions={<a href="/teacher/activities/create">Creează activitate</a>}
      />,
    );

    const banner = screen.getByRole('banner', { name: /panou profesor/i });
    expect(banner).not.toHaveClass('bg-surface-container-lowest');
    expect(banner).not.toHaveClass('border-b');
    expect(screen.getByRole('heading', { level: 1, name: 'Bun venit' })).toBeInTheDocument();
    expect(screen.getByText('Rezumatul zilei')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /creează activitate/i })).toHaveAttribute('href', '/teacher/activities/create');
  });

  it('still accepts the legacy subtitle/action props and merges caller classes', () => {
    render(
      <PageHeader title="Mesaje" subtitle="Actualizări pentru familie" action={<button type="button">Nou</button>} className="mb-4" />,
    );

    expect(screen.getByRole('banner', { name: 'Mesaje' })).toHaveClass('mb-4');
    expect(screen.getByText('Actualizări pentru familie')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Nou' })).toBeInTheDocument();
  });
});
