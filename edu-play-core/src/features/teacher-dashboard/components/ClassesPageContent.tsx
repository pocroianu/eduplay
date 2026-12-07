'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/components/ui/Icon'
import { Button, Card, EmptyState, PageHeader, Pill, ToolbarRow } from '@/shared/components/ui/kit'
import { formatCount, RO_FORMS } from '@/lib/i18n/plural'
import { ROUTES } from '@/shared/lib/constants'
import classes from './ClassesPageContent.module.css'

type FilterKey = 'all' | 'active' | 'archived'

interface ClassItem {
  id: string
  name: string
  description: string | null
  grade_level: string | null
  school_year: string | null
  is_active: boolean
}

interface ClassesPageContentProps {
  profile: {
    id: string
    full_name: string
    email: string
    role: string
    avatar_url?: string | null
  }
  classes: ClassItem[]
  countByClass: Record<string, number>
}

export function ClassesPageContent({ classes, countByClass }: ClassesPageContentProps) {
  const { t } = useTranslation('teacher')
  const reduceMotion = useReducedMotion()
  const [filter, setFilter] = useState<FilterKey>('all')
  const [search, setSearch] = useState('')

  const filters = useMemo(
    () => [
      { key: 'all' as const, label: t('classes.filters.all') },
      { key: 'active' as const, label: t('classes.filters.active') },
      { key: 'archived' as const, label: t('classes.filters.archived') },
    ],
    [t],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()

    return classes.filter((cls) => {
      if (filter === 'active' && !cls.is_active) return false
      if (filter === 'archived' && cls.is_active) return false
      if (!q) return true

      return (
        cls.name.toLowerCase().includes(q) ||
        (cls.description?.toLowerCase().includes(q) ?? false)
      )
    })
  }, [classes, filter, search])

  const hasAnyClass = classes.length > 0
  const hasFiltered = filtered.length > 0

  const filterCounts = useMemo(
    () => ({
      all: classes.length,
      active: classes.filter((cls) => cls.is_active).length,
      archived: classes.filter((cls) => !cls.is_active).length,
    }),
    [classes],
  )
  const totalStudents = useMemo(
    () => classes.reduce((sum, cls) => sum + (countByClass[cls.id] ?? 0), 0),
    [classes, countByClass],
  )

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-6 text-on-surface sm:px-6 lg:px-10 lg:py-8">
      <PageHeader
        title={t('classes.header.title')}
        description={t('classes.header.subtitle')}
        actions={
          <Button href={ROUTES.TEACHER.CLASS_NEW} size="md">
            <Icon name="Plus" size="sm" weight="bold" aria-hidden />
            {t('classes.header.newClassCta')}
          </Button>
        }
      />

      {hasAnyClass ? (
        <section
          aria-label="Rezumat clase"
          className="grid grid-cols-1 gap-3 rounded-2xl bg-gold-soft p-4 sm:grid-cols-3"
        >
          <div className="rounded-xl bg-surface-container-lowest px-4 py-3.5 shadow-soft-sm">
            <p className="text-xs font-medium text-on-surface-variant">Total clase</p>
            <p className="mt-1 font-headline text-2xl font-bold tabular-nums text-on-surface">
              {filterCounts.all}
            </p>
          </div>
          <div className="rounded-xl bg-surface-container-lowest px-4 py-3.5 shadow-soft-sm">
            <p className="text-xs font-medium text-on-surface-variant">Clase active</p>
            <p className="mt-1 font-headline text-2xl font-bold tabular-nums text-on-surface">
              {filterCounts.active}
            </p>
          </div>
          <div className="rounded-xl bg-surface-container-lowest px-4 py-3.5 shadow-soft-sm">
            <p className="text-xs font-medium text-on-surface-variant">Elevi înscriși</p>
            <p className="mt-1 font-headline text-2xl font-bold tabular-nums text-on-surface">
              {totalStudents}
            </p>
          </div>
        </section>
      ) : null}

      <div className="space-y-5">
        {hasAnyClass ? (
          <>
            <ToolbarRow
              filters={filters.map((option) => ({ ...option, count: filterCounts[option.key] }))}
              activeFilterKey={filter}
              onFilterChange={setFilter}
              search={{
                'aria-label': t('classes.search.ariaLabel'),
                placeholder: t('classes.search.placeholder'),
                value: search,
                onChange: (event) => setSearch(event.target.value),
              }}
            />

            {hasFiltered ? (
              <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-2 xl:grid-cols-3">
                {filtered.map((cls, i) => (
                  <ClassCard
                    key={cls.id}
                    cls={cls}
                    studentCount={countByClass[cls.id] || 0}
                    reduceMotion={reduceMotion ?? false}
                    index={i}
                  />
                ))}
              </ul>
            ) : (
              <Card className="p-0">
                <EmptyState
                  icon="MagnifyingGlass"
                  title={t('classes.empty.noResults.title')}
                  description={t('classes.empty.noResults.description')}
                  action={
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSearch('')
                        setFilter('all')
                      }}
                    >
                      {t('classes.empty.noResults.resetCta')}
                    </Button>
                  }
                />
              </Card>
            )}
          </>
        ) : (
          <Card className="p-0">
            <EmptyState
              icon="Users"
              title={t('classes.empty.noClasses.title')}
              description={t('classes.empty.noClasses.description')}
              action={
                <Button href={ROUTES.TEACHER.CLASS_NEW} size="md">
                  <Icon name="Plus" size="sm" weight="bold" aria-hidden />
                  {t('classes.empty.noClasses.cta')}
                </Button>
              }
            />
          </Card>
        )}
      </div>
    </div>
  )
}

interface ClassCardProps {
  cls: ClassItem
  studentCount: number
  reduceMotion: boolean
  index: number
}

function ClassCard({ cls, studentCount, reduceMotion, index }: ClassCardProps) {
  const { t } = useTranslation('teacher')
  const studentText = formatCount(studentCount, RO_FORMS.student)
  const initials =
    cls.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toLocaleUpperCase('ro-RO') ?? '')
      .join('') || '?'
  const gradeLabel =
    cls.grade_level
      ? t(`classes.gradeLevel.${cls.grade_level}`, { defaultValue: cls.grade_level })
      : cls.grade_level

  return (
    <motion.li
      className="list-none"
      initial={reduceMotion ? undefined : { opacity: 0, y: 16 }}
      animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.05, ease: 'easeOut' }}
    >
      <Link
        href={ROUTES.TEACHER.CLASS(cls.id)}
        aria-label={t('classes.card.openClass', { name: cls.name })}
        className={classes.classCardLink}
      >
        <Card className="h-full p-4 transition-all hover:border-primary hover:shadow-soft">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold-soft font-headline text-base font-bold text-on-gold"
            >
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-headline text-base font-bold leading-tight text-on-surface">
                {cls.name}
              </h3>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant">
                <Icon name="Users" size="sm" weight="bold" aria-hidden />
                <span>{studentText}</span>
              </p>
            </div>
            <Pill tone={cls.is_active ? 'lime' : 'cream'}>
              {cls.is_active ? t('classes.card.statusActive') : t('classes.card.statusArchived')}
            </Pill>
          </div>

          <div className="mt-3 flex min-w-0 items-center justify-between gap-2 border-t border-outline-variant pt-3">
            <div className="flex min-w-0 items-center gap-2">
              {gradeLabel ? <Pill tone="sky">{gradeLabel}</Pill> : null}
              {cls.description ? (
                <p className="min-w-0 truncate text-sm text-on-surface-variant">{cls.description}</p>
              ) : null}
            </div>
            <Icon name="CaretRight" size="sm" className="shrink-0 text-on-surface-variant" aria-hidden />
          </div>
        </Card>
      </Link>
    </motion.li>
  )
}
