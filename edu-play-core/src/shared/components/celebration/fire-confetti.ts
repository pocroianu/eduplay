import confetti from 'canvas-confetti'

/** Token-backed palette; resolved from CSS custom properties so no raw hex lives in components. */
const CONFETTI_TOKENS = [
  '--color-primary',
  '--color-gold',
  '--color-accent',
  '--color-success',
  '--color-primary-soft',
] as const

function resolveTokens(): string[] {
  const styles = getComputedStyle(document.documentElement)
  return CONFETTI_TOKENS.map((token) => styles.getPropertyValue(token).trim()).filter(Boolean)
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/**
 * Fire a short two-sided confetti burst. No-ops on the server and under
 * reduced motion (the caller keeps a static celebration visible instead).
 */
export function fireCelebrationConfetti(): void {
  if (typeof document === 'undefined' || prefersReducedMotion()) return

  const colors = resolveTokens()
  const base = {
    colors: colors.length > 0 ? colors : undefined,
    particleCount: 45,
    spread: 70,
    startVelocity: 42,
    ticks: 180,
    zIndex: 1000,
    disableForReducedMotion: true,
  }

  void confetti({ ...base, angle: 60, origin: { x: 0.1, y: 0.75 } })
  void confetti({ ...base, angle: 120, origin: { x: 0.9, y: 0.75 } })
}
