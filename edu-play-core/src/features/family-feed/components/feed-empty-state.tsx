'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Vulpita } from '@/shared/components/ui/kit';

export interface FeedEmptyStateProps {
  filteredChildName: string | null;
}

export function FeedEmptyState({ filteredChildName }: FeedEmptyStateProps) {
  const reduceMotion = useReducedMotion();
  const { t } = useTranslation('parent');
  const headline = filteredChildName
    ? t('dashboard.feed.empty.childHeadline', { name: firstName(filteredChildName) })
    : t('dashboard.feed.empty.noneHeadline');
  const body = filteredChildName
    ? t('dashboard.feed.empty.childBody')
    : t('dashboard.feed.empty.noneBody');

  return (
    <div
      data-testid="family-feed-empty-state"
      className="rounded-xl border border-outline bg-surface-container-lowest shadow-soft-sm"
    >
      <div className="grid md:grid-cols-[auto_1fr] items-center gap-4 px-6 py-6">
        <motion.div
          aria-hidden="true"
          animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
          transition={reduceMotion ? undefined : { duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="flex justify-center md:justify-start"
        >
          <Vulpita size={88} mood="happy" bandana="green" animate={!reduceMotion} />
        </motion.div>
        <div>
          <h3 className="text-lg font-bold text-on-surface mb-1">{headline}</h3>
          <p className="text-on-surface-variant text-sm max-w-md">{body}</p>
        </div>
      </div>
    </div>
  );
}

function firstName(fullName: string): string {
  const trimmed = fullName.trim();
  const space = trimmed.indexOf(' ');
  return space === -1 ? trimmed : trimmed.slice(0, space);
}
