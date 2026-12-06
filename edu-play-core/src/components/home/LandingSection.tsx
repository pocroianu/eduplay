import type { CSSProperties, ReactNode } from 'react'

/** One content width and gutter for the header, every section and the footer. */
export const WRAP = 'wrap mx-auto w-[min(100%-3rem,80rem)]'

interface LandingSectionProps {
  id: string
  labelledBy: string
  /** Screens on desktop (1 or 2) and on a phone. */
  h?: 1 | 2
  hm?: 1 | 2
  className?: string
  children: ReactNode
}

/**
 * A landing section is exactly one or two screens tall, its heading first and
 * top-aligned under the header. Nothing in it fades in on scroll.
 */
export function LandingSection({ id, labelledBy, h = 1, hm = 1, className = '', children }: LandingSectionProps) {
  const style = { '--h': h, '--hm': hm } as CSSProperties
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      style={style}
      className={`relative h-[calc(var(--hm)*100lvh)] overflow-hidden pb-12 pt-24 lg:h-[calc(var(--h)*100svh)] lg:pb-16 lg:pt-[120px] ${className}`}
    >
      <div className={WRAP}>{children}</div>
    </section>
  )
}

export function SectionTitle({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="max-w-3xl font-headline text-[28px] font-bold leading-tight tracking-tight text-on-surface sm:text-3xl lg:text-5xl">
      {children}
    </h2>
  )
}
