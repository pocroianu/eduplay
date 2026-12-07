'use client'

import type { ReactNode } from 'react'
import {
  DuoFlame,
  RewardGlyph,
  type RewardGlyphKind,
} from '@/shared/components/ui/kit'
import { AnimatedNumber } from '@/shared/components/celebration'

type StatTone = 'coral' | 'gold' | 'blue'

interface ToneStyle {
  bg: string
  fg: string
}

const TONE_STYLE: Record<StatTone, ToneStyle> = {
  coral: {
    bg: 'var(--color-coral-soft)',
    fg: 'var(--color-coral-deep)',
  },
  gold: {
    bg: 'var(--color-gold-soft)',
    fg: 'var(--color-gold-deep)',
  },
  blue: {
    bg: 'var(--color-primary-soft)',
    fg: 'var(--color-primary-deep)',
  },
}

export interface StatBubbleProps {
  tone: StatTone
  glyph: RewardGlyphKind
  /** Numbers count up on first view; other nodes render as-is. */
  big: ReactNode
  small: ReactNode
  ariaLabel?: string
}

export function StatBubble({ tone, glyph, big, small, ariaLabel }: StatBubbleProps) {
  const { bg, fg } = TONE_STYLE[tone]
  const icon =
    glyph === 'flame' ? <DuoFlame size={24} /> : <RewardGlyph kind={glyph} size={24} />

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="clay inline-flex min-h-[56px] flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-full px-3 py-2 sm:flex-row sm:gap-2 sm:px-5"
      style={{
        backgroundColor: bg,
        color: fg,
      }}
    >
      <span aria-hidden="true" className="flex items-center">
        {icon}
      </span>
      <span className="flex flex-col items-center gap-0.5 whitespace-nowrap sm:flex-row sm:items-baseline sm:gap-1.5">
        <span className="font-headline text-2xl font-bold leading-none tabular-nums">
          {typeof big === 'number' ? <AnimatedNumber value={big} /> : big}
        </span>
        <span className="text-[18px] font-semibold leading-none">{small}</span>
      </span>
    </div>
  )
}
