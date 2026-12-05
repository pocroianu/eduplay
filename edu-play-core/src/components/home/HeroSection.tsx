'use client'

import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/components/ui/Icon'
import { Button } from '@/shared/components/ui/kit'
import { ROUTES } from '@/shared/lib/constants'

import { Reveal } from './Reveal'
import { EduPlayDemo } from './stageshow/EduPlayDemo'

export function HeroSection() {
  const { t } = useTranslation('landing')

  return (
    <section className="bg-primary-wash text-on-surface">
      <div className="bg-surface-container-lowest">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:gap-6 sm:px-6 lg:px-10">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3" aria-label="EduPlay">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-on-primary shadow-soft-sm" aria-hidden="true">
              <Icon name="BookOpen" weight="fill" size="md" />
            </span>
            <span className="font-headline text-xl font-bold tracking-tight text-primary-deep sm:text-2xl">
              EduPlay
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="secondary" size="sm" href={ROUTES.AUTH.LOGIN} className="hidden sm:inline-flex">
              {t('hero.ctaHaveAccount')}
            </Button>
            <Button variant="primary" size="sm" href={ROUTES.AUTH.REGISTER}>
              {t('hero.nav.demoCta')}
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 pb-14 pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12 lg:px-10 lg:pb-20 lg:pt-16">
        <div className="text-center lg:text-left">
          <h1
            aria-label={`${t('hero.titleLine1')} ${t('hero.titleLine2')}. ${t('hero.titleLine3')}`}
            className="font-headline text-[44px] font-bold leading-[1.03] tracking-tight text-on-surface md:text-[60px] xl:text-[68px]"
          >
            {t('hero.titleLine1')}{' '}
            <span>{t('hero.titleLine2')}.</span>{' '}
            <span className="text-primary">{t('hero.titleLine3')}</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-on-surface-variant md:text-xl lg:mx-0">
            {t('hero.description')}{' '}
            <strong className="font-semibold text-on-surface">{t('hero.descriptionStrong')}</strong>
          </p>

          <div className="mt-8 flex justify-center lg:justify-start">
            <Button variant="primary" size="lg" href={ROUTES.AUTH.REGISTER} className="min-w-52">
              {t('hero.ctaRegister')}
              <Icon name="ArrowRight" size="sm" aria-hidden />
            </Button>
          </div>
        </div>

        <Reveal delay={0.1}>
          <EduPlayDemo />
        </Reveal>
      </div>
    </section>
  )
}
