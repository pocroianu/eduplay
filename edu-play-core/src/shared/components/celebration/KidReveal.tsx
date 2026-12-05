'use client'

import type { ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import { BlurFade } from '@/shared/components/ui/shadcn/blur-fade'

export interface KidRevealProps {
  children: ReactNode
  /** Position in the staggered sequence; each step adds ~45ms. */
  index?: number
  className?: string
}

const STAGGER_SECONDS = 0.045

/** Gentle blur-fade entrance for kid surfaces; renders statically under reduced motion. */
export function KidReveal({ children, index = 0, className }: KidRevealProps) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <BlurFade
      className={className}
      delay={Math.min(index, 12) * STAGGER_SECONDS}
      duration={0.4}
      direction="up"
      offset={8}
      blur="4px"
    >
      {children}
    </BlurFade>
  )
}
