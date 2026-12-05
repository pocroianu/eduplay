'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import {
  Card as ShadcnCard,
  CardContent,
  CardHeader as ShadcnCardHeader,
} from '@/shared/components/ui/shadcn/card';
import { MantineBoundary } from './MantineBoundary';
import { cn } from '@/shared/lib/utils/cn';

type Mode = 'kid' | 'standard';
type Tone = 'surface' | 'cream' | 'ink' | 'lime' | 'sun' | 'sky' | 'glass';
type Padding = 'none' | 'sm' | 'md' | 'lg';

const PADDING_CLASS: Record<Padding, string> = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

/** Kid cards are clay: the `clay` utility supplies the 3px border, radius and shadow. */
const KID_TONE_CLASS: Record<Tone, string> = {
  surface: 'bg-surface-container-lowest text-on-surface',
  cream: 'bg-surface text-on-surface',
  ink: 'bg-surface-container text-on-surface',
  lime: 'bg-primary text-on-primary',
  sun: 'bg-gold text-on-gold',
  sky: 'bg-blue-soft text-blue-deep',
  glass: 'bg-surface-container-lowest text-on-surface',
};

/** Standard cards are flat-soft: 12px radius, 1px border, a light shadow. */
const STANDARD_TONE_CLASS: Record<Tone, string> = {
  surface: 'bg-surface-container-lowest text-on-surface border-outline',
  cream: 'bg-surface text-on-surface border-outline',
  ink: 'bg-class-header text-white border-class-header',
  lime: 'bg-primary-soft text-primary-deep border-outline',
  sun: 'bg-gold-soft text-gold-deep border-outline',
  sky: 'bg-blue-wash text-blue-deep border-outline',
  glass: 'bg-surface-container-lowest text-on-surface border-outline',
};

export interface CardProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'children'> {
  children: ReactNode;
  mode?: Mode;
  tone?: Tone;
  padding?: Padding;
  /** Compatibility prop retained; EduPlay styling no longer uses depth shadows. */
  depth?: number;
  /** standard-mode only: use ambient soft shadow. Default true. */
  shadow?: boolean;
  className?: string;
}

export function Card({
  children,
  mode = 'standard',
  tone = 'surface',
  padding = 'md',
  depth: _depth = 5,
  shadow = true,
  className,
  ...props
}: CardProps) {
  const isKid = mode === 'kid';

  // The boundary keeps Mantine-backed children (fields, selects) working when a
  // Card renders outside the app-level MantineProvider, e.g. in isolated tests.
  return (
    <MantineBoundary>
    <ShadcnCard
      className={cn(
        isKid
          ? cn('clay', KID_TONE_CLASS[tone])
          : cn(
              'rounded-xl border',
              STANDARD_TONE_CLASS[tone],
              shadow ? 'shadow-soft-sm' : 'shadow-none',
            ),
        PADDING_CLASS[padding],
        className,
      )}
      {...props}
    >
      {children}
    </ShadcnCard>
    </MantineBoundary>
  );
}

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function CardHeader({ children, className, ...props }: CardHeaderProps) {
  return (
    <ShadcnCardHeader
      className={cn('mb-4 flex flex-col gap-2', className)}
      {...props}
    >
      {children}
    </ShadcnCardHeader>
  );
}

export interface CardBodyProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function CardBody({ children, className, ...props }: CardBodyProps) {
  return (
    <CardContent className={cn('flex flex-col gap-3', className)} {...props}>
      {children}
    </CardContent>
  );
}
