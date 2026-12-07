'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/components/ui/Icon'
import type { IconName } from '@/shared/components/ui/Icon.registry'
import { ROUTES } from '@/shared/lib/constants'
import { LandingSection, SectionTitle } from './LandingSection'

type Key = 'teachers' | 'students' | 'families' | 'schools'

const cards: { key: Key; icon: IconName; href: string }[] = [
  { key: 'teachers', icon: 'GraduationCap', href: ROUTES.AUTH.REGISTER },
  { key: 'students', icon: 'GameController', href: ROUTES.AUTH.STUDENT_LOGIN },
  { key: 'families', icon: 'Users', href: ROUTES.AUTH.REGISTER },
  { key: 'schools', icon: 'ChartBar', href: ROUTES.AUTH.REGISTER },
]

export function AudienceSplit() {
  const { t } = useTranslation('landing')

  return (
    <LandingSection id="roluri" labelledBy="roles-heading" hm={2} className="bg-primary-wash">
      <SectionTitle id="roles-heading">{t('lp.roles.title')}</SectionTitle>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.key}
            href={card.href}
            data-testid={`landing-audience-card-${card.key}`}
            className="group flex flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-soft-sm transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-soft focus-ring"
          >
            <div role="img" aria-label={t(`lp.roles.cards.${card.key}.art`)} className="flex h-28 w-full items-center justify-center bg-primary-wash sm:h-48">
              <CardArt kind={card.key} />
            </div>
            <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6 lg:p-8">
            <h3 className="font-headline text-xl font-bold leading-tight text-on-surface">
              {t(`lp.roles.cards.${card.key}.title`)}
            </h3>
            <p className="mt-2 flex-1 text-lg leading-relaxed text-on-surface-variant">
              {t(`lp.roles.cards.${card.key}.text`)}
            </p>
            <span className="mt-4 inline-flex min-h-11 items-center gap-2 text-base font-bold text-primary underline-offset-4 group-hover:underline">
              {t(`lp.roles.cards.${card.key}.cta`)}
              <Icon name="ArrowRight" size="sm" aria-hidden />
            </span>
            </div>
          </Link>
        ))}
      </div>
    </LandingSection>
  )
}

// Small product fragments per role, built from tokens.
function CardArt({ kind }: { kind: Key }) {
  if (kind === 'teachers') {
    return (
      <div className="w-36 space-y-2.5">
        {[78, 56, 92].map((w, i) => (
          <div key={w} className="flex items-center gap-2">
            <span className={`h-5 w-5 rounded-full ${i === 1 ? 'bg-gold-soft' : 'bg-primary-soft'}`} />
            <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-container-high">
              <span className="block h-full rounded-full bg-primary" style={{ width: `${w}%` }} />
            </span>
          </div>
        ))}
      </div>
    )
  }
  if (kind === 'students') {
    return (
      <div className="flex items-center gap-2">
        {[0, 1, 2].map((i) => (
          <Icon key={i} name="Star" weight="fill" size={36} className={i < 2 ? 'text-gold' : 'text-outline'} />
        ))}
      </div>
    )
  }
  if (kind === 'families') {
    return (
      <div className="flex items-center gap-2 rounded-full bg-gold-soft px-4 py-2 font-headline text-2xl font-bold tabular-nums text-gold-deep">
        <Icon name="Star" weight="fill" size={26} className="text-gold" />
        13
      </div>
    )
  }
  return (
    <div className="flex h-16 items-end gap-2">
      {[40, 64, 52, 88, 72].map((h) => (
        <span key={h} className="w-6 rounded-t-md bg-primary" style={{ height: `${h}%` }} />
      ))}
    </div>
  )
}
