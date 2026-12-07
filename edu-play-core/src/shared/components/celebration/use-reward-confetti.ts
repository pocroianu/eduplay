'use client'

import { useEffect, useRef } from 'react'
import { fireCelebrationConfetti } from './fire-confetti'

/** Fires confetti once each time `active` flips to true (e.g. a reward modal opening). */
export function useRewardConfetti(active: boolean, delayMs = 250): void {
  const firedRef = useRef(false)

  useEffect(() => {
    if (!active) {
      firedRef.current = false
      return undefined
    }
    if (firedRef.current) return undefined
    firedRef.current = true
    const timer = window.setTimeout(fireCelebrationConfetti, delayMs)
    return () => window.clearTimeout(timer)
  }, [active, delayMs])
}
