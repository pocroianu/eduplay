'use client'

import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/components/ui/Icon'
import type { IconName } from '@/shared/components/ui/Icon.registry'
import { LandingSection, SectionTitle } from './LandingSection'

const steps = ['class', 'send', 'progress'] as const

const subjects = [
  { key: 'colors', icon: 'Palette' as IconName },
  { key: 'numbers', icon: 'Calculator' as IconName },
  { key: 'animals', icon: 'PawPrint' as IconName },
  { key: 'letters', icon: 'TextAa' as IconName },
] as const

const pupils = [
  { name: 'Maria', done: true },
  { name: 'Andrei', done: true },
  { name: 'Ioana', done: false },
  { name: 'Radu', done: false },
  { name: 'Elena', done: true },
  { name: 'Matei', done: true },
] as const

export function HowItWorks() {
  const { t } = useTranslation('landing')

  return (
    <LandingSection id="cum-functioneaza" labelledBy="how-heading" hm={2} className="bg-surface-container-lowest">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <SectionTitle id="how-heading">{t('lp.how.title')}</SectionTitle>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-on-surface-variant">{t('lp.how.intro')}</p>
          <ol className="mt-8 space-y-6 max-lg:space-y-10">
            {steps.map((step, index) => (
              <li key={step}>
                <h3 className="flex items-center gap-3 font-headline text-xl font-bold leading-tight text-on-surface">
                  <span><span className="tabular-nums">{index + 1}.</span> {t(`lp.how.steps.${step}.title`)}</span>
                </h3>
                <p className="mt-2 text-base leading-relaxed text-on-surface-variant">{t(`lp.how.steps.${step}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="max-lg:mt-4 lg:col-span-7">
          <div
            role="img"
            aria-label={t('lp.how.board.ariaLabel')}
          >
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-headline text-xl font-bold text-on-surface">{t('lp.how.board.class')}</p>
              <p className="text-sm text-on-surface-variant">{t('lp.how.board.students')}</p>
            </div>
            <div className="mt-5 flex items-baseline justify-between gap-3">
              <p className="text-sm font-semibold text-on-surface-variant">{t('lp.how.board.progress')}</p>
              <p className="font-headline text-2xl font-bold tabular-nums text-primary-deep">{t('lp.how.board.of')}</p>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-surface-container-high">
              <div className="h-full w-3/4 rounded-full bg-primary" />
            </div>
            <ul className="mt-5 divide-y divide-outline-variant">
              {pupils.map((pupil) => (
                <li key={pupil.name} className="flex items-center justify-between gap-3 py-3.5 max-lg:py-5">
                  <span className="flex items-center gap-3 text-base font-semibold text-on-surface">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary-deep" aria-hidden="true">
                      {pupil.name[0]}
                    </span>
                    {pupil.name}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-sm font-semibold ${pupil.done ? 'bg-success-soft text-success-deep' : 'bg-gold-soft text-gold-deep'}`}
                  >
                    {pupil.done ? t('lp.how.board.done') : t('lp.how.board.doing')}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <ul className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4" aria-label={t('lp.how.subjectsLabel')}>
            {subjects.map((subject) => (
              <li
                key={subject.key}
                className="flex items-center gap-2 rounded-xl bg-primary-soft px-4 py-3 text-base font-semibold max-lg:py-5 text-on-surface"
              >
                <Icon name={subject.icon} weight="fill" size="sm" className="text-primary" aria-hidden />
                {t(`hero.subjects.${subject.key}`)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </LandingSection>
  )
}
