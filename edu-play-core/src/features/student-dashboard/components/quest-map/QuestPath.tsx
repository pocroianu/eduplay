'use client'

import type { QuestNodeState } from './types'

interface QuestConnectorProps {
  /** Side the current row's node sits on; the curve runs to the opposite side. */
  fromLeft: boolean
  /** State of the row the path leaves from; finished rows get a success-coloured trail. */
  state: QuestNodeState
}

/**
 * Dotted trail from this row's node to the next row's node. Positioned absolutely
 * inside the row `<li>` so it follows the real node centres at any width.
 */
export function QuestConnector({ fromLeft, state }: QuestConnectorProps) {
  const d = fromLeft ? 'M 0 0 C 0 55, 100 45, 100 100' : 'M 100 0 C 100 55, 0 45, 0 100'
  const done = state === 'done'

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ width: 'var(--quest-shift)' }}
      className="pointer-events-none absolute left-[calc(1.5rem+3rem)] top-1/2 z-0 h-[calc(100%+var(--quest-row-gap))] overflow-visible"
    >
      <path
        d={d}
        vectorEffect="non-scaling-stroke"
        stroke={done ? 'var(--color-success)' : 'var(--color-outline)'}
        strokeWidth={6}
        strokeDasharray="2 14"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}
