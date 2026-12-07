'use client';

import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Icon } from '@/shared/components/ui/Icon';
import type { IconName } from '@/shared/components/ui/Icon.registry';
import {
  Button,
  Card,
  PageHeader,
  StatBlock,
  type StatBlockVariant,
  FOCUS_RING_CLASS,
} from '@/shared/components/ui/kit';
import {
  ChildSelector,
  FeedEmptyState,
  FeedTimeline,
  type EnrichedFeedItem,
} from '@/features/family-feed';
import { ROUTES } from '@/shared/lib/constants';
import type { ProgressSummary } from '../queries/types';
import { ActivityFeed } from './activity-feed';
import type { FeedItem as ActivityItemForFeed } from './activity-feed';
import { formatCount, RO_FORMS } from '@/lib/i18n/plural'

interface LinkedChildWithStats {
  id: string;
  name: string;
  avatarUrl: string | null;
  relationshipType: string;
  linkedAt: string;
  stats: ProgressSummary;
}

interface AggregateStats {
  totalChildren: number;
  totalGamesPlayed: number;
  averageScore: number;
  totalPlayTime: number;
}

interface ParentDashboardContentProps {
  profile: {
    id: string;
    full_name: string;
    email: string;
    role: string;
    avatar_url?: string | null;
  };
  linkedChildren: LinkedChildWithStats[];
  recentActivity: ActivityItemForFeed[];
  aggregateStats: AggregateStats;
  feedItems?: EnrichedFeedItem[];
  /** Reserved for the upcoming "Mai multe" pagination control (EDU-33.E). */
  feedNextCursor?: string | null;
  /** Active child filter, or `null` for the cross-child feed. */
  activeChildId?: string | null;
}

function formatPlayTime(minutes: number): string {
  if (minutes === 0) return '0m';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

function buildRecommendation(
  children: LinkedChildWithStats[],
  recentActivity: ActivityItemForFeed[],
  t: TFunction,
): { headline: string; body: string } {
  if (children.length === 0) {
    return {
      headline: t('dashboard.recommendation.noChildrenHeadline'),
      body: t('dashboard.recommendation.noChildrenBody'),
    };
  }

  const inactive = children.filter((c) => !c.stats.lastActivityAt);
  if (inactive.length === children.length) {
    return {
      headline: t('dashboard.recommendation.noActivityHeadline'),
      body: t('dashboard.recommendation.noActivityBody'),
    };
  }

  if (recentActivity.length === 0) {
    return {
      headline: t('dashboard.recommendation.pauseHeadline'),
      body: t('dashboard.recommendation.pauseBody'),
    };
  }

  const lowest = [...children]
    .filter((c) => c.stats.totalGamesPlayed > 0)
    .sort((a, b) => a.stats.averageScore - b.stats.averageScore)[0];

  if (lowest && lowest.stats.averageScore < 70) {
    return {
      headline: t('dashboard.recommendation.supportHeadline', { childName: lowest.name.split(' ')[0] }),
      body: t('dashboard.recommendation.supportBody', { score: lowest.stats.averageScore }),
    };
  }

  return {
    headline: t('dashboard.recommendation.goodPaceHeadline'),
    body: t('dashboard.recommendation.goodPaceBody'),
  };
}

interface OverviewStat {
  label: string;
  value: string | number;
  icon: IconName;
  variant: StatBlockVariant;
}

function buildDailyRhythm(recentActivity: ActivityItemForFeed[]) {
  const dayNames = ['Dum', 'Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm'] as const;
  const buckets: Array<{ key: string; label: string; count: number }> = [];
  const today = new Date();
  for (let offset = 4; offset >= 0; offset -= 1) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    buckets.push({ key, label: dayNames[date.getDay()] ?? '', count: 0 });
  }
  const byKey = new Map(buckets.map((b) => [b.key, b]));
  for (const item of recentActivity) {
    if (!item.timestamp) continue;
    const d = new Date(item.timestamp);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const bucket = byKey.get(key);
    if (bucket) bucket.count += 1;
  }
  return buckets;
}

export function ParentDashboardContent({
  linkedChildren,
  recentActivity,
  aggregateStats,
  feedItems = [],
  activeChildId = null,
}: ParentDashboardContentProps) {
  const { t } = useTranslation('parent');
  const reduceMotion = useReducedMotion();
  const hasChildren = linkedChildren.length > 0;
  const recommendation = buildRecommendation(linkedChildren, recentActivity, t);
  const childOptions = linkedChildren.map((c) => ({ id: c.id, name: c.name }));
  const filteredChildName =
    linkedChildren.find((c) => c.id === activeChildId)?.name ?? null;
  const dailyRhythm = buildDailyRhythm(recentActivity);
  const totalRhythmSessions = dailyRhythm.reduce((sum, day) => sum + day.count, 0);
  const maxRhythmCount = Math.max(1, ...dailyRhythm.map((d) => d.count));
  const childAvatarTones = [
    'bg-gold-soft text-on-gold',
    'bg-blue-soft text-blue-deep',
    'bg-accent-soft text-accent-deep',
    'bg-primary-soft text-primary-deep',
  ] as const;

  const statCards: OverviewStat[] = [
    {
      label: t('dashboard.stats.connectedChildren'),
      value: aggregateStats.totalChildren,
      icon: 'Users',
      variant: 'primary',
    },
    {
      label: t('dashboard.stats.gamesPlayed'),
      value: aggregateStats.totalGamesPlayed,
      icon: 'GameController',
      variant: 'primary',
    },
    {
      label: t('dashboard.stats.averageScore'),
      value: aggregateStats.averageScore > 0 ? `${aggregateStats.averageScore}%` : '—',
      icon: 'Star',
      variant: 'secondary',
    },
  ];

  return (
    <div data-testid="parent-dashboard-surface" className="bg-surface p-6 lg:p-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <PageHeader
          title={t('dashboard.myChildren', { defaultValue: 'Copiii mei' })}
          description={t('dashboard.familyShell.summary')}
          actions={
            hasChildren ? (
              <Button href={ROUTES.PARENT.LINK_CHILD} variant="secondary" size="sm" className="gap-2">
                <Icon name="Plus" size={16} aria-hidden />
                {t('dashboard.familyShell.addAnotherChild')}
              </Button>
            ) : null
          }
        />

        <section
          aria-label="Rezumat familie"
          className="grid grid-cols-1 gap-4 rounded-2xl bg-gold-soft p-4 md:grid-cols-3"
        >
          {statCards.map((card) => (
            <div key={card.label} data-testid="parent-overview-card">
              <StatBlock
                label={card.label}
                value={card.value}
                icon={card.icon}
                variant={card.variant}
                className="h-full"
              />
            </div>
          ))}
        </section>

        {hasChildren ? (
          <div
            data-testid="parent-dashboard-shell"
            className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[260px_minmax(0,1fr)_320px]"
          >
            <aside className="order-2 xl:order-1">
              <Card padding="none" data-testid="parent-detail-card" className="overflow-hidden">
                <div className="border-b border-outline-variant px-4 py-3">
                  <h2 className="text-base font-bold text-on-surface">
                    {t('dashboard.familyShell.threadsTitle')}
                  </h2>
                </div>
                <div className="divide-y divide-outline-variant">
                  {linkedChildren.map((child, index) => (
                    <Link
                      key={child.id}
                      href={ROUTES.PARENT.CHILD(child.id)}
                      className={`flex min-h-14 items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-container ${FOCUS_RING_CLASS}`}
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${childAvatarTones[index % childAvatarTones.length]}`}
                      >
                        {child.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-on-surface">
                          {child.name}
                        </p>
                        <p className="truncate text-xs text-on-surface-variant">
                          {child.stats.lastActivityAt
                            ? formatCount(child.stats.totalGamesPlayed, RO_FORMS.gamePlayed)
                            : 'Așteaptă prima activitate'}
                        </p>
                      </div>
                      <Icon name="CaretRight" size={16} className="text-outline" aria-hidden />
                    </Link>
                  ))}
                </div>
              </Card>
            </aside>

            <section className="order-1 flex min-w-0 flex-col gap-4 xl:order-2">
              <div className="flex flex-col gap-3">
                <h2 className="text-xl font-bold text-on-surface">
                  {t('dashboard.familyShell.feedTitle')}
                </h2>
                <ChildSelector
                  childOptions={childOptions}
                  selectedChildId={activeChildId}
                />
              </div>
              {feedItems.length === 0 ? (
                <FeedEmptyState filteredChildName={filteredChildName} />
              ) : (
                <FeedTimeline items={feedItems} />
              )}
            </section>

            <aside className="order-3 flex flex-col gap-4">
              <Card
                data-testid="parent-detail-card"
                padding="sm"
                className="border-primary/20 bg-primary-wash"
              >
                <div className="mb-2 flex items-center gap-2">
                  <Icon name="Lightbulb" size={18} className="text-primary-deep" aria-hidden />
                  <p className="text-sm font-bold text-primary-deep">
                    {t('dashboard.recommendation.label')}
                  </p>
                </div>
                <h3 className="mb-1 text-base font-bold text-on-surface">
                  {recommendation.headline}
                </h3>
                <p className="text-sm leading-6 text-on-surface-variant">
                  {recommendation.body}
                </p>
              </Card>

              <Card data-testid="parent-detail-card" padding="sm">
                <div className="mb-3 flex items-center gap-2">
                  <Icon name="ChartLineUp" size={18} className="text-primary" aria-hidden />
                  <h3 className="text-base font-bold text-on-surface">
                    Rezumat de joc din această săptămână
                  </h3>
                </div>
                <dl className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-surface-container px-3 py-2">
                    <dt className="text-xs font-medium text-on-surface-variant">Timp total</dt>
                    <dd className="mt-1 text-lg font-bold tabular-nums text-on-surface">
                      {formatPlayTime(aggregateStats.totalPlayTime)}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-surface-container px-3 py-2">
                    <dt className="text-xs font-medium text-on-surface-variant">Activități</dt>
                    <dd className="mt-1 text-lg font-bold tabular-nums text-on-surface">
                      {recentActivity.length}
                    </dd>
                  </div>
                </dl>
                <div className="mt-3">
                  <svg
                    viewBox="0 0 240 68"
                    className="h-[68px] w-full"
                    role="img"
                    aria-label="Activitate zilnică în ultimele 5 zile"
                  >
                    <line x1="8" y1="48" x2="232" y2="48" stroke="var(--color-outline)" strokeWidth="1" />
                    <line
                      x1="8"
                      y1="24"
                      x2="232"
                      y2="24"
                      stroke="var(--color-outline-variant)"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                    {dailyRhythm.map((day, idx) => {
                      const slotW = 224 / dailyRhythm.length;
                      const barW = 26;
                      const cx = 8 + slotW * idx + slotW / 2;
                      const barH =
                        day.count > 0 ? Math.max(10, Math.round((day.count / maxRhythmCount) * 32)) : 4;
                      const y = 48 - barH;
                      const isPeak = day.count > 0 && day.count === maxRhythmCount;
                      return (
                        <g key={day.key}>
                          <rect
                            x={cx - barW / 2}
                            y={y}
                            width={barW}
                            height={barH}
                            rx={4}
                            fill={isPeak ? 'var(--color-primary)' : 'var(--color-outline)'}
                          />
                          {day.count > 0 ? (
                            <text
                              x={cx}
                              y={Math.max(10, y - 4)}
                              textAnchor="middle"
                              fontSize="10"
                              fontWeight="700"
                              fill={isPeak ? 'var(--color-primary-deep)' : 'var(--color-on-surface-variant)'}
                            >
                              {day.count}
                            </text>
                          ) : null}
                          <text
                            x={cx}
                            y="62"
                            textAnchor="middle"
                            fontSize="10"
                            fontWeight={isPeak ? '700' : '500'}
                            fill="var(--color-on-surface-variant)"
                          >
                            {day.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                  {totalRhythmSessions === 0 ? (
                    <p className="mt-1 text-center text-xs font-medium text-on-surface-variant">
                      Nicio sesiune nouă în ultimele 5 zile
                    </p>
                  ) : null}
                </div>
              </Card>

              <Card data-testid="parent-detail-card" padding="sm">
                <div className="mb-3 flex items-center gap-2">
                  <Icon name="SquaresFour" size={18} className="text-primary" aria-hidden />
                  <h3 className="text-base font-bold text-on-surface">Activitate recentă</h3>
                </div>
                <ActivityFeed activities={recentActivity} maxItems={5} />
              </Card>
            </aside>
          </div>
        ) : (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.35 }}
          >
            <Card padding="none" className="overflow-hidden rounded-xl border border-outline-variant shadow-soft-sm">
              <div className="grid items-stretch md:grid-cols-[minmax(0,1fr)_320px]">
                <div className="px-6 py-8 md:px-8">
                  <p className="mb-3 text-xs font-bold text-primary-deep">
                    Niciun copil conectat
                  </p>
                  <h2 className="mb-3 text-2xl font-bold leading-tight text-on-surface">
                    Conectează primul tău copil pentru a-i vedea progresul
                  </h2>
                  <p className="mb-6 max-w-md text-base text-on-surface-variant">
                    Folosește codul de invitație primit de la profesorul copilului. În câteva secunde
                    vei vedea jocurile completate, scorurile și recomandări utile.
                  </p>
                  <Button href={ROUTES.PARENT.LINK_CHILD} className="gap-2">
                    <Icon name="Link" size={16} aria-hidden />
                    Conectează cu cod
                  </Button>
                </div>
                <div className="flex flex-col justify-center gap-3 border-t border-outline-variant bg-surface p-6 md:border-l md:border-t-0">
                  <div className="rounded-xl border border-outline bg-surface-container-lowest p-4 shadow-soft-sm">
                    <p className="text-sm font-bold text-on-surface">
                      Pasul 1
                    </p>
                    <p className="mt-1 text-sm text-on-surface-variant">
                      Cere profesorului codul clasei.
                    </p>
                  </div>
                  <div className="rounded-xl border border-outline bg-surface-container-lowest p-4 shadow-soft-sm">
                    <p className="text-sm font-bold text-on-surface">
                      Pasul 2
                    </p>
                    <p className="mt-1 text-sm text-on-surface-variant">
                      Introdu codul și relația cu copilul.
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
