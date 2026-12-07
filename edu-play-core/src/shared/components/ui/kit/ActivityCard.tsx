import { Card as MantineCard } from '@mantine/core';
import { MantineBoundary } from './MantineBoundary';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/utils/cn';
import { Icon } from '@/shared/components/ui/Icon';

export interface ActivityCardProps {
  href: string;
  title: string;
  creator: string;
  meta: string;
  imageAlt: string;
  image?: ReactNode;
  className?: string;
}

export function ActivityCard({
  href,
  title,
  creator,
  meta,
  imageAlt,
  image,
  className,
}: ActivityCardProps) {
  return (
    <MantineBoundary>
    <MantineCard component={Link} unstyled
      href={href}
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-xl bg-surface-container-lowest shadow-soft-sm lift-on-hover hover:shadow-soft-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        className,
      )}
    >
      <span
        className="relative block h-36 shrink-0 overflow-hidden rounded-b-xl bg-primary-soft"
        role={image ? undefined : 'img'}
        aria-label={image ? undefined : imageAlt}
      >
        {image ?? (
          <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-primary-deep">
            <span className="flex size-12 items-center justify-center rounded-xl bg-surface-container-lowest shadow-soft-sm">
              <Icon name="BookOpen" size={24} weight="duotone" />
            </span>
          </span>
        )}
        <span className="absolute bottom-3 left-3 rounded-pill bg-surface-container-lowest px-3 py-1 text-xs font-semibold text-on-surface shadow-soft-sm">
          {meta}
        </span>
      </span>
      <span className="block flex-1 p-4">
        <span className="line-clamp-2 block text-base font-bold leading-snug text-on-surface">
          {title}
        </span>
        <span className="mt-2 block text-sm text-on-surface-variant">
          {creator}
        </span>
      </span>
    </MantineCard>
    </MantineBoundary>
  );
}
