'use client'

import { useReducedMotion } from 'motion/react'
import { formatNumber } from '@/lib/i18n/formatters'
import { NumberTicker } from '@/shared/components/ui/shadcn/number-ticker'

export interface AnimatedNumberProps {
  value: number
  className?: string
}

/**
 * Counts up to `value` once when scrolled into view. Static under reduced motion.
 * The real value always stays in the accessibility tree.
 */
export function AnimatedNumber({ value, className }: AnimatedNumberProps) {
  const reduceMotion = useReducedMotion()
  const formatted = formatNumber(value)

  if (reduceMotion || value < 0) {
    return <span className={className}>{formatted}</span>
  }

  return (
    <span className={className}>
      <span className="sr-only">{formatted}</span>
      <NumberTicker value={value} className="tracking-normal text-current" aria-hidden="true" />
    </span>
  )
}
