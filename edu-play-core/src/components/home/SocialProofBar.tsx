'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pause, Play } from '@phosphor-icons/react'
import { Icon } from '@/shared/components/ui/Icon'
import type { IconName } from '@/shared/components/ui/Icon.registry'
import { Marquee } from '@/shared/components/ui/shadcn/marquee'
import { Reveal } from './Reveal'

const proofItems = [
  { key: 'ro', icon: 'MapPin' as IconName },
  { key: 'euHosting', icon: 'HardDrives' as IconName },
  { key: 'noAds', icon: 'Prohibit' as IconName },
  { key: 'diacritics', icon: 'BookOpen' as IconName },
] as const

const subjects = [
  { key: 'colors', icon: 'Palette' as IconName },
  { key: 'numbers', icon: 'Calculator' as IconName },
  { key: 'animals', icon: 'PawPrint' as IconName },
  { key: 'letters', icon: 'TextAa' as IconName },
] as const

/**
 * Trust facts and subjects as two slow marquees. Pausable (button, hover and
 * keyboard focus) and static under reduced motion, per WCAG 2.2.2.
 */
export function SocialProofBar() {
  const { t } = useTranslation('landing')
  const [paused, setPaused] = useState(false)

  return (
    <section className="bg-surface-container-lowest" aria-labelledby="social-proof-heading">
      <Reveal className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <h2 id="social-proof-heading" className="font-headline text-2xl font-bold leading-tight text-primary-deep">
              <span>{t('socialProof.headline')}</span>{' '}
              <span className="text-on-surface">{t('socialProof.title')}</span>
            </h2>
          </div>
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => setPaused((value) => !value)}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-outline bg-surface-container-lowest px-4 text-sm font-semibold text-on-surface hover:bg-surface-hover focus-ring"
          >
            {paused ? <Play weight="fill" size={16} aria-hidden /> : <Pause weight="fill" size={16} aria-hidden />}
            {paused ? t('socialProof.play') : t('socialProof.pause')}
          </button>
        </div>

        <div
          className="mt-6 space-y-3 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
        >
          <Marquee paused={paused} className="[--duration:45s]" data-testid="landing-trust-marquee">
            {proofItems.map((item) => (
              <Chip key={item.key} icon={item.icon} tone="bg-primary-soft text-primary-deep">
                {t(`socialProof.stickers.${item.key}.label`)}
              </Chip>
            ))}
          </Marquee>
          <Marquee reverse paused={paused} className="[--duration:55s]" aria-label={t('socialProof.subjectsLabel')}>
            {subjects.map((item) => (
              <Chip key={item.key} icon={item.icon} tone="bg-gold-soft text-gold-deep">
                {t(`hero.subjects.${item.key}`)}
              </Chip>
            ))}
          </Marquee>
        </div>
      </Reveal>
    </section>
  )
}

function Chip({ icon, tone, children }: { icon: IconName; tone: string; children: string }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-base font-semibold ${tone}`}>
      <Icon name={icon} weight="fill" size="sm" aria-hidden />
      {children}
    </span>
  )
}
