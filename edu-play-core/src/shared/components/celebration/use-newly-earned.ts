'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * True when `id` was not the last-seen item stored under `storageKey`, i.e. the
 * reward was earned since the child last looked. Records `id` afterwards so the
 * celebration plays once. Storage failures (private mode) count as "not new".
 */
export function useNewlyEarned(storageKey: string, id: string | null): boolean {
  const [isNew, setIsNew] = useState(false)
  // Decided once per id so a StrictMode effect re-run does not lose the result.
  const decision = useRef<{ id: string; fresh: boolean } | null>(null)

  useEffect(() => {
    if (!id) return undefined
    if (decision.current?.id !== id) {
      let fresh = false
      try {
        if (window.localStorage.getItem(storageKey) !== id) {
          window.localStorage.setItem(storageKey, id)
          fresh = true
        }
      } catch {
        // Storage unavailable; skip the celebration rather than repeat it.
      }
      decision.current = { id, fresh }
    }
    if (!decision.current.fresh) return undefined
    // Deferred so hydration finishes before the celebratory UI mounts.
    const timer = window.setTimeout(() => setIsNew(true), 0)
    return () => window.clearTimeout(timer)
  }, [storageKey, id])

  return isNew
}
