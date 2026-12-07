'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'motion/react'
import { Icon } from '@/shared/components/ui/Icon';
import { DashboardShell } from '@/shared/components/ui/kit'
import {
  AnimatedNumber,
  KidReveal,
  useNewlyEarned,
  useRewardConfetti,
} from '@/shared/components/celebration'
import { SparklesText } from '@/shared/components/ui/shadcn/sparkles-text'
import { getCategoryConfig, type GameCategory, type GameWithProgress } from '@/features/games'
import { STUDENT_NAV_ITEMS } from '@/features/student-dashboard/config'
import { formatAgeBand, type AgeBand } from '@/shared/lib/utils/age'
import { ROUTES } from '@/shared/lib/constants'
import {
  fadeInUp,
  staggerContainer,
  staggerItem,
} from '@/config/animations'
import { formatCount, RO_FORMS } from '@/lib/i18n/plural'

interface StudentRewardsContentProps {
  profile: {
    full_name: string
    avatar_url?: string | null
  }
  ageBand?: AgeBand
  games: GameWithProgress[]
}

function getFirstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || 'Explorator'
}

function getActivityTimestamp(game: GameWithProgress): string | null {
  return game.progress?.last_played_at ?? game.progress?.completed_at ?? null
}

function formatStreak(games: GameWithProgress[]): number {
  const activeDays = new Set<string>()
  for (const game of games) {
    const timestamp = getActivityTimestamp(game)
    if (!timestamp) continue
    const date = new Date(timestamp)
    activeDays.add(
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
    )
  }

  if (activeDays.size === 0) return 0

  const orderedDays = Array.from(activeDays).sort().reverse()
  const today = new Date()
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const yesterday = new Date(today.getTime() - 86_400_000)
  const yesterdayKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`

  if (orderedDays[0] !== todayKey && orderedDays[0] !== yesterdayKey) {
    return 0
  }

  let streak = 0
  let cursor = new Date(`${orderedDays[0]}T00:00:00`)
  while (true) {
    const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`
    if (!activeDays.has(key)) break
    streak += 1
    cursor = new Date(cursor.getTime() - 86_400_000)
  }

  return streak
}

const SPARKLE_COLORS = { first: 'var(--color-gold)', second: 'var(--color-accent)' }
const NEWEST_STICKER_KEY = 'eduplay:newest-sticker'

export function StudentRewardsContent({ profile, ageBand, games }: StudentRewardsContentProps) {
  const reduceMotion = useReducedMotion()
  const firstName = getFirstName(profile.full_name)
  const stageLabel = formatAgeBand(ageBand)

  const sortedGames = [...games].sort((left, right) => {
    const leftTime = getActivityTimestamp(left)
    const rightTime = getActivityTimestamp(right)
    return (rightTime ? new Date(rightTime).getTime() : 0) - (leftTime ? new Date(leftTime).getTime() : 0)
  })

  const completedGames = sortedGames.filter((game) => game.progress?.status === 'completed')
  const totalStars = completedGames.reduce((sum, game) => {
    const score = game.progress?.score ?? 0
    if (score >= 90) return sum + 3
    if (score >= 70) return sum + 2
    if (score >= 50) return sum + 1
    return sum
  }, 0)

  const streak = formatStreak(sortedGames)
  const featuredGame = completedGames[0] ?? sortedGames[0] ?? null
  const completionPercent = sortedGames.length > 0 ? Math.round((completedGames.length / sortedGames.length) * 100) : 0
  const unlockedCategories = Array.from(
    new Set(
      completedGames
        .map((game) => game.category)
        .filter((category): category is GameCategory => Boolean(category)),
    ),
  )

  const stickerCards = completedGames.slice(0, ageBand === '3-6' ? 6 : 8).map((game, index) => {
    const category = getCategoryConfig(game.category)
    const score = game.progress?.score ?? 0
    const stars = score >= 90 ? 3 : score >= 70 ? 2 : score >= 50 ? 1 : 0
    return {
      id: game.id,
      title: game.title,
      category,
      score,
      stars,
      icon: category.icon,
      isNewlyUnlocked: index === 0,
    }
  })

  const newestStickerId = stickerCards[0]?.id ?? null
  const hasNewSticker = useNewlyEarned(NEWEST_STICKER_KEY, newestStickerId)
  useRewardConfetti(hasNewSticker)

  const maxSlots = ageBand === '3-6' ? 6 : Math.min(12, Math.max(6, Math.ceil((completedGames.length + 2) / 3) * 3))
  const shellSlots = Array.from({ length: maxSlots }).map((_, index) => {
    const card = stickerCards[index]
    return card
      ? { kind: 'unlocked' as const, ...card }
      : { kind: 'locked' as const, index }
  })

  const [selectedSlotIndex, setSelectedSlotIndex] = useState(0)
  const selectedSlot = shellSlots[selectedSlotIndex] ?? shellSlots[0]
  const albumPercent =
    shellSlots.length > 0 ? Math.round((completedGames.length / shellSlots.length) * 100) : 0

  return (
    <DashboardShell
      variant="student"
      profile={{
        full_name: profile.full_name,
        avatar_url: profile.avatar_url,
        subtitle: `Colecția ta ${stageLabel}`,
      }}
      navItems={STUDENT_NAV_ITEMS}
      levelLabel={stageLabel}
      topBar={{ showLogo: true }}
      contentClassName="max-w-6xl"
    >
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="flex flex-col gap-6"
      >
        <motion.section variants={fadeInUp}>
          <div className="relative overflow-hidden rounded-2xl bg-gold p-5 text-on-gold md:p-6">
            <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <p className="text-[18px] font-bold text-on-surface">
                    Premiile mele
                  </p>
                  <span className="inline-flex items-center rounded-full bg-surface-container-lowest px-3.5 py-1 font-headline text-base font-bold tabular-nums text-on-surface">
                    {formatCount(completedGames.length, RO_FORMS.sticker)}
                  </span>
                </div>
                <h1 className="mt-1.5 font-headline text-3xl font-bold leading-tight text-on-surface">
                  Colecționează stickere și deblochează surprize
                </h1>
                <p className="mt-1.5 max-w-2xl text-[18px] font-medium text-on-surface">
                  Fiecare joc finalizat adaugă un sticker în albumul tău.
                </p>
                <div className="mt-4 max-w-md rounded-xl bg-surface-container-lowest/90 px-4 py-2.5">
                  <div className="flex items-center justify-between gap-2 text-[18px] font-bold leading-tight text-on-surface">
                    <span>Albumul clasei</span>
                    <span className="tabular-nums text-on-surface-variant">
                      {completedGames.length} / {shellSlots.length} ({albumPercent}%)
                    </span>
                  </div>
                  <div
                    className="mt-2 h-3 w-full overflow-hidden rounded-full bg-surface-container"
                    role="progressbar"
                    aria-label="Progres album stickere"
                    aria-valuenow={completedGames.length}
                    aria-valuemin={0}
                    aria-valuemax={shellSlots.length}
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${Math.max(8, albumPercent)}%` }}
                    />
                  </div>
                </div>
              </div>
              <span
                aria-hidden="true"
                className="clay hidden h-32 w-32 shrink-0 items-center justify-center rounded-full bg-surface-container-lowest p-2 shadow-soft lg:flex"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/mascot/pufi-trophy.webp"
                  alt=""
                  width={120}
                  height={120}
                  className="h-full w-full rounded-full object-contain"
                />
              </span>
            </div>
          </div>
        </motion.section>

        <motion.section variants={staggerItem}>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {([
              { icon: 'Diamond', label: 'Stickere', value: completedGames.length },
              { icon: 'Star', label: 'Stele', value: totalStars },
              { icon: 'Sparkle', label: 'Categorii', value: unlockedCategories.length },
              { icon: 'Fire', label: 'Seria', value: streak },
            ] as const).map((stat) => (
              <div key={stat.label} className="clay flex min-h-16 items-center gap-3 bg-surface-container-lowest p-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-deep" aria-hidden="true">
                  <Icon name={stat.icon} size={22} />
                </span>
                <div className="min-w-0">
                  <p className="text-base font-medium text-on-surface-variant">{stat.label}</p>
                  <p className="truncate font-headline text-3xl font-bold tabular-nums text-on-surface">
                    <AnimatedNumber value={stat.value} />
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.section variants={fadeInUp}>
          <div className="clay bg-surface-container-lowest p-5 md:p-6">
            <div className="flex justify-between items-center mb-4 gap-3 flex-wrap">
              <div>
                <h2 className="font-headline text-2xl font-bold text-on-surface">Albumul de stickere</h2>
                <p className="text-on-surface-variant text-lg">
                  Fiecare joc terminat deblochează un sticker nou. Locurile goale se umplu pe măsură ce joci.
                </p>
              </div>
              <Link
                href={ROUTES.STUDENT.ACTIVITIES}
                className="clay clay-press inline-flex min-h-16 items-center gap-2 rounded-full bg-primary-soft px-5 text-[18px] font-bold text-primary-deep focus-ring"
              >
                Joacă din nou
                <Icon name="RocketLaunch" size={18} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div className="grid auto-rows-fr grid-cols-2 gap-4 md:grid-cols-3">
                {shellSlots.map((slot, index) => {
                  const isSelected = selectedSlotIndex === index
                  return slot.kind === 'unlocked' ? (
                    <KidReveal key={slot.id} index={index} className="h-full">
                      <button
                        type="button"
                        onClick={() => setSelectedSlotIndex(index)}
                        aria-pressed={isSelected}
                        aria-label={`Sticker deblocat · ${slot.category.label} · ${slot.title} · ${slot.score}% · ${slot.stars} ${
                          slot.stars === 1 ? 'stea' : 'stele'
                        }`}
                        className={`clay clay-press focus-ring flex h-full min-h-[196px] w-full flex-col items-center justify-center p-4 text-center transition-colors ${
                          isSelected
                            ? 'border-primary bg-primary-wash'
                            : 'bg-surface-container-lowest'
                        }`}
                      >
                        <div
                          className="mx-auto mb-2.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-soft"
                          aria-hidden="true"
                        >
                          <Icon name={slot.icon} size={28} weight="fill" style={{ color: slot.category.color }} aria-hidden />
                        </div>
                        <div className="mb-1.5 inline-block rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-on-primary">
                          {slot.isNewlyUnlocked && hasNewSticker && !reduceMotion ? (
                            <SparklesText
                              className="text-xs font-bold"
                              colors={SPARKLE_COLORS}
                              sparklesCount={6}
                            >
                              Sticker nou
                            </SparklesText>
                          ) : slot.isNewlyUnlocked ? (
                            'Sticker nou'
                          ) : (
                            'Sticker'
                          )}
                        </div>
                        <p className="font-headline text-base font-bold leading-snug text-on-surface line-clamp-2">{slot.title}</p>
                        <div className="mt-2 flex items-center justify-center gap-1" aria-hidden="true">
                          {Array.from({ length: 3 }).map((_, starIndex) => (
                            <Icon
                              key={`${slot.id}-${starIndex}`}
                              name="Star"
                              weight="fill"
                              size={15}
                              className={starIndex < slot.stars ? 'text-gold-deep' : 'text-outline'}
                            />
                          ))}
                        </div>
                        <p className="mt-1 text-sm font-bold tabular-nums text-on-surface-variant">
                          {slot.score}%
                        </p>
                      </button>
                    </KidReveal>
                  ) : (
                    <button
                      key={`locked-${index}`}
                      type="button"
                      onClick={() => setSelectedSlotIndex(index)}
                      aria-pressed={isSelected}
                      aria-label={`Sticker încă neobținut ${index + 1}`}
                      className={`focus-ring flex h-full min-h-[196px] flex-col items-center justify-center gap-2 rounded-clay border-[2px] border-dashed p-4 transition-colors ${
                        isSelected
                          ? 'border-primary bg-primary-wash'
                          : 'border-outline-strong bg-surface-container hover:border-primary'
                      }`}
                    >
                      <span
                        className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-container-lowest text-on-surface-variant"
                        aria-hidden="true"
                      >
                        <Icon name="Lock" size={22} aria-hidden />
                      </span>
                      <span className="text-sm font-bold text-on-surface-variant">
                        Slot #{index + 1}
                      </span>
                      <span className="text-xs font-medium text-on-surface-muted">
                        Blocat
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Interactive Sticker Inspector */}
              {selectedSlot ? (
                <aside
                  aria-label="Detalii sticker selectat"
                  className="clay flex flex-col justify-between gap-4 self-start bg-surface-container-lowest p-5 lg:sticky lg:top-5"
                >
                  {selectedSlot.kind === 'unlocked' ? (
                    <>
                      <div className="rounded-2xl bg-gold-soft p-4">
                        <span className="inline-block rounded-full bg-surface-container-lowest px-3 py-1 text-xs font-bold text-on-surface">
                          {selectedSlot.category.label}
                        </span>
                        <h3 className="mt-2 font-headline text-2xl font-bold text-on-surface">
                          {selectedSlot.title}
                        </h3>
                        <p className="mt-1.5 text-base leading-relaxed text-on-surface-variant">
                          Sticker câștigat în colecția ta! Rejoacă pentru un scor și mai mare.
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-surface-container px-3.5 py-3">
                          <p className="text-xs font-semibold text-on-surface-variant">Scor maxim</p>
                          <p className="mt-1 font-headline text-2xl font-bold tabular-nums text-on-surface">
                            {selectedSlot.score}%
                          </p>
                        </div>
                        <div className="rounded-xl bg-surface-container px-3.5 py-3">
                          <p className="text-xs font-semibold text-on-surface-variant">Stele</p>
                          <p className="mt-1 flex items-center gap-1.5 font-headline text-2xl font-bold tabular-nums text-on-surface">
                            <span>{selectedSlot.stars} / 3</span>
                            <Icon name="Star" weight="fill" size={18} className="text-gold-deep" aria-hidden />
                          </p>
                        </div>
                      </div>
                      <Link
                        href={ROUTES.PLAY.ACTIVITY(selectedSlot.id)}
                        className="clay clay-press focus-ring inline-flex min-h-16 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 font-headline text-[18px] font-bold text-on-primary hover:bg-primary-dim"
                      >
                        <Icon name="Play" weight="fill" size={18} />
                        Rejoacă jocul
                      </Link>
                    </>
                  ) : (
                    <>
                      <div className="rounded-2xl bg-surface-container p-4">
                        <span className="inline-block rounded-full bg-surface-container-lowest px-3 py-1 text-xs font-bold text-on-surface-variant">
                          Loc liber #{selectedSlot.index + 1}
                        </span>
                        <h3 className="mt-2 font-headline text-2xl font-bold text-on-surface">
                          Sticker surpriză
                        </h3>
                        <p className="mt-1.5 text-base leading-relaxed text-on-surface-variant">
                          Finalizează un joc nou din lista de aventuri ca să deblochezi acest sticker.
                        </p>
                      </div>
                      <Link
                        href={ROUTES.STUDENT.ACTIVITIES}
                        className="clay clay-press focus-ring inline-flex min-h-16 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 font-headline text-[18px] font-bold text-on-primary hover:bg-primary-dim"
                      >
                        <Icon name="RocketLaunch" size={18} />
                        Alege un joc nou
                      </Link>
                    </>
                  )}
                </aside>
              ) : null}
            </div>
          </div>
        </motion.section>

        <motion.section variants={staggerItem}>
          <div className="clay flex flex-col gap-4 bg-surface-container-lowest p-5 md:flex-row md:items-center md:justify-between md:p-6">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-block rounded-full bg-primary-soft px-3 py-1 text-sm font-bold text-primary-deep">
                  Progresul tău
                </span>
                <span className="text-sm font-bold tabular-nums text-on-surface-variant">
                  {completionPercent}% din jocurile disponibile
                </span>
              </div>
              <h3 className="mt-2 font-headline text-xl font-bold text-on-surface">
                {firstName}, ai {formatCount(completedGames.length, RO_FORMS.gameFinished)} și {totalStars}{' '}
                {totalStars === 1 ? 'stea' : 'stele'}
              </h3>
              <p className="mt-1 text-base text-on-surface-variant">
                {featuredGame
                  ? `Continuă aventura din harta ta — „${featuredGame.title}” te așteaptă.`
                  : 'Alege un joc de pe hartă pentru a câștiga primul sticker.'}
              </p>
            </div>
            <Link
              href={ROUTES.STUDENT.PROGRESS}
              className="clay clay-press inline-flex min-h-16 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-6 font-headline text-[18px] font-bold text-on-primary hover:bg-primary-dim focus-ring"
            >
              <Icon name="MapPin" size={20} />
              Vezi harta
            </Link>
          </div>
        </motion.section>
      </motion.div>
    </DashboardShell>
  )
}
