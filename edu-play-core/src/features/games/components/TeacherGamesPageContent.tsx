'use client'

import { useDeferredValue, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/components/ui/Icon'
import { formatCount } from '@/lib/i18n/plural'
import {
  Button as KitButton,
  FilterChipGroup,
  FilterSelect,
  PageHeader,
  ToolbarRow,
  type FilterChipOption,
} from '@/shared/components/ui/kit'
import { ROUTES } from '@/shared/lib/constants'
import { TeacherGameCard } from './TeacherGameCard'
import { ALL_CATEGORIES, getCategoryConfig, type Game, type GameCategory } from '../types'

const ACTIVITIES_PER_PAGE = 8

interface TeacherGamesPageContentProps {
  games: Game[]
  searchQuery?: string
  showHeader?: boolean
}

const FEATURED_LIMIT = 3

const SHOWN_FORMS = { one: 'activitate afișată', few: 'activități afișate', other: 'de activități afișate' } as const

const SORT_OPTIONS = [
  { value: 'newest', labelKey: 'activities.sort.newest' },
  { value: 'difficulty', labelKey: 'activities.sort.difficulty' },
  { value: 'age', labelKey: 'activities.sort.age' },
] as const


export function TeacherGamesPageContent({
  games,
  searchQuery = '',
  showHeader = true,
}: TeacherGamesPageContentProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { t } = useTranslation('teacher')
  const [selectedCategory, setSelectedCategory] = useState<GameCategory | 'all'>('all')
  const [sortBy, setSortBy] = useState('newest')
  const [search, setSearch] = useState(searchQuery)
  const [visibleCount, setVisibleCount] = useState(ACTIVITIES_PER_PAGE)
  const deferredSearch = useDeferredValue(search)

  const filteredGames = useMemo(() => {
    let result = games
    const query = deferredSearch.trim().toLowerCase()

    if (query) {
      result = result.filter(
        (game) =>
          game.title.toLowerCase().includes(query) ||
          game.description?.toLowerCase().includes(query) ||
          game.category?.toLowerCase().includes(query),
      )
    }

    if (selectedCategory !== 'all') {
      result = result.filter((game) => game.category === selectedCategory)
    }

    return [...result].sort((a, b) => {
      switch (sortBy) {
        case 'difficulty':
          return (a.difficulty_level ?? 0) - (b.difficulty_level ?? 0)
        case 'age':
          return (a.target_age_min ?? 0) - (b.target_age_min ?? 0)
        case 'newest':
        default:
          return new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime()
      }
    })
  }, [games, deferredSearch, selectedCategory, sortBy])

  const visibleGames = filteredGames.slice(0, visibleCount)
  const hasMore = visibleCount < filteredGames.length
  const categoryCounts = useMemo(() => {
    const counts = new Map<GameCategory, number>()

    for (const category of ALL_CATEGORIES) {
      counts.set(category, 0)
    }

    for (const game of games) {
      if (game.category) {
        counts.set(game.category, (counts.get(game.category) ?? 0) + 1)
      }
    }

    return counts
  }, [games])

  const categoryOptions = useMemo<FilterChipOption[]>(
    () => [
      {
        value: 'all',
        label: t('activities.library.allSubjects'),
        count: games.length,
      },
      ...ALL_CATEGORIES.map((category) => {
        const item = getCategoryConfig(category)

        return {
          value: category,
          label: t(`activities.filters.categories.${category}`),
          count: categoryCounts.get(category) ?? 0,
          icon: item.icon,
        }
      }),
    ],
    [categoryCounts, games.length, t],
  )

  const handleCategoryChange = (category: GameCategory | 'all') => {
    setSelectedCategory(category)
    setVisibleCount(ACTIVITIES_PER_PAGE)
  }

  const handleSortChange = (sort: string) => {
    setSortBy(sort)
    setVisibleCount(ACTIVITIES_PER_PAGE)
  }

  const handleSearchChange = (value: string) => {
    setSearch(value)
    setVisibleCount(ACTIVITIES_PER_PAGE)
  }

  const handleAssign = (activityId: string) => {
    const params = new URLSearchParams()
    params.set('activityId', activityId)

    const assignTo = searchParams.get('assignTo')
    const studentId = searchParams.get('studentId')
    const classId = searchParams.get('classId')

    if (assignTo) params.set('assignTo', assignTo)
    if (studentId) params.set('studentId', studentId)
    if (classId) params.set('classId', classId)

    router.push(`${ROUTES.TEACHER.ASSIGNMENT_NEW}?${params.toString()}`)
  }

  const featuredGames = filteredGames.slice(0, FEATURED_LIMIT)
  const publicGames = visibleGames.filter((game) => !featuredGames.some((featured) => featured.id === game.id))

  return (
    <div className="mx-auto max-w-[1440px] space-y-7">
      {showHeader ? (
        <PageHeader
          title={t('activities.title')}
          description={t('activities.availableCount', { count: games.length })}
          actions={
            <KitButton href={ROUTES.TEACHER.ACTIVITY_CREATE} variant="primary" size="md">
              <Icon name="PlusCircle" size="sm" aria-hidden />
              {t('activities.createActivity')}
            </KitButton>
          }
        />
      ) : null}

      <section className="space-y-6" aria-labelledby="library-explore-heading">
        <h2 id="library-explore-heading" className="sr-only">
          {t('activities.library.exploreTitle')}
        </h2>
        <div className="space-y-4">
          <ToolbarRow
            search={{
              'aria-label': t('activities.search.label'),
              placeholder: t('activities.library.searchPlaceholder'),
              value: search,
              onChange: (event) => handleSearchChange(event.target.value),
            }}
            trailing={
              <FilterSelect
                ariaLabel={t('activities.sort.label')}
                icon="ArrowsDownUp"
                value={sortBy}
                onChange={handleSortChange}
                options={SORT_OPTIONS.map((option) => ({
                  value: option.value,
                  label: t(option.labelKey),
                }))}
                size="sm"
                radius="md"
                width={176}
              />
            }
          />

          <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 md:mx-0 md:overflow-visible md:px-0 md:pb-0">
            <FilterChipGroup
              ariaLabel={t('activities.filters.categoriesLabel')}
              className="max-md:!flex-nowrap max-md:[&>*]:shrink-0 max-md:[&>*]:whitespace-nowrap"
              items={categoryOptions}
              onChange={(category) => handleCategoryChange(category as GameCategory | 'all')}
              radius="xl"
              size="sm"
              value={selectedCategory}
            />
          </div>

          <p role="status" className="text-sm font-medium text-on-surface-variant">
            {formatCount(filteredGames.length, SHOWN_FORMS)}
          </p>
        </div>

        {filteredGames.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-outline-variant bg-surface-container-lowest py-16 text-center">
            <Icon name="BookOpen" size={64} className="mb-4 text-outline-variant" />
            <h3 className="mb-2 text-lg font-semibold text-on-surface-variant">
              {games.length === 0
                ? t('activities.empty.noActivities')
                : t('activities.empty.noResults')}
            </h3>
            <p className="text-on-surface-variant">
              {games.length === 0
                ? t('activities.empty.noActivitiesBody')
                : t('activities.empty.noResultsBody')}
            </p>
          </div>
        ) : (
          <>
            {featuredGames.length > 0 ? (
              <section className="flex flex-col gap-4" aria-labelledby="featured-library-heading">
                <h2 id="featured-library-heading" className="font-headline text-lg font-bold text-on-surface">
                  {t('activities.library.recommendedTitle')}
                </h2>
                <div className="grid gap-4 md:grid-cols-3">
                  {featuredGames.map((game) => (
                    <TeacherGameCard key={game.id} game={game} onAssign={handleAssign} featured />
                  ))}
                </div>
              </section>
            ) : null}

            {publicGames.length > 0 ? (
              <section className="flex flex-col gap-4" aria-labelledby="public-library-heading">
                <h2 id="public-library-heading" className="font-headline text-lg font-bold text-on-surface">
                  {t('activities.library.popularTitle')}
                </h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {publicGames.map((game) => (
                    <TeacherGameCard key={game.id} game={game} onAssign={handleAssign} />
                  ))}
                </div>
              </section>
            ) : null}
          </>
        )}
      </section>

      {hasMore && (
        <div className="flex justify-center py-10">
          <KitButton
            variant="secondary"
            size="md"
            onClick={() => setVisibleCount((prev) => prev + ACTIVITIES_PER_PAGE)}
          >
            {t('activities.loadMore')}
            <Icon name="CaretDoubleDown" size="sm" aria-hidden />
          </KitButton>
        </div>
      )}
    </div>
  )
}
