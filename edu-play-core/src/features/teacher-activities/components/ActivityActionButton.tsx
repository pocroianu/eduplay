'use client'

import type { MouseEventHandler, ReactNode } from 'react'
import { Button, type ButtonProps } from '@/shared/components/ui/kit'

export type ActivityActionTone = 'primary' | 'secondary' | 'quiet' | 'danger' | 'restore'

interface ActivityActionButtonProps
  extends Omit<
    ButtonProps,
    'children' | 'href' | 'isPending' | 'mode' | 'onClick' | 'size' | 'tone' | 'type' | 'variant'
  > {
  children: ReactNode
  href?: string
  isPending?: boolean
  onClick?: MouseEventHandler<HTMLButtonElement>
  tone?: ActivityActionTone
  type?: 'button' | 'submit' | 'reset'
}

/** Activity actions map onto the kit Button pair (plus ghost and destructive). */
const TONE_VARIANT: Record<ActivityActionTone, NonNullable<ButtonProps['variant']>> = {
  primary: 'primary',
  secondary: 'secondary',
  quiet: 'ghost',
  danger: 'destructive',
  restore: 'secondary',
}

export function ActivityActionButton({
  tone = 'secondary',
  ...props
}: ActivityActionButtonProps) {
  return <Button size="sm" variant={TONE_VARIANT[tone]} {...props} />
}
