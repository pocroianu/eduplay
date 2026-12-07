import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { HomePage } from './HomePage';

const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
}));

beforeAll(() => {
  class MockIntersectionObserver {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
  }

  Object.defineProperty(window, 'IntersectionObserver', {
    configurable: true,
    writable: true,
    value: MockIntersectionObserver,
  });
});

describe('HomePage', () => {
  it('renders the Juice EduPlay landing hierarchy, class-code entry, and auth links', () => {
    render(<HomePage />);

    expect(
      screen.getByRole('heading', { level: 1, name: /O platformă de jocuri distractive și educative/ }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Introdu codul clasei')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Joacă-te/ })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Creează cont/ })[0]).toHaveAttribute('href', '/register');
    expect(screen.getAllByRole('link', { name: 'Intră în cont' })[0]).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: 'Sari la conținut' })).toHaveAttribute('href', '#continut');
    expect(screen.getByText(`© ${new Date().getFullYear()} EduPlay România. Toate drepturile rezervate.`)).toBeInTheDocument();
  });

  it('routes student class-code submission to the student login page', () => {
    pushMock.mockClear();
    render(<HomePage />);

    fireEvent.change(screen.getByLabelText('Introdu codul clasei'), { target: { value: 'ib-482' } });
    fireEvent.click(screen.getByRole('button', { name: /Joacă-te/ }));

    expect(pushMock).toHaveBeenCalledWith('/login/elev?classCode=IB-482');
  });

  it('switches class level tabs in the real-time progress preview panel', () => {
    render(<HomePage />);

    const gradinitaTab = screen.getByRole('tab', { name: 'Grădiniță' });
    expect(gradinitaTab).toHaveAttribute('aria-selected', 'false');
    fireEvent.click(gradinitaTab);
    expect(gradinitaTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Forme și culori')).toBeInTheDocument();
  });

  it('orders the landing sections: hero, games, classroom progress, curriculum', () => {
    const { container } = render(<HomePage />);
    const text = container.textContent ?? '';

    const games = text.indexOf('O platformă de jocuri');
    const progress = text.indexOf('Înțelege progresul clasei tale în timp real');
    const curriculum = text.indexOf('Cursuri și lecții pentru');

    expect(games).toBeGreaterThan(-1);
    expect(progress).toBeGreaterThan(games);
    expect(curriculum).toBeGreaterThan(progress);
  });

  it('lets visitors play the inline 3-round mini-demo directly on the landing page', () => {
    render(<HomePage />);

    expect(screen.getByText('3 + 4 = ?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '7' }));
    expect(screen.getByText('Scor: 10')).toBeInTheDocument();
    expect(screen.getByText(/Care literă este vocală/)).toBeInTheDocument();
  });
});
