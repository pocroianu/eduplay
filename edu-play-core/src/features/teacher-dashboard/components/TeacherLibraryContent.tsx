'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Anchor, Badge, Box, Button, Group, Input, Text, UnstyledButton } from '@mantine/core';
import type {
  TeacherActivitiesStatusFilter,
  TeacherOwnedActivity,
} from '@/features/teacher-activities';
import { LibraryActivityCard } from '@/shared/components/ui/kit';
import type { LibraryActivityCardTone } from '@/shared/components/ui/kit';
import { ROUTES } from '@/shared/lib/constants';
import classes from './TeacherDashboardContent.module.css';

type OwnedActivitySort = 'newest' | 'oldest' | 'title';

export interface TeacherLibraryContentProps {
  recentActivities: TeacherOwnedActivity[];
  collectionCount: number;
  statusFilter: TeacherActivitiesStatusFilter;
  sortBy: OwnedActivitySort;
  searchQuery: string;
}

const ACTIVITY_TONES: readonly LibraryActivityCardTone[] = ['green', 'blue', 'pink', 'gold', 'purple'];

const pageStyle = {
  backgroundColor: 'var(--color-surface)',
  color: 'var(--color-on-surface)',
} as const;

const surfaceInteractiveClassName = `${classes.interactive} ${classes.surfaceInteractive} teacher-library-interactive teacher-library-surface-interactive`;
const actionInteractiveClassName = `${classes.interactive} ${classes.actionInteractive} teacher-library-interactive teacher-library-action-interactive`;
const searchSurfaceInteractiveClassName = `${surfaceInteractiveClassName} ${classes.librarySearchSurface}`;
const searchActionInteractiveClassName = `${actionInteractiveClassName} ${classes.librarySearchButton}`;
const collectionRowInteractiveClassName = `${surfaceInteractiveClassName} ${classes.libraryCollectionRow}`;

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

function StaticFilterBadge({ label }: { label: string }) {
  return (
    <Badge
      component="span"
      variant="outline"
      radius="sm"
      className={`${classes.libraryControlSurface} ${classes.libraryStaticFilter}`}
    >
      {label}
    </Badge>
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
  const listHref = buildHref(statusFilter, sortBy, searchQuery);

  return (
    <Box component="div" data-testid="teacher-library-content" className={`${classes.teacherScrollPage} teacher-scroll-page`} style={pageStyle}>
      <Box component="section" aria-label={t('activities.library.mine.contentAria')} className={classes.libraryColumn}>
        <Box component="form" action={ROUTES.TEACHER.LIBRARY} role="search" className={classes.libraryToolbar}>
          <StaticFilterBadge label={t('activities.library.mine.allClasses')} />
          <StaticFilterBadge label={t('activities.library.mine.allSubjects')} />
          <StaticFilterBadge label={t('activities.library.mine.allLanguages')} />
          <Box component="span" className={searchSurfaceInteractiveClassName}>
            <Input
              aria-label={t('activities.library.mine.searchAria')}
              name="q"
              type="search"
              defaultValue={searchQuery}
              placeholder={t('activities.library.mine.searchPlaceholder')}
              variant="unstyled"
              classNames={{ input: classes.librarySearchInput }}
              styles={{ input: { minHeight: 44 } }}
            />
            <input type="hidden" name="status" value={statusFilter === 'all' ? '' : statusFilter} />
            <input type="hidden" name="sort" value={sortBy === 'newest' ? '' : sortBy} />
            <Button type="submit" variant="transparent" className={searchActionInteractiveClassName}>
              {t('activities.library.mine.searchButton')}
            </Button>
          </Box>
        </Box>

        <Box component="section" aria-label={t('activities.library.mine.recentAria')}>
          <Group className={classes.librarySectionHeader} justify="space-between" wrap="nowrap">
            <Text component="h2" className={classes.librarySectionHeading}>
              {t('activities.library.mine.recentTitle')}
            </Text>
            <Anchor component={Link} href={listHref} className={classes.libraryViewAll}>
              {t('activities.library.mine.viewAllRecent', { count: collectionCount })}
            </Anchor>
          </Group>
          <Box className={classes.libraryActivityGrid}>
            <LibraryActivityCard
              href={ROUTES.TEACHER.ACTIVITY_CREATE}
              title={t('activities.library.mine.createTitle')}
              variant="create"
            />
            {recentActivities.map((activity, index) => {
              const action = activityAction(activity, t);

              return (
                <LibraryActivityCard
                  key={activity.id}
                  href={ROUTES.TEACHER.ACTIVITY_EDIT(activity.id)}
                  title={activity.title}
                  creator={t('activities.library.mine.createdByYou')}
                  meta={activityMeta(activity, t)}
                  actionHref={action?.href}
                  actionLabel={action?.label}
                  actionClassName={actionInteractiveClassName}
                  thumbnailTone={ACTIVITY_TONES[index % ACTIVITY_TONES.length]}
                />
              );
            })}
            <LibraryActivityCard
              href={ROUTES.TEACHER.LIBRARIES_EXPLORE}
              title={t('activities.library.mine.exploreTitle')}
              creator={t('activities.library.mine.exploreCreator')}
              variant="ideas"
              thumbnailTone="purple"
            />
          </Box>
        </Box>

        <Box component="section" aria-label={t('activities.library.mine.collectionsAria')} className={classes.libraryCollections}>
          <Text component="h2" className={classes.librarySectionHeading}>
            {t('activities.library.mine.collectionsTitle')}
          </Text>
          <UnstyledButton component={Link} href={listHref} className={collectionRowInteractiveClassName}>
            <Box component="span" className={classes.libraryCollectionCount}>
              {collectionCount}
            </Box>
            <Text component="span">{t('activities.library.mine.uncollected', { count: collectionCount })}</Text>
          </UnstyledButton>
          <Text className="text-sm text-on-surface-variant">{t('activities.library.mine.collectionsSoon')}</Text>
        </Box>
      </Box>
    </Box>
  );
}
