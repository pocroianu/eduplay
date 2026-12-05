'use client'

import type { ReactNode } from 'react'
import { BlurFade } from '@/shared/components/ui/shadcn/blur-fade'

// Magic UI BlurFade, kept transform-only on purpose: content is fully visible
// on the server, without JS and in full-page captures. It rises into place
// when it enters the viewport; reduced motion is handled by MotionRoot.
const RISE = { hidden: { y: 14 }, visible: { y: 0 } }

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <BlurFade variant={RISE} delay={delay} inView inViewMargin="-60px" duration={0.35} className={className}>
      {children}
    </BlurFade>
  )
}
