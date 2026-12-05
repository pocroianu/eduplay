'use client'

import Link from 'next/link'
import { ActionIcon } from '@mantine/core'
import { useReducedMotion } from 'motion/react'
import { Icon } from '@/shared/components/ui/Icon'
import type { IconName } from '@/shared/components/ui/Icon.registry'
import { BorderBeam } from '@/shared/components/ui/shadcn/border-beam'
import type { QuestNodeState } from './types'

export interface QuestNodeProps {
  state: QuestNodeState
  /** Subject colour; kept for API compatibility. State colours drive the node face. */
  color?: string
  href: string
  ariaLabel: string
  locked?: boolean
  size?: number
}

/** The current lesson is always the largest node on the map. */
const ACTIVE_MIN_SIZE = 96

const STATE_ICON: Record<QuestNodeState, IconName> = {
  done: 'Check',
  active: 'Star',
  upcoming: 'Play',
  locked: 'Lock',
}

const FACE_STYLE: Record<QuestNodeState, { background: string; icon: string }> = {
  done: { background: 'var(--color-success)', icon: 'var(--color-surface-container-lowest)' },
  active: { background: 'var(--color-primary)', icon: 'var(--color-surface-container-lowest)' },
  upcoming: { background: 'var(--color-primary-soft)', icon: 'var(--color-primary-deep)' },
  locked: { background: 'var(--color-surface-container-high)', icon: 'var(--color-on-surface-muted)' },
}

export function QuestNode({ state, href, ariaLabel, locked, size = 80 }: QuestNodeProps) {
  const reduceMotion = useReducedMotion()
  const isLocked = locked ?? state === 'locked'
  const faceState: QuestNodeState = isLocked ? 'locked' : state
  const isActive = faceState === 'active'
  const nodeSize = isActive ? Math.max(size, ACTIVE_MIN_SIZE) : size
  const { background, icon: iconColor } = FACE_STYLE[faceState]
  const iconSize = isActive ? 44 : faceState === 'locked' ? 28 : 36

  const inner = (
    <span className="relative inline-flex items-center justify-center">
      {isActive ? (
        <span
          aria-hidden="true"
          className="absolute rounded-full bg-gold-soft"
          style={{ inset: -10, boxShadow: '0 0 0 4px var(--color-gold)' }}
        />
      ) : null}
      <span
        data-node-state={faceState}
        className={`relative inline-flex items-center justify-center rounded-full ${
          faceState === 'locked'
            ? 'border-[3px] border-dashed border-outline-variant'
            : 'clay clay-press'
        }`}
        style={{
          width: nodeSize,
          height: nodeSize,
          backgroundColor: background,
        }}
      >
        <Icon
          name={STATE_ICON[faceState]}
          size={iconSize}
          weight={faceState === 'locked' ? 'regular' : 'fill'}
          style={{ color: iconColor }}
        />
        {isActive && !reduceMotion ? (
          <BorderBeam
            size={70}
            duration={4}
            borderWidth={4}
            colorFrom="var(--color-gold)"
            colorTo="var(--color-accent)"
          />
        ) : null}
      </span>
    </span>
  )

  if (isLocked) {
    return (
      <span
        role="img"
        aria-label={ariaLabel}
        className="inline-flex"
        style={{ minWidth: nodeSize, minHeight: nodeSize }}
      >
        {inner}
      </span>
    )
  }

  return (
    <ActionIcon
      component={Link}
      href={href}
      aria-label={ariaLabel}
      radius="50%"
      size={nodeSize}
      variant="transparent"
      styles={{
        root: {
          minWidth: nodeSize,
          minHeight: nodeSize,
          width: nodeSize,
          height: nodeSize,
          overflow: 'visible',
        },
      }}
    >
      {inner}
    </ActionIcon>
  )
}
