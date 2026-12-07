'use client'

import { useState } from 'react'
import { motion } from 'motion/react'
import { Icon } from '@/shared/components/ui/Icon';
import {
  Button,
  Card,
  EmptyState,
  FilterSelect,
  PageHeader,
  StatBlock,
} from '@/shared/components/ui/kit'
import { staggerContainer, staggerItem } from '@/config/animations'
import { ROUTES } from '@/shared/lib/constants'
import {
  getCategoryConfig,
  type CategoryConfig,
  type Game,
  type GameProgress,
  type GameStatus,
  type GameWithProgress,
} from '../types'
import { formatCount, RO_FORMS } from '@/lib/i18n/plural'

interface ChildProgress {
  id: string
  name: string
  avatarUrl?: string | null
  gamesWithProgress: GameWithProgress[]
}

interface ParentGamesPageContentProps {
  childProgress: ChildProgress[]
  catalogGames?: Game[]
}

export function ParentGamesPageContent({
  childProgress,
  catalogGames = [],
}: ParentGamesPageContentProps) {
  const [selectedChildId, setSelectedChildId] = useState<string>(
    childProgress[0]?.id || ''
  )

  const selectedChild = childProgress.find((c) => c.id === selectedChildId)
  const childGamesWithProgress = selectedChild?.gamesWithProgress || []
  const progressByGameId = new Map(
    childGamesWithProgress.map((game) => [game.id, game.progress] as const),
  )
  const gamesWithProgress = catalogGames.length === 0
    ? childGamesWithProgress
    : catalogGames.map((game) => ({
        ...game,
        progress: progressByGameId.get(game.id) ?? null,
      }))

  // Calculate stats
  const completedGames = gamesWithProgress.filter(
    (g) => g.progress?.status === 'completed'
  ).length
  const inProgressGames = gamesWithProgress.filter(
    (g) => g.progress?.status === 'in_progress'
  ).length
  const totalPlayTime = gamesWithProgress.reduce(
    (sum, g) => sum + (g.progress?.time_spent || 0),
    0
  )
  const gamesWithNumericScores = gamesWithProgress.filter(
    (g) => typeof g.progress?.score === 'number'
  )
  const averageScore =
    gamesWithNumericScores.length > 0
      ? Math.round(
          gamesWithNumericScores.reduce(
            (sum, g) => sum + (g.progress?.score ?? 0),
            0
          ) / gamesWithNumericScores.length
        )
      : 0

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    if (hours > 0) return `${hours}h ${mins}m`
    return `${mins}m`
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Progresul la jocuri"
        description="Urmărește progresul copilului tău și joacă orice activitate din bibliotecă"
        actions={
          childProgress.length > 1 ? (
            <FilterSelect
              ariaLabel="Selectează copilul"
              className="w-full md:w-64"
              width="100%"
              value={selectedChildId}
              onChange={setSelectedChildId}
              options={childProgress.map((child) => ({
                value: child.id,
                label: child.name,
              }))}
              size="sm"
              radius="md"
            />
          ) : null
        }
      />

      {selectedChild ? (
        <section aria-label={selectedChild.name} className="flex flex-col gap-3">
          <p className="text-sm text-on-surface-variant">
            <span className="font-bold text-on-surface">{selectedChild.name}</span>
            {' · '}
            {formatCount(gamesWithProgress.length, RO_FORMS.game)}{' '}
            {gamesWithProgress.length === 1 ? 'disponibil' : 'disponibile'}
          </p>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatBlock label="Completate" value={completedGames} icon="Trophy" variant="primary" className="h-full" />
            <StatBlock label="În progres" value={inProgressGames} icon="GameController" variant="primary" className="h-full" />
            <StatBlock label="Timp jucat" value={formatTime(totalPlayTime)} icon="Clock" variant="primary" className="h-full" />
            <StatBlock label="Scor mediu" value={`${averageScore}%`} icon="Star" variant="secondary" className="h-full" />
          </div>
        </section>
      ) : null}

      {gamesWithProgress.length === 0 ? (
        <Card>
          <EmptyState
            icon="GameController"
            title="Nu există jocuri disponibile"
            description="Jocurile vor apărea aici când sunt publicate în bibliotecă."
            className="py-10"
          />
        </Card>
      ) : (
        <motion.div
          className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          variants={staggerContainer}
          initial="initial"
          animate="animate"
        >
          {gamesWithProgress.map((game, index) => (
            <ParentGameCard key={game.id} game={game} index={index} />
          ))}
        </motion.div>
      )}
    </div>
  )
}

interface ParentGameCardProps {
  game: GameWithProgress
  index: number
}

interface StatusView {
  label: string
  className: string
}

const STATUS_VIEW: Record<GameStatus, StatusView> = {
  completed: {
    label: 'Completat',
    className: 'bg-primary-soft text-primary-deep',
  },
  in_progress: {
    label: 'În progres',
    className: 'bg-blue-soft text-blue-deep',
  },
  not_started: {
    label: 'Neînceput',
    className: 'bg-surface-container text-on-surface',
  },
}

function getStatusView(progress: GameProgress | null): StatusView {
  return STATUS_VIEW[progress?.status ?? 'not_started']
}

function hasStarted(progress: GameProgress | null): progress is GameProgress {
  return Boolean(progress && progress.status !== 'not_started')
}

interface ParentGameCardHeaderProps {
  categoryConfig: CategoryConfig
  status: StatusView
}

function ParentGameCardHeader({
  categoryConfig,
  status,
}: ParentGameCardHeaderProps) {
  return (
    <div
      className="h-20 flex items-center justify-center relative"
      style={{ backgroundColor: categoryConfig.bgColor }}
    >
      <Icon
        name={categoryConfig.icon}
        size={40}
        weight="fill"
        style={{ color: categoryConfig.color }}
        aria-hidden
      />

      <span className={`absolute top-2 right-2 text-xs px-2 py-0.5 rounded font-medium ${status.className}`}>
        {status.label}
      </span>
    </div>
  )
}

interface GameCategoryRowProps {
  categoryConfig: CategoryConfig
  difficultyLevel: number | null
}

function GameCategoryRow({
  categoryConfig,
  difficultyLevel,
}: GameCategoryRowProps) {
  const filledStars = difficultyLevel ?? 1

  return (
    <div className="flex items-center gap-2 mb-3 text-xs">
      <span className={`px-2 py-0.5 rounded font-medium ${categoryConfig.badgeClass}`}>
        {categoryConfig.label}
      </span>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }, (_, index) => (
          <Icon
            key={index}
            name="Star"
            size={10}
            weight={index < filledStars ? 'fill' : 'regular'}
            className={
              index < filledStars ? 'text-gold-container' : 'text-outline-variant'
            }
          />
        ))}
      </div>
    </div>
  )
}

interface ProgressScoreProps {
  score: number | null
}

function ProgressScore({ score }: ProgressScoreProps) {
  if (score === null) {
    return null
  }

  return (
    <div className="flex justify-between items-center mb-2">
      <span className="text-xs text-on-surface-variant">Scor</span>
      <span className="font-bold text-on-surface">
        {score}%
      </span>
    </div>
  )
}

function CompletedProgressBar({ status }: { status: GameStatus }) {
  if (status !== 'completed') {
    return null
  }

  return (
    <div className="h-2 bg-surface-container rounded-full overflow-hidden mb-2">
      <div className="h-full bg-primary rounded-full w-full" />
    </div>
  )
}

function ProgressStats({ progress }: { progress: GameProgress }) {
  return (
    <div className="flex justify-between items-center text-xs text-on-surface-variant">
      {progress.time_spent ? (
        <div className="flex items-center gap-1">
          <Icon name="Clock" size={12} />
          <span>{Math.floor(progress.time_spent / 60)}m jucat</span>
        </div>
      ) : null}
      {progress.attempts ? <span>{formatCount(progress.attempts, RO_FORMS.attempt)}</span> : null}
    </div>
  )
}

interface GameProgressDetailsProps {
  progress: GameProgress | null
}

function GameProgressDetails({
  progress,
}: GameProgressDetailsProps) {
  if (!hasStarted(progress)) {
    return (
      <p className="text-sm text-on-surface-variant">
        Încă nu a jucat acest joc
      </p>
    )
  }

  return (
    <div>
      <ProgressScore score={progress.score} />
      <CompletedProgressBar status={progress.status} />
      <ProgressStats progress={progress} />
    </div>
  )
}

function ParentGameLaunchButton({ game }: { game: GameWithProgress }) {
  return (
    <Button
      href={game.launchHref ?? ROUTES.PLAY.ACTIVITY(game.id)}
      fullWidth
      className="mt-4 gap-2"
    >
      Joacă
      <Icon name="Play" size={16} weight="fill" aria-hidden />
    </Button>
  )
}

function ParentGameCard({ game, index }: ParentGameCardProps) {
  const categoryConfig = getCategoryConfig(game.category)
  const status = getStatusView(game.progress)

  return (
    <motion.div
      variants={staggerItem}
      custom={index}
      className="flex h-full flex-col overflow-hidden rounded-xl border border-outline bg-surface-container-lowest shadow-soft-sm"
    >
      <ParentGameCardHeader categoryConfig={categoryConfig} status={status} />

      <div className="flex flex-1 flex-col p-4">
        <p className="mb-2 truncate text-sm font-bold text-on-surface">
          {game.title}
        </p>

        <GameCategoryRow
          categoryConfig={categoryConfig}
          difficultyLevel={game.difficulty_level}
        />
        <GameProgressDetails
          progress={game.progress}
        />
        <div className="mt-auto">
          <ParentGameLaunchButton game={game} />
        </div>
      </div>
    </motion.div>
  )
}
