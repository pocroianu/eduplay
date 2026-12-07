'use client'

import {
  ActionIcon,
  Avatar,
  Box,
  Button,
  Card,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Title,
} from '@mantine/core'
import Link from 'next/link'
import { useId } from 'react'
import { CATEGORY_CONFIG, type Game } from '@/features/games'
import { useTranslation } from 'react-i18next'
import { formatCount, RO_FORMS } from '@/lib/i18n/plural'
import { Icon } from '@/shared/components/ui/Icon'
import { Button as KitButton, PageHeader, TextLink } from '@/shared/components/ui/kit'
import type { IconName } from '@/shared/components/ui/Icon.registry'
import { ROUTES } from '@/shared/lib/constants'
import classes from './TeacherDashboardContent.module.css'

export interface TeacherDashboardContentProps {
  libraryActivities: Array<Pick<Game, 'id' | 'title' | 'category' | 'target_age_min' | 'target_age_max' | 'estimated_duration'>>
  profile: {
    id: string
    full_name: string
    email: string
    role: string
    avatar_url?: string | null
  }
  stats: {
    studentCount: number
    classCount: number
    gameCount: number
  }
  classes: Array<{
    id: string
    name: string
    grade_level: string | null
    is_active: boolean
  }>
  countByClass: Record<string, number>
  studentSummaries: Array<{
    id: string
    name: string
    avatarUrl: string | null
    className: string | null
    completedGames: number
    inProgressGames: number
    totalGames: number
    averageScore: number
    lastActivityAt: string | null
    focusArea: string
  }>
  recentActivity: Array<{
    id: string
    studentName: string
    studentAvatarUrl: string | null
    gameTitle: string
    timestamp: string | null
    score: number | null
    status: string
  }>
  weeklyActivity: Array<{
    label: string
    count: number
    dateLabel: string
  }>
  subjectSnapshot: Array<{
    label: string
    value: number
    note: string
    color: string
  }>
}

type ActionTone = 'journal' | 'purple'

interface HomeAction {
  href: string
  icon: IconName
  title: string
  subtitle: string
  tone: ActionTone
}


interface TeacherResource {
  href: string
  title: string
  meta: string
  icon: IconName
}

type TeacherClass = TeacherDashboardContentProps['classes'][number]

interface TeacherClassCardProps {
  classItem: TeacherClass
  studentCountLabel: string
}

interface EmptyClassesCardProps {
  title: string
  body: string
  actionLabel: string
}

const paperStyle = {
  backgroundColor: 'var(--color-surface-container-lowest)',
  color: 'var(--color-on-surface)',
} as const

const borderedCardStyle = {
  borderColor: 'var(--color-outline)',
  color: 'var(--color-on-surface)',
  textDecoration: 'none',
} as const

const actionToneChip: Record<ActionTone, { background: string; color: string }> = {
  journal: { background: 'var(--color-success-soft)', color: 'var(--color-success-deep)' },
  purple: { background: 'var(--color-primary-soft)', color: 'var(--color-primary-deep)' },
}

const actionButtonStyles = {
  root: {
    height: 'auto',
    minHeight: 72,
    padding: '14px 16px',
    whiteSpace: 'normal',
    backgroundColor: 'var(--color-surface-container-lowest)',
    color: 'var(--color-on-surface)',
    border: '1px solid var(--color-outline)',
  },
  inner: {
    justifyContent: 'flex-start',
  },
  label: {
    whiteSpace: 'normal',
    textAlign: 'left',
    overflow: 'visible',
    textOverflow: 'clip',
    flex: '1 1 0',
    minWidth: 0,
  },
  section: {
    marginInlineEnd: 14,
  },
} as const

const clampedTitleStyle = {
  display: '-webkit-box',
  overflow: 'hidden',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 2,
} as const


const surfaceInteractiveClassName = `${classes.interactive} ${classes.surfaceInteractive} teacher-home-interactive teacher-home-surface-interactive`
const actionInteractiveClassName = `${classes.interactive} ${classes.actionInteractive} teacher-home-interactive teacher-home-action-interactive`
const inputInteractiveClassName = `${surfaceInteractiveClassName} teacher-home-input-interactive`

function initials(value: string) {
  return (
    value
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toLocaleUpperCase('ro-RO') ?? '')
      .join('') || '?'
  )
}

function TeacherHomePanel({
  label,
  labelledBy,
  children,
}: {
  label?: string
  labelledBy?: string
  children: React.ReactNode
}) {
  return (
    <Paper
      component="section"
      aria-label={label}
      aria-labelledby={labelledBy}
      radius="md"
      p={{ base: 16, sm: 20 }}
      style={paperStyle}
    >
      {children}
    </Paper>
  )
}

function TeacherHomeActionCard({ href, icon, title, subtitle, tone }: HomeAction) {
  return (
    <Button
      component={Link}
      href={href}
      fullWidth
      classNames={{ root: surfaceInteractiveClassName }}
      radius="md"
      variant="default"
      justify="flex-start"
      leftSection={
        <ThemeIcon
          size={44}
          radius="md"
          variant="light"
          bg={actionToneChip[tone].background}
          c={actionToneChip[tone].color}
          aria-hidden="true"
        >
          <Icon name={icon} size={24} weight="fill" aria-hidden />
        </ThemeIcon>
      }
      styles={actionButtonStyles}
    >
      <Stack gap={2} align="flex-start">
        <Text span size="md" fw={700} lh={1.25} c="var(--color-on-surface)">
          {title}
        </Text>
        <Text span size="sm" fw={400} lh={1.35} c="var(--color-on-surface-variant)">
          {subtitle}
        </Text>
      </Stack>
    </Button>
  )
}

function CommunityActivityCard({ activity }: { activity: TeacherDashboardContentProps['libraryActivities'][number] }) {
  const { t } = useTranslation('teacher')
  const { id, title, category, target_age_min, target_age_max, estimated_duration } = activity
  const config = category ? CATEGORY_CONFIG[category] : null
  let meta = t('dashboard.home.library.activity')
  if (target_age_min != null && target_age_max != null) {
    meta = t('dashboard.home.library.ages', { min: target_age_min, max: target_age_max })
  } else if (estimated_duration != null) {
    meta = t('dashboard.home.library.duration', { count: estimated_duration })
  }
  return (
    <Card
      component={Link}
      href={ROUTES.PLAY.ACTIVITY(id)}
      withBorder
      classNames={{ root: surfaceInteractiveClassName }}
      radius="md"
      shadow="xs"
      padding="sm"
      style={{ ...borderedCardStyle, height: '100%' }}
    >
      <Group gap={12} wrap="nowrap" align="center">
        <Box
          aria-hidden="true"
          style={{
            width: 56,
            height: 56,
            flexShrink: 0,
            borderRadius: 'var(--radius-lg)',
            background: config?.bgColor ?? 'var(--color-primary-wash)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: config?.color ?? 'var(--color-primary)',
          }}
        >
          <Icon name={config?.icon ?? 'BookOpen'} size={28} weight="fill" aria-hidden />
        </Box>
        <Box miw={0} style={{ flex: 1 }}>
          <Text size="sm" fw={700} lh={1.25} style={clampedTitleStyle}>
            {title}
          </Text>
          <Text mt={4} size="xs" fw={600} c="var(--color-on-surface-variant)">
            {meta}
          </Text>
        </Box>
      </Group>
    </Card>
  )
}

function TeacherResourceCard({ href, title, meta, icon }: TeacherResource) {
  return (
    <Card
      component={Link}
      href={href}
      withBorder
      classNames={{ root: surfaceInteractiveClassName }}
      radius="md"
      shadow="xs"
      padding={18}
      style={{ ...borderedCardStyle, minHeight: 118 }}
    >
      <Group gap={14} wrap="nowrap" h="100%">
        <ThemeIcon
          size={40}
          radius="md"
          bg="var(--color-primary-wash)"
          c="var(--color-primary-deep)"
          aria-hidden="true"
        >
          <Icon name={icon} size={24} weight="fill" aria-hidden />
        </ThemeIcon>
        <Box miw={0}>
          <Text size="sm" fw={700} c="var(--color-on-surface)" truncate>
            {title}
          </Text>
          <Text mt={4} size="xs" fw={600} c="var(--color-on-surface-variant)">
            {meta}
          </Text>
        </Box>
      </Group>
    </Card>
  )
}

function TeacherClassCard({ classItem, studentCountLabel }: TeacherClassCardProps) {
  const { t } = useTranslation('teacher')

  return (
    <Card
      withBorder
      radius="md"
      shadow="xs"
      padding="md"
      style={{ ...borderedCardStyle, height: '100%' }}
    >
      <Group gap={12} wrap="nowrap" align="center">
        <Avatar
          size={48}
          radius="md"
          bg="var(--color-primary-soft)"
          c="var(--color-primary-deep)"
          fz={18}
          fw={700}
          aria-hidden="true"
        >
          {initials(classItem.name)}
        </Avatar>
        <Box miw={0} style={{ flex: 1 }}>
          <Link
            href={ROUTES.TEACHER.CLASS(classItem.id)}
            className="focus-ring block truncate rounded-sm font-headline text-base font-bold text-on-surface no-underline hover:text-primary-deep hover:underline"
          >
            {classItem.name}
          </Link>
          <Text size="sm" fw={600} c="var(--color-on-surface-variant)">
            {studentCountLabel}
          </Text>
        </Box>
      </Group>
      <Group gap="xs" mt="sm">
        <Link
          href={ROUTES.TEACHER.CLASS(classItem.id)}
          className="focus-ring inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-primary underline-offset-4 hover:text-primary-deep hover:underline"
        >
          {t('dashboard.home.classes.openCta')}
        </Link>
        <Link
          href={ROUTES.TEACHER.CLASS_JOURNAL_NEW(classItem.id)}
          className="focus-ring inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-primary underline-offset-4 hover:text-primary-deep hover:underline"
        >
          {t('dashboard.home.classes.journalCta')}
        </Link>
      </Group>
    </Card>
  )
}

function EmptyClassesCard({ title, body, actionLabel }: EmptyClassesCardProps) {
  return (
    <Paper
      mt="sm"
      radius="md"
      withBorder
      p="xl"
      ta="center"
      bg="var(--color-surface-container-lowest)"
      style={{ borderStyle: 'dashed', borderColor: 'var(--color-outline-variant)' }}
    >
      <Text fw={700} c="var(--color-on-surface)">
        {title}
      </Text>
      <Text mt={4} size="sm" fw={600} c="var(--color-on-surface-variant)">
        {body}
      </Text>
      <Box mt="md">
        <KitButton href={ROUTES.TEACHER.CLASS_NEW} variant="secondary">
          {actionLabel}
        </KitButton>
      </Box>
    </Paper>
  )
}

export function TeacherDashboardContent({
  classes: teacherClasses,
  countByClass,
  libraryActivities,
  stats,
}: TeacherDashboardContentProps) {
  const { t } = useTranslation('teacher')
  const libraryHeadingId = useId()
  const classesHeadingId = useId()
  const resourcesHeadingId = useId()

  const primaryClass = teacherClasses.find((classItem) => classItem.is_active) ?? teacherClasses[0] ?? null
  const postToJournalHref = primaryClass ? ROUTES.TEACHER.CLASS_JOURNAL_NEW(primaryClass.id) : ROUTES.TEACHER.CLASS_NEW
  const classCards = primaryClass
    ? [primaryClass, ...teacherClasses.filter((classItem) => classItem.id !== primaryClass.id)].slice(0, 3)
    : teacherClasses.slice(0, 3)
  const gradeLabel = primaryClass?.grade_level
    ? t(`classes.gradeLevel.${primaryClass.grade_level}`, { defaultValue: primaryClass.name })
    : primaryClass?.name ?? t('dashboard.home.library.gradeFallback')

  const actions: HomeAction[] = [
    {
      href: postToJournalHref,
      icon: 'BookOpen',
      title: t('dashboard.home.actions.postJournal.title'),
      subtitle: t('dashboard.home.actions.postJournal.body'),
      tone: 'journal',
    },
    {
      href: ROUTES.TEACHER.ACTIVITY_CREATE,
      icon: 'Lightbulb',
      title: t('dashboard.home.actions.createActivity.title'),
      subtitle: t('dashboard.home.actions.createActivity.body'),
      tone: 'purple',
    },
    {
      href: ROUTES.TEACHER.ACTIVITY_GENERATE,
      icon: 'Sparkle',
      title: t('dashboard.home.actions.generateActivity.title'),
      subtitle: t('dashboard.home.actions.generateActivity.body'),
      tone: 'purple',
    },
  ]

  const libraryHref = ROUTES.TEACHER.LIBRARIES_EXPLORE

  const resources: TeacherResource[] = [
    {
      href: ROUTES.TEACHER.HELP,
      title: t('dashboard.home.resources.spotlight.title'),
      meta: t('dashboard.home.resources.spotlight.meta'),
      icon: 'PlayCircle',
    },
    {
      href: libraryHref,
      title: t('dashboard.home.resources.learning.title'),
      meta: t('dashboard.home.resources.learning.meta'),
      icon: 'GraduationCap',
    },
    {
      href: ROUTES.TEACHER.ACTIVITIES,
      title: t('dashboard.home.resources.topics.title'),
      meta: t('dashboard.home.resources.topics.meta'),
      icon: 'Calendar',
    },
  ]

  return (
    <Box
      component="div"
      bg="var(--color-surface)"
      c="var(--color-on-surface)"
      className={`${classes.teacherScrollPage} teacher-scroll-page`}
      data-testid="teacher-home"
    >
      <Stack gap={20} className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8" data-testid="teacher-home-column">
        <PageHeader
          title={t('dashboard.home.actions.title')}
          description={t('dashboard.home.actions.description')}
        />

        {/* Juice Anchor 2 warm butter-yellow summary strip with crisp white stat tiles */}
        <section
          aria-label="Rezumat"
          className="grid grid-cols-1 gap-3 rounded-2xl bg-gold-soft p-4 sm:grid-cols-3"
        >
          <div className="rounded-xl bg-surface-container-lowest px-4 py-3.5 shadow-soft-sm">
            <p className="text-xs font-medium text-on-surface-variant">Clase active</p>
            <p className="mt-1 font-headline text-2xl font-bold tabular-nums text-on-surface">
              {stats.classCount}
            </p>
          </div>
          <div className="rounded-xl bg-surface-container-lowest px-4 py-3.5 shadow-soft-sm">
            <p className="text-xs font-medium text-on-surface-variant">Elevi înscriși</p>
            <p className="mt-1 font-headline text-2xl font-bold tabular-nums text-on-surface">
              {stats.studentCount}
            </p>
          </div>
          <div className="rounded-xl bg-surface-container-lowest px-4 py-3.5 shadow-soft-sm">
            <p className="text-xs font-medium text-on-surface-variant">Activități disponibile</p>
            <p className="mt-1 font-headline text-2xl font-bold tabular-nums text-on-surface">
              {stats.gameCount}
            </p>
          </div>
        </section>

        <section aria-label={t('dashboard.home.actions.ariaLabel')}>
          <div className={classes.actionGrid}>
            {actions.map((action) => (
              <TeacherHomeActionCard key={action.href} {...action} />
            ))}
          </div>
        </section>

        <TeacherHomePanel labelledBy={libraryHeadingId}>
          <Box component="form" action={libraryHref} role="search">
            <Stack gap={8}>
              <Title id={libraryHeadingId} order={2} size="h3" lh={1.3} c="var(--color-on-surface)">
                {t('dashboard.home.library.title', { grade: gradeLabel })}
              </Title>
              <TextInput
                id="teacher-home-library-search"
                name="q"
                type="search"
                size="md"
                radius="md"
                aria-label={t('dashboard.home.library.searchPlaceholder')}
                placeholder={t('dashboard.home.library.searchPlaceholder')}
                classNames={{ input: inputInteractiveClassName }}
                rightSectionPointerEvents="all"
                rightSectionWidth={56}
                rightSection={
                  <ActionIcon
                    component="button"
                    classNames={{ root: actionInteractiveClassName }}
                    type="submit"
                    size={44}
                    radius="md"
                    bg="var(--color-purple-dim)"
                    c="var(--color-on-primary)"
                    aria-label={t('dashboard.home.library.searchPlaceholder')}
                  >
                    <Icon name="MagnifyingGlass" size="md" weight="bold" aria-hidden />
                  </ActionIcon>
                }
                styles={{
                  input: {
                    borderColor: 'var(--color-outline-strong)',
                    color: 'var(--color-on-surface)',
                    fontWeight: 600,
                    minHeight: 44,
                  },
                }}
              />
            </Stack>
          </Box>

          <Box mt={24}>
            <Group mb={16} justify="space-between" align="baseline" gap="xs" wrap="nowrap">
              <Title order={2} size="h4" lh={1.3} c="var(--color-on-surface)">
                {t('dashboard.home.library.popularTitle')}
              </Title>
              <TextLink href={libraryHref}>{t('dashboard.home.library.viewAll')}</TextLink>
            </Group>
            {libraryActivities.length > 0 ? (
              <Box style={{ overflowX: 'auto' }}>
                <Group gap={12} wrap="nowrap" pb={4} align="stretch">
                  {libraryActivities.map((activity) => (
                    <Box key={activity.id} w={280} flex="0 0 280px">
                      <CommunityActivityCard activity={activity} />
                    </Box>
                  ))}
                </Group>
              </Box>
            ) : (
              <Text size="sm" c="var(--color-on-surface-variant)">{t('dashboard.home.library.empty')}</Text>
            )}
          </Box>
        </TeacherHomePanel>

        <TeacherHomePanel labelledBy={classesHeadingId}>
          <Title id={classesHeadingId} order={2} size="h3" lh={1.2} c="var(--color-on-surface)">
            {t('dashboard.home.classes.title')}
          </Title>
          {classCards.length > 0 ? (
            <SimpleGrid mt={12} minColWidth={280} spacing={12}>
              {classCards.map((classItem) => (
                <TeacherClassCard
                  key={classItem.id}
                  classItem={classItem}
                  studentCountLabel={formatCount(countByClass[classItem.id] ?? 0, RO_FORMS.student)}
                />
              ))}
            </SimpleGrid>
          ) : (
            <EmptyClassesCard
              title={t('dashboard.home.classes.emptyTitle')}
              body={t('dashboard.home.classes.emptyBody')}
              actionLabel={t('dashboard.home.classes.createClass')}
            />
          )}
        </TeacherHomePanel>

        <TeacherHomePanel labelledBy={resourcesHeadingId}>
          <Group mb={16} justify="space-between" gap="md">
            <Title id={resourcesHeadingId} order={2} size="h3" lh={1.2} c="var(--color-on-surface)">
              {t('dashboard.home.resources.title')}
            </Title>
            <TextLink href={ROUTES.TEACHER.HELP}>{t('dashboard.home.resources.viewAll')}</TextLink>
          </Group>
          <SimpleGrid minColWidth={260} spacing={16}>
            {resources.map((resource) => (
              <TeacherResourceCard key={resource.href} {...resource} />
            ))}
          </SimpleGrid>
        </TeacherHomePanel>
      </Stack>
    </Box>
  )
}
