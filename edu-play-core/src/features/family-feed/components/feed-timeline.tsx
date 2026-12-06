'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import {
  Card,
  Pill,
} from '@/shared/components/ui/kit';
import { Icon } from '@/shared/components/ui/Icon';
import { formatRelativeTime } from '@/lib/i18n/formatters';
import { staggerContainer, staggerItem } from '@/config/animations';
import type { EnrichedFeedItem } from '../types';

const MIN_PREVIEW_PX = 16;

export interface FeedTimelineProps {
  items: EnrichedFeedItem[];
}

export function FeedTimeline({ items }: FeedTimelineProps) {
  const reduceMotion = useReducedMotion();

  if (items.length === 0) {
    return null;
  }

  return (
    <motion.ul
      data-testid="family-feed-timeline"
      className="m-0 flex list-none flex-col gap-4 p-0"
      initial={reduceMotion ? false : 'hidden'}
      animate="visible"
      variants={reduceMotion ? undefined : staggerContainer}
    >
      {items.map((entry) => (
        <motion.li
          key={`${entry.kind}:${entry.item.id}`}
          data-feed-kind={entry.kind}
          data-feed-timestamp={entry.item.timestamp}
          variants={reduceMotion ? undefined : staggerItem}
        >
          <FeedCard entry={entry} />
        </motion.li>
      ))}
    </motion.ul>
  );
}

function FeedCard({ entry }: { entry: EnrichedFeedItem }) {
  const { item } = entry;
  return (
    <Card
      padding="none"
      className="overflow-hidden"
    >
      <header className="flex items-start gap-3 border-b border-outline-variant bg-surface-container-lowest px-4 py-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary-deep">
          {item.studentName.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-on-surface">
            {item.studentName}
          </p>
          <time
            className="text-xs text-on-surface-variant"
            dateTime={item.timestamp}
            suppressHydrationWarning
          >
            {formatRelativeTime(item.timestamp)}
          </time>
        </div>
        <FeedKindBadge entry={entry} />
      </header>
      <div
        data-testid="feed-card-body"
        className="px-4 py-4"
      >
        {entry.kind === 'artifact_published' ? (
          <ArtifactBody entry={entry} />
        ) : (
          <GameBody entry={entry} />
        )}
      </div>
    </Card>
  );
}

function FeedKindBadge({ entry }: { entry: EnrichedFeedItem }) {
  const { t } = useTranslation('parent');

  if (entry.kind === 'artifact_published') {
    return (
      <Pill
        tone="lime"
        leading={<Icon name="Sparkle" size={12} weight="fill" />}
      >
        {t('dashboard.feed.badgeArtifact')}
      </Pill>
    );
  }
  return (
    <Pill
      tone="sun"
      leading={<Icon name="GameController" size={12} weight="fill" />}
    >
      {t('dashboard.feed.badgeGame')}
    </Pill>
  );
}

function ArtifactBody({
  entry,
}: {
  entry: Extract<EnrichedFeedItem, { kind: 'artifact_published' }>;
}) {
  const { item, mediaUrl } = entry;
  const { t } = useTranslation('parent');
  const title = item.title?.trim() || defaultArtifactTitle(item.artifactType, t);

  return (
    <div className="flex flex-col gap-3">
      {mediaUrl ? (
        <ArtifactMedia
          artifactType={item.artifactType}
          mediaUrl={mediaUrl}
          alt={title}
        />
      ) : (
        <ArtifactMediaUnavailable artifactType={item.artifactType} />
      )}
      <p className="text-base font-bold text-on-surface">{title}</p>
    </div>
  );
}

function ArtifactMedia({
  artifactType,
  mediaUrl,
  alt,
}: {
  artifactType: string;
  mediaUrl: string;
  alt: string;
}) {
  if (artifactType === 'photo' || artifactType === 'drawing') {
    return <ArtifactImage artifactType={artifactType} mediaUrl={mediaUrl} alt={alt} />;
  }
  if (artifactType === 'audio') {
    return (
      <audio
        controls
        preload="metadata"
        src={mediaUrl}
        className="w-full"
        aria-label={alt}
      >
        Browserul tău nu acceptă redarea audio.
      </audio>
    );
  }
  if (artifactType === 'video') {
    return (
      <video
        controls
        preload="metadata"
        src={mediaUrl}
        className="w-full rounded-lg bg-on-surface aspect-video"
        aria-label={alt}
      >
        Browserul tău nu acceptă redarea video.
      </video>
    );
  }
  return <ArtifactMediaUnavailable artifactType={artifactType} />;
}

/**
 * Photo / drawing preview. A signed URL can resolve to nothing (expired,
 * deleted object), so a load error collapses to the compact fallback instead
 * of leaving a large empty box.
 */
function ArtifactImage({
  artifactType,
  mediaUrl,
  alt,
}: {
  artifactType: string;
  mediaUrl: string;
  alt: string;
}) {
  const [failed, setFailed] = useState(false);
  // A 1x1 placeholder (or other near-empty image) renders as a blank box, so
  // treat it the same as a failed load.
  if (failed) {
    return <ArtifactMediaUnavailable artifactType={artifactType} />;
  }
  return (
    <div className="relative aspect-video max-h-48 w-full overflow-hidden rounded-lg border border-outline-variant bg-surface-container">
      <Image
        src={mediaUrl}
        alt={alt}
        fill
        unoptimized
        sizes="(min-width: 1280px) 640px, 100vw"
        className="object-contain"
        onError={() => setFailed(true)}
        onLoad={(event) => {
          const { naturalWidth, naturalHeight } = event.currentTarget;
          if (naturalWidth < MIN_PREVIEW_PX || naturalHeight < MIN_PREVIEW_PX) {
            setFailed(true);
          }
        }}
      />
    </div>
  );
}

function ArtifactMediaUnavailable({ artifactType }: { artifactType: string }) {
  const { t } = useTranslation('parent');
  const icon =
    artifactType === 'audio'
      ? 'MusicNote'
      : artifactType === 'video'
        ? 'PlayCircle'
        : artifactType === 'drawing'
          ? 'Palette'
          : 'Camera';
  return (
    <div
      className="flex items-center gap-2 rounded-lg bg-surface-container px-3 py-2 text-on-surface-variant"
      role="status"
    >
      <Icon name={icon} size={20} weight="duotone" />
      <span className="text-sm">
        {artifactType === 'audio'
          ? t('dashboard.feed.unavailableAudio')
          : artifactType === 'video'
            ? t('dashboard.feed.unavailableVideo')
            : t('dashboard.feed.unavailablePhoto')}
      </span>
    </div>
  );
}

function GameBody({
  entry,
}: {
  entry: Extract<EnrichedFeedItem, { kind: 'game_completed' }>;
}) {
  const { item } = entry;
  const { t } = useTranslation('parent');
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold-deep">
        <Icon name="Trophy" size={18} weight="duotone" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-bold text-on-surface">
          {item.gameTitle}
        </p>
        <p className="text-xs text-on-surface-variant">
          {t('dashboard.feed.gameSubtitle')}
        </p>
      </div>
      {item.score !== null && (
        <Pill tone="sun" leading={<Icon name="Star" size={12} weight="fill" />}>
          {`${item.score}%`}
        </Pill>
      )}
    </div>
  );
}

function defaultArtifactTitle(
  artifactType: string,
  t: (key: string) => string,
): string {
  switch (artifactType) {
    case 'photo':
      return t('dashboard.feed.defaultPhotoTitle');
    case 'drawing':
      return t('dashboard.feed.defaultDrawingTitle');
    case 'audio':
      return t('dashboard.feed.defaultAudioTitle');
    case 'video':
      return t('dashboard.feed.defaultVideoTitle');
    default:
      return t('dashboard.feed.defaultArtifactTitle');
  }
}
