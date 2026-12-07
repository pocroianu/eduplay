'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type {
  TeacherActivitiesStatusFilter,
  TeacherOwnedActivity,
} from '@/features/teacher-activities';
import { Icon } from '@/shared/components/ui/Icon';
import type { IconName } from '@/shared/components/ui/Icon.registry';
import { formatCount } from '@/lib/i18n/plural';
import { Button, Card, LibraryActivityCard, PageHeader, TextLink, ToolbarRow } from '@/shared/components/ui/kit';
import type { LibraryActivityCardTone } from '@/shared/components/ui/kit';
import { ROUTES } from '@/shared/lib/constants';

type OwnedActivitySort = 'newest' | 'oldest' | 'title';

export interface TeacherLibraryContentProps {
  recentActivities: TeacherOwnedActivity[];
  collectionCount: number;
  statusFilter: TeacherActivitiesStatusFilter;
  sortBy: OwnedActivitySort;
  searchQuery: string;
}

const ACTIVITY_TONES: readonly LibraryActivityCardTone[] = ['green', 'blue', 'pink', 'gold', 'purple'];

function buildHref(status: TeacherActivitiesStatusFilter, sort: OwnedActivitySort, query: string) {
  const params = new URLSearchParams();
  const trimmedQuery = query.trim();

  if (status !== 'all') params.set('status', status);
  if (sort !== 'newest') params.set('sort', sort);
  if (trimmedQuery) params.set('q', trimmedQuery);

  const serialized = params.toString();
  return serialized ? `${ROUTES.TEACHER.LIBRARY}?${serialized}` : ROUTES.TEACHER.LIBRARY;
}

type Translate = (key: string, options?: Record<string, unknown>) => string;

function activityMeta(activity: TeacherOwnedActivity, t: Translate) {
  const status = t(`activities.library.mine.status.${activity.status}`);
  if (activity.template === 'free-response') return status;
  return `${status} · ${activity.template}`;
}

function activityAction(activity: TeacherOwnedActivity, t: Translate) {
  if (activity.status === 'published') {
    return {
      href: `${ROUTES.TEACHER.ASSIGNMENT_NEW}?activityId=${activity.id}`,
      label: t('activities.library.mine.assign'),
    };
  }

  if (activity.status === 'draft') {
    return {
      href: ROUTES.TEACHER.ACTIVITY_EDIT(activity.id),
      label: t('activities.library.mine.continue'),
    };
  }

  return null;
}

const UNCOLLECTED_FORMS = {
  one: 'activitate fără colecție',
  few: 'activități fără colecție',
  other: 'de activități fără colecție',
} as const;

function ShortcutTile({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: IconName;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="focus-ring flex min-h-20 items-center gap-4 rounded-xl border border-outline bg-surface-container-lowest p-4 text-on-surface shadow-soft-sm lift-on-hover hover:border-primary hover:bg-primary-wash"
    >
      <span
        aria-hidden="true"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-deep"
      >
        <Icon name={icon} size="lg" weight="bold" />
      </span>
      <span className="min-w-0">
        <span className="block font-headline text-base font-bold leading-tight">{title}</span>
        <span className="mt-1 block text-sm text-on-surface-variant">{description}</span>
      </span>
    </Link>
  );
}

export function TeacherLibraryContent({
  recentActivities,
  collectionCount,
  statusFilter,
  sortBy,
  searchQuery,
}: TeacherLibraryContentProps) {
  const { t } = useTranslation('teacher');
  const [search, setSearch] = useState(searchQuery);
  const listHref = buildHref(statusFilter, sortBy, searchQuery);

  return (
    <div
      data-testid="teacher-library-content"
      className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 text-on-surface sm:px-6 lg:px-10 lg:py-8"
    >
      <PageHeader
        title={t('activities.library.mine.pageTitle')}
        description={t('activities.activitiesOwned.subtitle')}
        actions={
          <Button href={ROUTES.TEACHER.ACTIVITY_CREATE} size="md">
            <Icon name="PlusCircle" size="sm" aria-hidden />
            {t('activities.createActivity')}
          </Button>
        }
      />

      <section aria-label={t('activities.library.mine.contentAria')} className="space-y-6">
        <form action={ROUTES.TEACHER.LIBRARY} role="search">
          <ToolbarRow
            search={{
              'aria-label': t('activities.library.mine.searchAria'),
              placeholder: t('activities.library.mine.searchPlaceholder'),
              value: search,
              onChange: (event) => setSearch(event.target.value),
            }}
          />
          <input type="hidden" name="q" value={search} />
          <input type="hidden" name="status" value={statusFilter === 'all' ? '' : statusFilter} />
          <input type="hidden" name="sort" value={sortBy === 'newest' ? '' : sortBy} />
        </form>

        <div className="grid gap-3 rounded-2xl bg-gold-soft p-4 md:grid-cols-2">
          <ShortcutTile
            href={ROUTES.TEACHER.ACTIVITY_CREATE}
            icon="Lightbulb"
            title={t('activities.library.mine.createTitle')}
            description={t('activities.activitiesOwned.createCardBody')}
          />
          <ShortcutTile
            href={ROUTES.TEACHER.LIBRARIES_EXPLORE}
            icon="MagnifyingGlass"
            title={t('activities.library.mine.exploreTitle')}
            description={t('activities.library.mine.exploreBody')}
          />
        </div>

        <section aria-label={t('activities.library.mine.recentAria')} className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="font-headline text-lg font-bold text-on-surface">
              {t('activities.library.mine.recentTitle')}
            </h2>
            <TextLink href={listHref}>{t('activities.library.mine.viewAllRecent', { count: collectionCount })}</TextLink>
          </div>

          {recentActivities.length > 0 ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(11.5rem,1fr))] gap-4">
              {recentActivities.map((activity, index) => {
                const action = activityAction(activity, t);

                return (
                  <LibraryActivityCard
                    key={activity.id}
                    fluid
                    href={ROUTES.TEACHER.ACTIVITY_EDIT(activity.id)}
                    title={activity.title}
                    creator={t('activities.library.mine.createdByYou')}
                    meta={activityMeta(activity, t)}
                    actionHref={action?.href}
                    actionLabel={action?.label}
                    thumbnailTone={ACTIVITY_TONES[index % ACTIVITY_TONES.length]}
                  />
                );
              })}
            </div>
          ) : (
            <Card className="flex flex-col items-center gap-3 px-6 py-8 text-center">
              <p className="font-headline text-base font-bold text-on-surface">
                {t('activities.library.mine.recentEmptyTitle')}
              </p>
              <p className="max-w-md text-sm text-on-surface-variant">
                {t('activities.library.mine.recentEmptyBody')}
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
                <Button href={ROUTES.TEACHER.ACTIVITY_CREATE} size="sm">
                  <Icon name="PlusCircle" size="sm" aria-hidden />
                  {t('activities.createActivity')}
                </Button>
                <Button href={ROUTES.TEACHER.LIBRARIES_EXPLORE} variant="secondary" size="sm">
                  Explorează biblioteca
                </Button>
              </div>
            </Card>
          )}
        </section>

        <section aria-label={t('activities.library.mine.collectionsAria')} className="space-y-4">
          <h2 className="font-headline text-lg font-bold text-on-surface">
            {t('activities.library.mine.collectionsTitle')}
          </h2>
          <div className="flex flex-col gap-3 rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest p-4 sm:flex-row sm:items-center">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-surface-container text-on-surface-variant"
            >
              <Icon name="Shapes" size="lg" weight="bold" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-headline text-base font-bold text-on-surface">
                {t('activities.library.mine.collectionsSoon')}
              </p>
              <p className="text-sm text-on-surface-variant">
                {t('activities.library.mine.collectionsBody')}
              </p>
            </div>
            <Link
              href={listHref}
              className="focus-ring inline-flex min-h-11 items-center rounded-md text-sm font-semibold text-primary hover:text-primary-deep"
            >
              {formatCount(collectionCount, UNCOLLECTED_FORMS)}
            </Link>
          </div>
        </section>
      </section>
    </div>
  );
}
