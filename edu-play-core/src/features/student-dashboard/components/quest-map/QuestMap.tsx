'use client'

import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ChunkyButton,
  DuoAvatar,
  type VulpitaMood,
} from '@/shared/components/ui/kit'
import { KidReveal } from '@/shared/components/celebration'
import { ROUTES } from '@/shared/lib/constants/routes'
import { QuestNode } from './QuestNode'
import { QuestConnector } from './QuestPath'
import { StatBubble } from './StatBubble'
import { TodaysLessons } from './TodaysLessons'
import { VulpitaPanel } from './VulpitaPanel'
import type { QuestLesson, QuestNodeState, QuestUnit } from './types'
import { StudentActivitiesLane, type StudentActivityCard } from '../StudentActivitiesLane'

export interface QuestMapProps {
  profile: {
    fullName: string
    firstName: string
    avatarUrl?: string | null
    className?: string | null
    primarySubject?: string | null
  }
  stats: {
    lives: number
    weeklyXp: number
    streak: number
  }
  units: QuestUnit[]
  lessons: QuestLesson[]
  activities?: StudentActivityCard[]
}

function pickMood(units: QuestUnit[], remainingLessons: number): VulpitaMood {
  if (units.length === 0) return 'think'
  if (units.every((unit) => unit.state === 'done')) return 'happy'
  if (remainingLessons === 0) return 'think'
  return 'cheer'
}

const UNIT_LABEL_CLASS: Record<QuestNodeState, string> = {
  active: 'bg-primary-wash text-on-surface',
  done: 'bg-surface-container-lowest text-on-surface',
  upcoming: 'bg-surface-container-lowest text-on-surface',
  locked: 'bg-surface-container text-on-surface-muted',
}

const GUIDANCE_PILL_CLASS: Record<QuestNodeState, string> = {
  active: 'bg-primary text-on-primary',
  done: 'bg-success-soft text-success-deep',
  upcoming: 'bg-primary-soft text-primary-deep',
  locked: 'bg-surface-container-high text-on-surface-muted',
}

function QuestUnitRow({
  unit,
  index,
  showLockHint,
  isLast,
}: {
  unit: QuestUnit
  index: number
  showLockHint: boolean
  isLast: boolean
}) {
  const { t } = useTranslation('student')
  const isEven = index % 2 === 0
  const stateLabel = t(`questMap.node.stateLabel.${unit.state}`)
  const stateGuidance = t(`questMap.node.guidance.${unit.state}`)
  const ariaLabel = t('questMap.node.ariaLabel', {
    label: unit.label,
    state: stateLabel,
  })

  return (
    <li className="relative flex min-h-[104px] items-center">
      {isLast ? null : <QuestConnector fromLeft={isEven} state={unit.state} />}
      <KidReveal index={index} className="relative z-10 w-full">
        <div
          className="flex items-center gap-3"
          style={{
            paddingLeft: isEven ? '1.5rem' : 'calc(1.5rem + var(--quest-shift))',
          }}
        >
          <span className="flex w-24 shrink-0 justify-center">
            <QuestNode
              state={unit.state}
              color={unit.nodeColor}
              href={unit.href}
              ariaLabel={ariaLabel}
            />
          </span>
          <div
            className={`clay min-w-0 max-w-[15.5rem] px-4 py-2.5 font-headline text-[18px] font-bold tracking-tight ${UNIT_LABEL_CLASS[unit.state]}`}
          >
            <span className="block">{unit.label}</span>
            {unit.state !== 'locked' && unit.total > 0 ? (
              <div className="mt-1.5 flex items-center gap-2">
                <div
                  className="h-2 flex-1 overflow-hidden rounded-full bg-surface-container-high"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((unit.progress / unit.total) * 100))}%`,
                    }}
                  />
                </div>
                <span className="font-body text-sm font-bold tabular-nums text-on-surface-variant">
                  {unit.progress}/{unit.total}
                </span>
              </div>
            ) : null}
            {unit.state !== 'locked' || showLockHint ? (
              <span
                className={`mt-1.5 inline-flex rounded-full px-2.5 py-0.5 font-body text-[18px] font-bold leading-tight ${GUIDANCE_PILL_CLASS[unit.state]}`}
              >
                {stateGuidance}
              </span>
            ) : null}
          </div>
        </div>
      </KidReveal>
    </li>
  )
}

export function QuestMap({ profile, stats, units, lessons, activities = [] }: QuestMapProps) {
  const { t } = useTranslation('student')

  const remainingLessons = lessons.filter((lesson) => !lesson.done).length
  const firstLockedIndex = units.findIndex((unit) => unit.state === 'locked')
  const mood = pickMood(units, remainingLessons)
  const levelStep = 200
  const currentLevel = Math.floor(Math.max(0, stats.weeklyXp) / levelStep) + 1
  const xpInLevel = Math.max(0, stats.weeklyXp) % levelStep
  const levelProgressPct = Math.round((xpInLevel / levelStep) * 100)
  const spotlightUnit =
    units.find((unit) => unit.state === 'active') ??
    units.find((unit) => unit.state === 'upcoming') ??
    null
  const subtitle = profile.className
    ? t('questMap.subtitle', {
        className: profile.className,
        subject: profile.primarySubject ?? t('questMap.subjectFallback'),
      })
    : t('questMap.subtitleNoClass')

  return (
    <div
      data-mode="kid"
      className="grid min-h-screen w-full grid-cols-1 bg-surface-kid font-body text-on-surface lg:grid-cols-[1.5fr_380px]"
    >
      <section
        aria-labelledby="quest-map-heading"
        className="relative overflow-y-auto px-5 py-5 md:px-8 md:py-6"
      >
        <header className="relative mb-6 overflow-hidden rounded-2xl bg-gold p-5 text-on-gold md:p-6">
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
            <div className="flex min-w-[min(100%,20rem)] flex-1 items-center gap-3.5">
              <DuoAvatar name={profile.fullName} size={56} ring="var(--color-surface-container-lowest)" />
              <div>
                <h1 id="quest-map-heading" className="font-headline text-[28px] font-bold leading-tight tracking-tight text-on-surface">
                  {t('questMap.greeting', { name: profile.firstName })}
                </h1>
                <p className="text-[18px] font-medium text-on-surface">
                  {subtitle}
                </p>
              </div>
            </div>
            <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:flex-wrap">
              <StatBubble
                tone="coral"
                glyph="heart"
                big={stats.lives}
                small={t('questMap.stats.lives', { count: stats.lives })}
                ariaLabel={`${stats.lives} ${t('questMap.stats.lives', {
                  count: stats.lives,
                })}`}
              />
              <StatBubble
                tone="gold"
                glyph="xp"
                big={stats.weeklyXp}
                small={t('questMap.stats.weeklyXp')}
                ariaLabel={`${stats.weeklyXp} ${t('questMap.stats.weeklyXp')}`}
              />
              <StatBubble
                tone="coral"
                glyph="flame"
                big={stats.streak}
                small={t('questMap.stats.streak', { count: stats.streak })}
                ariaLabel={`${stats.streak} ${t('questMap.stats.streak', {
                  count: stats.streak,
                })}`}
              />
            </div>
          </div>
          <div className="relative z-10 mt-4 max-w-md rounded-xl bg-surface-container-lowest/85 px-4 py-2.5">
            <div className="flex items-center justify-between gap-2 text-[18px] font-bold leading-tight text-on-surface">
              <span>Nivel {currentLevel}</span>
              <span className="tabular-nums text-on-surface-variant">
                {xpInLevel} / {levelStep} XP
              </span>
            </div>
            <div
              className="mt-2 h-3 w-full overflow-hidden rounded-full bg-surface-container"
              role="progressbar"
              aria-label={`Progres nivel ${currentLevel}`}
              aria-valuenow={xpInLevel}
              aria-valuemin={0}
              aria-valuemax={levelStep}
            >
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${Math.max(6, levelProgressPct)}%` }}
              />
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/juice/landing/character-jump.webp"
            alt=""
            aria-hidden="true"
            width={110}
            height={156}
            className="pointer-events-none absolute -bottom-3 right-4 hidden opacity-90 xl:block"
          />
        </header>

        <div className="relative rounded-2xl bg-surface-container p-4 md:p-6">
          <ol
            className="relative flex flex-col gap-[var(--quest-row-gap)] [--quest-shift:min(14%,3rem)] md:ml-[8%] md:[--quest-shift:min(26%,11rem)]"
            style={
              {
                '--quest-row-gap': '8px',
              } as CSSProperties
            }
          >
            {units.map((unit, index) => (
              <QuestUnitRow
                key={unit.id}
                unit={unit}
                index={index}
                showLockHint={index === firstLockedIndex}
                isLast={index === units.length - 1}
              />
            ))}
          </ol>
        </div>
      </section>

      <aside
        aria-label="Vulpița și lecțiile de azi"
        className="clay m-5 flex flex-col gap-4 self-start bg-surface-container-lowest px-5 py-5 lg:sticky lg:top-5 lg:ml-0"
      >
        <VulpitaPanel mood={mood} remainingLessons={remainingLessons} />

        {spotlightUnit ? (
          <div className="rounded-2xl border border-outline bg-surface-container px-4 py-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-sm font-bold text-on-gold">
                Misiunea activă
              </span>
              {spotlightUnit.total > 0 ? (
                <span className="text-sm font-bold tabular-nums text-on-surface-variant">
                  {spotlightUnit.progress}/{spotlightUnit.total} pași
                </span>
              ) : null}
            </div>
            <p className="mt-1.5 font-headline text-[18px] font-bold text-on-surface">
              {spotlightUnit.label}
            </p>
            {spotlightUnit.total > 0 ? (
              <div
                className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-surface-container-lowest"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((spotlightUnit.progress / spotlightUnit.total) * 100))}%`,
                  }}
                />
              </div>
            ) : null}
          </div>
        ) : null}

        <div>
          <ChunkyButton
            href={spotlightUnit?.href ?? ROUTES.STUDENT.ACTIVITIES}
            variant="green"
            size="lg"
            full
            icon="Play"
          >
            {t('questMap.actions.playNow')}
          </ChunkyButton>
        </div>

        <TodaysLessons lessons={lessons} emptyHref={ROUTES.STUDENT.ACTIVITIES} />
        <StudentActivitiesLane activities={activities} />

      </aside>
    </div>
  )
}
