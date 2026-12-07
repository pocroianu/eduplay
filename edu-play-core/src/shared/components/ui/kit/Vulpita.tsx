'use client';

import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/shared/lib/utils/cn';

export type VulpitaMood = 'idle' | 'happy' | 'cheer' | 'think' | 'sad' | 'sleep';

export type VulpitaBandana = 'green' | 'gold' | 'coral' | null;

export interface VulpitaProps {
  size?: number;
  mood?: VulpitaMood;
  /** Kept for compatibility with legacy callers; Pufi wears its signature sunny belly star. */
  bandana?: VulpitaBandana;
  ariaLabel?: string;
  className?: string;
  animate?: boolean;
}

const MOOD_ASSET: Record<VulpitaMood, string> = {
  idle: '/mascot/pufi-happy.webp',
  happy: '/mascot/pufi-happy.webp',
  cheer: '/mascot/pufi-cheer.webp',
  think: '/mascot/pufi-think.webp',
  sad: '/mascot/pufi-think.webp',
  sleep: '/mascot/pufi-sleep.webp',
};

/**
 * EduPlay mascot ("Pufi" — emerald twin-pill clay companion).
 * Exported as both `Pufi` and `Vulpita` so existing imports remain stable.
 */
export function Pufi({
  size = 120,
  mood = 'idle',
  ariaLabel = 'Pufi, mascota EduPlay',
  className,
  animate = true,
}: VulpitaProps) {
  const shouldReduceMotion = useReducedMotion();
  const shouldAnimate = animate && !shouldReduceMotion;
  const src = MOOD_ASSET[mood] ?? MOOD_ASSET.happy;

  const img = (
    <span
      className={cn(
        'inline-flex items-center justify-center overflow-hidden rounded-full bg-surface-container-lowest p-1.5 shadow-soft-sm',
        className,
      )}
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={ariaLabel}
        aria-label={ariaLabel}
        width={size}
        height={size}
        data-mascot-mood={mood}
        className={cn(
          'h-full w-full rounded-full object-contain',
          mood === 'sad' && 'saturate-75',
        )}
      />
    </span>
  );

  if (!shouldAnimate) return img;

  return (
    <motion.div
      style={{ display: 'inline-block', width: size, height: size }}
      animate={mood === 'cheer' ? { y: [-2, 2, -2] } : { y: [-1, 1, -1] }}
      transition={{ repeat: Infinity, duration: mood === 'cheer' ? 1.6 : 2.2, ease: 'easeInOut' }}
    >
      {img}
    </motion.div>
  );
}

export const Vulpita = Pufi;
