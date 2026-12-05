'use client'

import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/components/ui/Icon'
import type { IconName } from '@/shared/components/ui/Icon.registry'
import { Button } from '@/shared/components/ui/kit'
import { BentoCard, BentoGrid } from '@/shared/components/ui/shadcn/bento-grid'
import { ROUTES } from '@/shared/lib/constants'
import { Reveal } from './Reveal'

type Key = 'teachers' | 'students' | 'families' | 'admins'

interface AudienceCardConfig {
  key: Key
  icon: IconName
  className: string
  href?: string
}

// Bento layout on large screens: teachers and schools are wide, kids and families narrow.
const audienceCards: AudienceCardConfig[] = [
  { key: 'teachers', icon: 'GraduationCap', className: 'lg:col-span-2', href: ROUTES.AUTH.REGISTER },
  { key: 'students', icon: 'GameController', className: 'lg:col-span-1', href: ROUTES.AUTH.STUDENT_LOGIN },
  { key: 'families', icon: 'Users', className: 'lg:col-span-1', href: ROUTES.AUTH.REGISTER },
  { key: 'admins', icon: 'ChartBar', className: 'lg:col-span-2' },
]

export function AudienceSplit() {
  const { t } = useTranslation('landing')

  return (
    <section className="relative overflow-hidden bg-primary-wash" aria-labelledby="learning-loop-heading">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-24">
        <Reveal className="mx-auto mb-12 max-w-4xl text-center lg:mb-16">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 shadow-soft-sm">
            <Icon name="Handshake" weight="fill" size="xs" className="text-primary" />
            <span className="text-xs font-semibold text-on-surface">{t('audienceSplit.badge')}</span>
          </div>
          <h2
            id="learning-loop-heading"
            className="font-headline text-[38px] font-bold leading-tight tracking-tight text-on-surface md:text-[54px]"
          >
            {t('audienceSplit.heading')}
          </h2>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-on-surface-variant lg:text-lg">
            {t('audienceSplit.summary')}
          </p>
        </Reveal>

        <Reveal delay={0.05}>
          <BentoGrid className="auto-rows-fr">
            {audienceCards.map((card) => (
              <AudienceCard key={card.key} card={card} />
            ))}
          </BentoGrid>
        </Reveal>
      </div>
    </section>
  )
}

function AudienceCard({ card }: { card: AudienceCardConfig }) {
  const { t } = useTranslation('landing')
  const base = `audienceSplit.cards.${card.key}`

  return (
    <BentoCard
      className={card.className}
      data-testid={`landing-audience-card-${card.key}`}
      background={<CardArt kind={card.key} />}
      icon={
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-on-primary" aria-hidden="true">
          <Icon name={card.icon} weight="fill" size={28} />
        </div>
      }
      title={t(`${base}.title`)}
      description={t(`${base}.description`)}
      footer={
        <>
          <div className="rounded-xl bg-primary-wash px-4 py-3 text-sm font-semibold leading-snug text-on-surface">
            {t(`${base}.proof`)}
          </div>
          {card.href ? (
            <Button variant="ghost" size="md" href={card.href} className="justify-start px-0 text-primary hover:bg-transparent">
              {t('audienceSplit.cards.cta')}
              <Icon name="ArrowRight" size="sm" aria-hidden />
            </Button>
          ) : null}
        </>
      }
    />
  )
}

// Quiet decorative art for each bento card, built from tokens (aria-hidden by the card).
function CardArt({ kind }: { kind: Key }) {
  if (kind === 'teachers') {
    return (
      <div className="w-full max-w-sm space-y-3">
        {[78, 56, 92].map((w, i) => (
          <div key={w} className="flex items-center gap-3">
            <span className={`h-6 w-6 rounded-full ${i === 1 ? 'bg-gold-soft' : 'bg-primary-soft'}`} />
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
      <div className="flex items-end gap-3">
        {['bg-primary', 'bg-primary', 'bg-gold'].map((tone, i) => (
          <span
            key={i}
            className={`h-14 w-14 rounded-full border-[3px] border-primary-deep shadow-soft-sm ${tone} ${i === 2 ? 'border-gold-dim' : ''}`}
            style={{ marginBottom: i * 12 }}
          />
        ))}
      </div>
    )
  }
  if (kind === 'families') {
    return (
      <div className="flex items-center gap-2 rounded-full border-[3px] border-gold-dim bg-gold-soft px-5 py-2 text-2xl font-bold text-gold-deep">
        <Icon name="Star" weight="fill" size={28} className="text-gold" />
        13
      </div>
    )
  }
  return (
    <div className="flex h-24 items-end gap-3">
      {[40, 64, 52, 88, 72].map((h) => (
        <span key={h} className="w-9 rounded-t-lg bg-primary-soft" style={{ height: `${h}%` }}>
          <span className="block w-full rounded-t-lg bg-primary" style={{ height: '45%' }} />
        </span>
      ))}
    </div>
  )
}
