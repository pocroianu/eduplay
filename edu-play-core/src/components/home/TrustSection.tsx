'use client'

import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/components/ui/Icon'
import type { IconName } from '@/shared/components/ui/Icon.registry'
import { Button } from '@/shared/components/ui/kit'
import { ROUTES } from '@/shared/lib/constants'
import { LandingSection, SectionTitle } from './LandingSection'

const facts = [
  { key: 'ro', icon: 'MapPin' as IconName },
  { key: 'eu', icon: 'HardDrives' as IconName },
  { key: 'ads', icon: 'Prohibit' as IconName },
  { key: 'diacritics', icon: 'TextAa' as IconName },
] as const

const branches = [
  { key: 'child', icon: 'GameController' as IconName },
  { key: 'teacher', icon: 'GraduationCap' as IconName },
  { key: 'parent', icon: 'Users' as IconName },
] as const

export function TrustSection() {
  const { t } = useTranslation('landing')

  return (
    <LandingSection id="siguranta" labelledBy="safety-heading" hm={2} className="bg-surface-container-lowest">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <SectionTitle id="safety-heading">{t('lp.safety.title')}</SectionTitle>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-on-surface-variant">{t('lp.safety.intro')}</p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {facts.map((fact) => (
              <li key={fact.key} className="flex items-center gap-3 rounded-xl bg-primary-wash p-4 text-base font-semibold text-on-surface">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-container-lowest text-primary-deep" aria-hidden="true">
                  <Icon name={fact.icon} weight="fill" size="md" />
                </span>
                {t(`lp.safety.facts.${fact.key}`)}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Button variant="secondary" size="md" href={ROUTES.AUTH.REGISTER} className="max-sm:w-full">
              {t('lp.safety.cta')}
            </Button>
          </div>
        </div>

        <div
          role="img"
          aria-label={t('lp.safety.diagram.ariaLabel')}
          className="rounded-xl border border-outline-variant bg-primary-wash p-6 lg:col-span-7 lg:p-10"
        >
          <div className="mx-auto flex w-fit items-center gap-3 rounded-full bg-primary px-6 py-3 text-on-primary shadow-soft-sm">
            <Icon name="ShieldCheck" weight="fill" size="md" aria-hidden />
            <span className="font-headline text-xl font-bold">{t('lp.safety.diagram.class')}</span>
          </div>
          <div className="mx-auto h-12 w-0.5 bg-primary" aria-hidden="true" />
          <div className="h-0.5 bg-primary lg:mx-[16.6%]" aria-hidden="true" />
          <div className="grid gap-6 pt-6 sm:grid-cols-3 lg:min-h-64">
            {branches.map((branch) => (
              <div key={branch.key} className="flex flex-col items-center gap-4 rounded-xl bg-surface-container-lowest p-6 text-center shadow-soft-sm">
                <span className="flex h-16 w-16 items-center justify-center rounded-xl bg-primary-soft text-primary-deep" aria-hidden="true">
                  <Icon name={branch.icon} weight="fill" size={34} />
                </span>
                <p className="text-lg font-semibold leading-snug text-on-surface">{t(`lp.safety.diagram.${branch.key}`)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </LandingSection>
  )
}
