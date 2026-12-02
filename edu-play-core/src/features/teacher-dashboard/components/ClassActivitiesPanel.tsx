'use client'

import { useState, useTransition } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'

import { formatDateLong, formatDateShort } from '@/lib/i18n/formatters'
import { Icon } from '@/shared/components/ui/Icon'
import type { IconName } from '@/shared/components/ui/Icon.registry'
import { ActionMenu, Button, Card, FilterChipGroup, Pill, useToast } from '@/shared/components/ui/kit'
import { ROUTES } from '@/shared/lib/constants'

import {
  archiveAssignment,
  archivePathAssignment,
  unarchiveAssignment,
  unarchivePathAssignment,
} from '../actions/assignment-actions'

import {
  bucharestDayKey,
  countByFilter,
  filterActivityCards,
  groupCardsByDay,
  isOverdue,
  type ActivityStats,
  type ClassActivityCard,
  type ClassActivityFilter,
} from '../queries/class-activity-stats'

interface Segment {
  key: string
  label: string
  count: number
  className: string
}

function segmentsFor(stats: ActivityStats, t: (key: string) => string): Segment[] {
  switch (stats.kind) {
    case 'free-response':
      return [
        { key: 'approved', label: t('classes.detail.activities.stat.approved'), count: stats.approved, className: 'bg-success' },
        { key: 'submitted', label: t('classes.detail.activities.stat.toReview'), count: stats.submitted, className: 'bg-error' },
        { key: 'needsRevision', label: t('classes.detail.activities.stat.needsRevision'), count: stats.needsRevision, className: 'bg-gold' },
        { key: 'inProgress', label: t('classes.detail.activities.stat.inProgress'), count: stats.inProgress, className: 'bg-primary-soft' },
        { key: 'notStarted', label: t('classes.detail.activities.stat.notStarted'), count: stats.notStarted, className: 'bg-surface-container-high' },
      ]
    case 'game':
      return [
        { key: 'completed', label: t('classes.detail.activities.stat.completed'), count: stats.completed, className: 'bg-success' },
        { key: 'inProgress', label: t('classes.detail.activities.stat.inProgress'), count: stats.inProgress, className: 'bg-gold' },
        { key: 'notStarted', label: t('classes.detail.activities.stat.notStarted'), count: stats.notStarted, className: 'bg-surface-container-high' },
      ]
    case 'path':
      return []
  }
}

function SegmentedBar({ segments, ariaLabel }: { segments: Segment[]; ariaLabel: string }) {
  const total = segments.reduce((sum, segment) => sum + segment.count, 0)
  return (
    <div>
      <div role="img" aria-label={ariaLabel} className="flex h-2 w-full overflow-hidden rounded-full bg-surface-container-high">
        {total > 0
          ? segments.filter((segment) => segment.count > 0).map((segment) => (
              <span key={segment.key} className={segment.className} style={{ width: `${(segment.count / total) * 100}%` }} />
            ))
          : null}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-on-surface-variant">
        {segments.filter((segment) => segment.count > 0).map((segment) => (
          <li key={segment.key} className="flex items-center gap-1.5">
            <span aria-hidden className={`size-2 rounded-full ${segment.className}`} />
            {segment.count} {segment.label}
          </li>
        ))}
      </ul>
    </div>
  )
}

const KIND_TILE: Record<ClassActivityCard['kind'], { icon: IconName; className: string }> = {
  'free-response': { icon: 'PencilSimple', className: 'bg-primary-soft text-primary-deep' },
  game: { icon: 'GameController', className: 'bg-surface-container-high text-on-surface-variant' },
  path: { icon: 'MapTrifold', className: 'bg-surface-container text-primary-deep' },
}

function ActivityThumbnail({ card }: { card: ClassActivityCard }) {
  const tile = KIND_TILE[card.kind]
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const showImage = card.thumbnailUrl && card.thumbnailUrl !== failedUrl
  return (
    <div
      aria-hidden
      className={`relative flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-md md:w-[150px] ${tile.className}`}
    >
      {showImage ? (
        <Image
          src={card.thumbnailUrl as string}
          alt=""
          fill
          sizes="150px"
          unoptimized
          className="object-cover"
          onError={() => setFailedUrl(card.thumbnailUrl ?? null)}
        />
      ) : (
        <Icon name={tile.icon} size="xl" />
      )}
    </div>
  )
}

function ActivityCardItem({
  card,
  classId,
  overdue,
  pending,
  onToggleArchive,
}: {
  card: ClassActivityCard
  classId: string
  overdue: boolean
  pending: boolean
  onToggleArchive: (card: ClassActivityCard) => void
}) {
  const { t } = useTranslation('teacher')
  const archived = Boolean(card.archivedAt)
  const { stats } = card

  const segments = segmentsFor(stats, t)
  const summary = segments.filter((s) => s.count > 0).map((s) => `${s.count} ${s.label}`).join(', ')

  const kindLabel = {
    'free-response': t('classes.detail.activities.kind.freeResponse'),
    game: t('classes.detail.activities.kind.game'),
    path: t('classes.detail.activities.kind.path'),
  }[card.kind]
  const targetLabel = card.targetsWholeClass
    ? t('classes.detail.activities.target.wholeClass')
    : t(card.targetCount === 1 ? 'classes.detail.activities.target.studentsOne' : 'classes.detail.activities.target.studentsOther', { count: card.targetCount })

  const meta = [targetLabel]
  if (stats.kind === 'game' && stats.meanScore !== null) {
    meta.push(t('classes.detail.activities.meanScore', { score: stats.meanScore }))
  }
  if (stats.kind === 'path') {
    meta.push(t(stats.totalSteps === 1 ? 'classes.detail.activities.pathStepsOne' : 'classes.detail.activities.pathStepsOther', { count: stats.totalSteps }))
  }

  const action = card.reviewCount > 0
    ? {
        label: t(card.reviewCount === 1 ? 'classes.detail.activities.action.reviewOne' : 'classes.detail.activities.action.reviewOther', { count: card.reviewCount }),
        href: `${ROUTES.TEACHER.CLASS_REVIEW(classId)}?assignment=${card.refId}`,
        primary: true,
      }
    : {
        label: t('classes.detail.activities.action.results'),
        href: card.kind === 'path' ? ROUTES.TEACHER.CLASS_PATH_PROGRESS(classId, card.refId) : ROUTES.TEACHER.ASSIGNMENT(card.refId),
        primary: false,
      }

  return (
    <li>
      <Card padding="md" aria-busy={pending || undefined} className={pending ? 'opacity-60' : undefined}>
        {/* Mantine Card forces flex-direction: column, so the row lives in an inner div. */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <ActivityThumbnail card={card} />
          <div className="min-w-0 flex-1 space-y-2 text-left">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-headline text-lg font-bold text-on-surface">{card.title}</h3>
              <Pill tone={card.kind === 'free-response' ? 'lime' : card.kind === 'path' ? 'sun' : 'neutral'}>{kindLabel}</Pill>
            </div>
            <p className="text-sm font-semibold text-on-surface-variant">{meta.join(' · ')}</p>
            {stats.kind === 'path' ? (
              <div>
                <div
                  role="img"
                  aria-label={t('classes.detail.activities.pathProgressAria', { percent: stats.meanProgress })}
                  className="h-2 w-full overflow-hidden rounded-full bg-surface-container-high"
                >
                  <span className="block h-full bg-primary" style={{ width: `${stats.meanProgress}%` }} />
                </div>
                <p className="mt-2 text-xs font-bold text-on-surface-variant">
                  {t('classes.detail.activities.pathProgress', { percent: stats.meanProgress })}
                </p>
              </div>
            ) : (
              <SegmentedBar segments={segments} ariaLabel={summary || t('classes.detail.activities.stat.noneAssigned')} />
            )}
          </div>
          <div className="flex shrink-0 flex-col items-stretch gap-2 md:w-[170px] md:items-end">
            <div className="flex items-center gap-2 md:justify-end">
              {overdue ? <Pill tone="neutral">{t('classes.detail.activities.overdue')}</Pill> : null}
              <p className="text-xs font-bold text-on-surface-variant">
                {card.dueDate
                  ? t('classes.detail.activities.due', { date: formatDateShort(card.dueDate) })
                  : t('classes.detail.activities.noDue')}
              </p>
              <ActionMenu
                triggerLabel={t('classes.detail.activities.menu.label', { title: card.title })}
                triggerSize={36}
                items={[
                  {
                    key: 'archive',
                    icon: 'Archive',
                    label: archived ? t('classes.detail.activities.menu.unarchive') : t('classes.detail.activities.menu.archive'),
                    disabled: pending,
                    onSelect: () => onToggleArchive(card),
                  },
                ]}
              />
            </div>
            <Button href={action.href} variant={action.primary ? 'primary' : 'secondary'} size="md" className="min-h-11 justify-center">
              {action.label}
            </Button>
          </div>
        </div>
      </Card>
    </li>
  )
}

export function ClassActivitiesPanel({
  classId,
  cards: serverCards,
  now,
}: {
  classId: string
  cards: ClassActivityCard[]
  /** Injected for deterministic rendering/tests. */
  now?: Date
}) {
  const { t } = useTranslation('teacher')
  const { toast } = useToast()
  const [, startTransition] = useTransition()
  const [filter, setFilter] = useState<ClassActivityFilter>('active')
  // Optimistic archive state keyed by card id; null = unarchived.
  const [archivedOverrides, setArchivedOverrides] = useState<Record<string, string | null>>({})
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(new Set())
  const cards = serverCards.map((card) =>
    card.id in archivedOverrides ? { ...card, archivedAt: archivedOverrides[card.id] } : card,
  )

  function setPending(id: string, on: boolean) {
    setPendingIds((current) => {
      const next = new Set(current)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  }

  function toggleArchive(card: ClassActivityCard) {
    const wasArchived = Boolean(card.archivedAt)
    const id = card.id
    const assignmentId = card.assignmentId ?? card.refId
    const action = card.kind === 'path'
      ? (wasArchived ? unarchivePathAssignment : archivePathAssignment)
      : (wasArchived ? unarchiveAssignment : archiveAssignment)
    setArchivedOverrides((current) => ({ ...current, [id]: wasArchived ? null : new Date().toISOString() }))
    setPending(id, true)
    startTransition(async () => {
      const result = await action({ assignmentId, classId })
      setPending(id, false)
      if (result.success) {
        toast({
          variant: 'success',
          message: t(wasArchived ? 'classes.detail.activities.toast.unarchived' : 'classes.detail.activities.toast.archived', { title: card.title }),
        })
      } else {
        setArchivedOverrides((current) => ({ ...current, [id]: wasArchived ? (card.archivedAt ?? null) : null }))
        toast({ variant: 'error', message: result.error ?? t('classes.detail.activities.toast.error') })
      }
    })
  }
  const reference = now ?? new Date()
  const assignHref = `${ROUTES.TEACHER.ACTIVITIES}?classId=${classId}`

  if (cards.length === 0) {
    return (
      <section aria-labelledby="class-activities-title" className="space-y-4">
        <h2 id="class-activities-title" className="font-headline text-xl font-bold text-on-surface">
          {t('classes.detail.activities.title')}
        </h2>
        <Card padding="lg" className="flex flex-col items-start gap-4">
          <p className="text-sm font-semibold text-on-surface-variant">{t('classes.detail.activities.empty')}</p>
          <Button href={assignHref} className="min-h-11">
            <Icon name="Plus" size="sm" aria-hidden />
            {t('classes.detail.activities.assign')}
          </Button>
        </Card>
      </section>
    )
  }

  const counts = countByFilter(cards, reference)
  const filterOrder: ClassActivityFilter[] = ['active', 'dueThisWeek', 'needsReview', 'archived']
  const items = filterOrder.map((value) => {
    const label = t(`classes.detail.activities.filter.${value}`)
    return { value, label, count: counts[value], ariaLabel: `${label}, ${counts[value]}` }
  })
  const visible = filterActivityCards(cards, filter, reference)
  const groups = groupCardsByDay(visible)
  const todayKey = bucharestDayKey(reference)
  const yesterdayKey = bucharestDayKey(new Date(reference.getTime() - 24 * 60 * 60 * 1000))

  function dayLabel(dayKey: string, sample: string) {
    if (dayKey === todayKey) return `${t('classes.detail.activities.today')}, ${formatDateLong(sample)}`
    if (dayKey === yesterdayKey) return `${t('classes.detail.activities.yesterday')}, ${formatDateLong(sample)}`
    return formatDateLong(sample)
  }

  return (
    <section aria-labelledby="class-activities-title" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="class-activities-title" className="font-headline text-xl font-bold text-on-surface">
          {t('classes.detail.activities.title')}
        </h2>
        <Button href={assignHref} className="min-h-11">
          <Icon name="Plus" size="sm" aria-hidden />
          {t('classes.detail.activities.assign')}
        </Button>
      </div>
      <FilterChipGroup
        items={items}
        value={filter}
        onChange={(value) => setFilter(value as ClassActivityFilter)}
        ariaLabel={t('classes.detail.activities.filter.ariaLabel')}
        size="lg"
        radius="md"
        gap="sm"
      />
      {groups.length === 0 ? (
        <p className="rounded-md border border-outline-variant bg-surface-container-lowest p-4 text-sm font-semibold text-on-surface-variant">
          {t(filter === 'archived' ? 'classes.detail.activities.filterEmptyArchived' : 'classes.detail.activities.filterEmpty')}
        </p>
      ) : (
        groups.map((group) => (
          <div key={group.dayKey} className="space-y-3">
            <h3 className="text-sm font-bold text-on-surface-variant">{dayLabel(group.dayKey, group.cards[0].createdAt)}</h3>
            <ul className="space-y-3">
              {group.cards.map((card) => (
                <ActivityCardItem
                  key={card.id}
                  card={card}
                  classId={classId}
                  overdue={isOverdue(card, reference)}
                  pending={pendingIds.has(card.id)}
                  onToggleArchive={toggleArchive}
                />
              ))}
            </ul>
          </div>
        ))
      )}
      <Link href={ROUTES.TEACHER.ASSIGNMENTS} className="inline-flex min-h-11 items-center font-semibold text-primary hover:text-primary-dim">
        {t('classes.detail.activities.viewAssignments')}
      </Link>
    </section>
  )
}
