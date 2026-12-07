import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, renderHook, screen } from '@testing-library/react'

const confettiMock = vi.hoisted(() => vi.fn())
vi.mock('canvas-confetti', () => ({ default: confettiMock }))

import { fireCelebrationConfetti } from './fire-confetti'
import { useRewardConfetti } from './use-reward-confetti'
import { useNewlyEarned } from './use-newly-earned'
import { AnimatedNumber } from './AnimatedNumber'

function mockReducedMotion(reduced: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      matches: reduced && query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      onchange: null,
      dispatchEvent: () => false,
    }),
  })
}

describe('celebration', () => {
  beforeEach(() => {
    confettiMock.mockReset()
    window.localStorage.clear()
    mockReducedMotion(false)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('fires a two-sided burst', () => {
    fireCelebrationConfetti()
    expect(confettiMock).toHaveBeenCalledTimes(2)
  })

  it('does not fire confetti under reduced motion', () => {
    mockReducedMotion(true)
    fireCelebrationConfetti()
    expect(confettiMock).not.toHaveBeenCalled()
  })

  it('fires once when a reward becomes active', () => {
    vi.useFakeTimers()
    const { rerender } = renderHook(({ active }) => useRewardConfetti(active, 10), {
      initialProps: { active: false },
    })
    expect(confettiMock).not.toHaveBeenCalled()

    rerender({ active: true })
    act(() => {
      vi.advanceTimersByTime(20)
    })
    expect(confettiMock).toHaveBeenCalledTimes(2)

    rerender({ active: true })
    act(() => {
      vi.advanceTimersByTime(20)
    })
    expect(confettiMock).toHaveBeenCalledTimes(2)
  })

  it('reports a reward as new only until it has been seen', () => {
    vi.useFakeTimers()
    const first = renderHook(() => useNewlyEarned('test:key', 'sticker-1'))
    act(() => {
      vi.advanceTimersByTime(5)
    })
    expect(first.result.current).toBe(true)
    first.unmount()

    const second = renderHook(() => useNewlyEarned('test:key', 'sticker-1'))
    act(() => {
      vi.advanceTimersByTime(5)
    })
    expect(second.result.current).toBe(false)
  })

  it('keeps the real number readable for assistive tech', () => {
    render(<AnimatedNumber value={42} />)
    expect(screen.getAllByText('42').length).toBeGreaterThan(0)
    expect(document.querySelector('.sr-only')).toHaveTextContent('42')
  })

  it('formats large numbers with the Romanian separator', () => {
    render(<AnimatedNumber value={1500} />)
    expect(screen.getAllByText(/1\.500/).length).toBeGreaterThan(0)
  })
})
