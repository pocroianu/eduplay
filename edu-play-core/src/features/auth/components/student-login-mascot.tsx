'use client';

import { cn } from '@/shared/lib/utils/cn';
import type { VulpitaMood } from '@/shared/components/ui/kit';

export interface StudentLoginMascotProps {
  mood: VulpitaMood;
  size?: number;
}

const LOGIN_MOOD_SRC: Record<VulpitaMood, string> = {
  idle: '/mascot/pufi-happy.webp',
  happy: '/mascot/pufi-happy.webp',
  cheer: '/mascot/pufi-cheer.webp',
  think: '/mascot/pufi-think.webp',
  sad: '/mascot/pufi-think.webp',
  sleep: '/mascot/pufi-sleep.webp',
};

/**
 * High-craft Nano Banana 3D clay mascot ("Pufi") rendered on the student login
 * surface. Swaps between dedicated mood poses (`happy`, `cheer`, `think`, `sleep`)
 * inside a crisp white clay medallion that stands out on EduPlay's sunny gold panel.
 */
export function StudentLoginMascot({ mood, size = 176 }: StudentLoginMascotProps) {
  const src = LOGIN_MOOD_SRC[mood] ?? LOGIN_MOOD_SRC.happy;

  return (
    <div
      aria-hidden="true"
      className={cn(
        'clay flex items-center justify-center overflow-hidden rounded-full bg-surface-container-lowest p-3 shadow-soft motion-safe:transition-[transform,filter,opacity] motion-safe:duration-[240ms] ease-out',
        mood === 'cheer' && 'scale-105',
        (mood === 'think' || mood === 'sad') && '-rotate-2',
        mood === 'sleep' && 'opacity-85',
      )}
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        data-mascot-mood={mood}
        className="h-full w-full rounded-full object-contain"
      />
    </div>
  );
}
