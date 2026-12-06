import { fireEvent, render, screen } from '@testing-library/react'
import { beforeAll, describe, expect, it, vi } from 'vitest'

import { GamePreviewCarousel } from './GamePreviewCarousel'
import { HomePage } from './HomePage'

beforeAll(() => {
  class MockIntersectionObserver {
    observe = vi.fn()
    unobserve = vi.fn()
    disconnect = vi.fn()
  }

  Object.defineProperty(window, 'IntersectionObserver', {
    configurable: true,
    writable: true,
    value: MockIntersectionObserver,
  })
})

describe('HomePage', () => {
  it('names the category and buyer in the h1 and keeps one hero action', () => {
    render(<HomePage />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Jocuri educaționale gratuite pentru clasele primare' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Demonstrație EduPlay/ })).toBeInTheDocument()
    expect(screen.getByText(/Gratuit pentru profesori/)).toBeInTheDocument()
    for (const link of screen.getAllByRole('link', { name: 'Începe gratuit' })) {
      expect(link).toHaveAttribute('href', '/register')
    }
    expect(screen.getAllByRole('link', { name: 'Intră în cont' })[0]).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Sari la conținut' })).toHaveAttribute('href', '#continut')
    expect(screen.getByText(`© ${new Date().getFullYear()} EduPlay România`)).toBeInTheDocument()
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
  })

  it('offers a pause control for the hero demo loop', () => {
    render(<HomePage />)

    const pause = screen.getByRole('button', { name: 'Oprește animația' })
    expect(pause).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(pause)
    expect(screen.getByRole('button', { name: 'Pornește animația' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('orders landing sections like the EduPlay homepage flow', () => {
    const { container } = render(<HomePage />)

    const text = container.textContent ?? ''
    const how = text.indexOf('Din activitate în progres, în trei pași')
    const roles = text.indexOf('O platformă pentru profesori, copii și familii')
    const safety = text.indexOf('Siguranță pentru copii și date')
    const close = text.indexOf('Creează contul clasei într-un minut')

    expect(how).toBeGreaterThan(-1)
    expect(roles).toBeGreaterThan(how)
    expect(safety).toBeGreaterThan(roles)
    expect(close).toBeGreaterThan(safety)
  })

  it('links every role card to its entry point', () => {
    render(<HomePage />)

    expect(screen.getByTestId('landing-audience-card-teachers')).toHaveAttribute('href', '/register')
    expect(screen.getByTestId('landing-audience-card-students')).toHaveAttribute('href', '/login/elev')
    expect(screen.getByTestId('landing-audience-card-families')).toHaveAttribute('href', '/register')
    expect(screen.getByTestId('landing-audience-card-schools')).toHaveAttribute('href', '/register')
  })

  it('labels the dashboard preview card as an illustration', () => {
    render(<GamePreviewCarousel />)

    expect(screen.getByText('Exemplu')).toBeInTheDocument()
    expect(screen.queryByText('Live')).not.toBeInTheDocument()
    expect(screen.getByText(/Exemplu de panou pentru o clasă/)).toBeInTheDocument()
  })
})
