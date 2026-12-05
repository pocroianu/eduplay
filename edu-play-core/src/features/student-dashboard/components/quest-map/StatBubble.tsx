'use client'

import type { ReactNode } from 'react'
import {
  DuoFlame,
  RewardGlyph,
  type RewardGlyphKind,
} from '@/shared/components/ui/kit'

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
    bg: 'var(--color-blue-soft)',
    fg: 'var(--color-blue-deep)',
  },
}

export interface StatBubbleProps {
  tone: StatTone
  glyph: RewardGlyphKind
  big: ReactNode
  small: ReactNode
  ariaLabel?: string
}

export function StatBubble({ tone, glyph, big, small, ariaLabel }: StatBubbleProps) {
  const { bg, fg } = TONE_STYLE[tone]
  const icon =
    glyph === 'flame' ? <DuoFlame size={22} /> : <RewardGlyph kind={glyph} size={22} />

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-full border border-outline-variant px-4 py-2 shadow-soft-sm"
      style={{
        backgroundColor: bg,
        color: fg,
      }}
    >
      <span aria-hidden="true" className="flex items-center">
        {icon}
      </span>
      <span className="flex items-baseline gap-1.5 whitespace-nowrap">
        <span className="text-xl font-bold leading-none tracking-tight tabular-nums">{big}</span>
        <span className="text-[18px] font-semibold leading-none">{small}</span>
      </span>
    </div>
  )
}
