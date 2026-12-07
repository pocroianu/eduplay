'use client';

import { motion, useReducedMotion } from 'motion/react';
import { Icon } from '@/shared/components/ui/Icon';
import { cn } from '@/shared/lib/utils/cn';
import { pinShake } from '@/config/animations';

export interface PinDotRowProps {
  /** Number of digits currently entered (0..length). */
  filled: number;
  /** Total number of PIN digits. Defaults to 4. */
  length?: number;
  /** Trigger the wrong-PIN shake animation when this toggles. */
  shakeKey?: number | string;
  /** Accessible status prefix (Romanian default). */
  ariaLabelPrefix?: string;
  /** When true, tiles get an emerald highlight to signal correct entry before redirect. */
  success?: boolean;
  className?: string;
}

/**
 * Row of tactile star tiles showing PIN progress. Announces "X din N cifre" via
 * an aria-live region so screen readers track each keypress.
 */
export function PinDotRow({
  filled,
  length = 4,
  shakeKey,
  ariaLabelPrefix = 'PIN',
  success = false,
  className,
}: PinDotRowProps) {
  const prefersReducedMotion = useReducedMotion();
  const dots = Array.from({ length }, (_, i) => i < filled);

  return (
    <div className={cn('flex flex-col items-center gap-2', className)}>
      <motion.div
        key={shakeKey}
        variants={prefersReducedMotion ? undefined : pinShake}
        initial={prefersReducedMotion ? false : 'idle'}
        animate={prefersReducedMotion ? undefined : shakeKey ? 'shake' : 'idle'}
        className="flex items-center gap-3"
        aria-hidden="true"
      >
        {dots.map((isFilled, index) => (
          <div
            key={index}
            className={cn(
              'flex h-11 w-11 items-center justify-center rounded-xl border-2 motion-safe:transition-[background-color,border-color,box-shadow,transform] motion-safe:duration-200 ease-out',
              isFilled
                ? success
                  ? 'scale-105 border-primary bg-primary-soft text-primary-deep'
                  : 'scale-105 border-gold-dim bg-gold-soft text-gold-deep'
                : 'border-outline-strong bg-surface-container text-transparent',
            )}
          >
            {isFilled ? <Icon name="Star" weight="fill" size={20} aria-hidden /> : null}
          </div>
        ))}
      </motion.div>
      <p aria-live="polite" className="sr-only">
        {`${ariaLabelPrefix}: ${filled} din ${length} cifre`}
      </p>
    </div>
  );
}
