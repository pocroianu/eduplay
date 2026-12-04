import { Card as MantineCard } from '@mantine/core';
import { MantineBoundary } from './MantineBoundary';
import Link from 'next/link';
import { Icon } from '@/shared/components/ui/Icon';
import type { IconName } from '@/shared/components/ui/Icon.registry';
import { cn } from '@/shared/lib/utils/cn';

export type FeatureActionCardTone =
  | 'journal'
  | 'create'
  | 'generate'
  | 'message'
  | 'neutral';

// One solid brand card per group; the rest stay quiet paper so the primary
// action reads first instead of three saturated blocks competing.
const TONE_CLASS: Record<FeatureActionCardTone, string> = {
  journal: 'bg-primary text-on-primary',
  create: 'border border-outline-variant bg-surface-container-lowest text-on-surface',
  generate: 'border border-outline-variant bg-surface-container-lowest text-on-surface',
  message: 'border border-outline-variant bg-surface-container-lowest text-on-surface',
  neutral: 'border border-outline-variant bg-surface-container-lowest text-on-surface',
};

const ICON_CHROME_CLASS: Record<FeatureActionCardTone, string> = {
  journal: 'bg-on-primary/15 text-on-primary',
  create: 'bg-primary-soft text-primary-deep',
  generate: 'bg-primary-soft text-primary-deep',
  message: 'bg-primary-soft text-primary-deep',
  neutral: 'bg-primary-soft text-primary-deep',
};

export interface FeatureActionCardProps {
  href: string;
  icon: IconName;
  title: string;
  subtitle: string;
  tone?: FeatureActionCardTone;
  className?: string;
}

export function FeatureActionCard({
  href,
  icon,
  title,
  subtitle,
  tone = 'neutral',
  className,
}: FeatureActionCardProps) {
  return (
    <MantineBoundary>
    <MantineCard component={Link} unstyled
      href={href}
      className={cn(
        'group flex min-h-32 flex-col justify-between rounded-xl p-5 shadow-soft-sm transition-[background-color,box-shadow,color] duration-200 ease-standard hover:shadow-soft-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        TONE_CLASS[tone],
        className,
      )}
    >
      <span
        className={cn(
          'flex h-12 w-12 items-center justify-center rounded-lg',
          ICON_CHROME_CLASS[tone],
        )}
        aria-hidden="true"
      >
        <Icon name={icon} size="xl" weight="fill" aria-hidden />
      </span>
      <span>
        <span className="block text-base font-bold leading-tight">{title}</span>
        <span className="mt-1 block text-sm font-medium opacity-85">
          {subtitle}
        </span>
      </span>
    </MantineCard>
    </MantineBoundary>
  );
}
