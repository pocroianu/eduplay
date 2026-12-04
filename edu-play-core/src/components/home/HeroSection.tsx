'use client'

import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { fadeInUp, staggerContainer, staggerItem } from '@/config/animations'
import { Icon } from '@/shared/components/ui/Icon'
import { Button } from '@/shared/components/ui/kit'
import { ROUTES } from '@/shared/lib/constants'


export function HeroSection() {
  const { t } = useTranslation('landing')

  return (
    <section className="bg-primary-wash text-on-surface">
      <div className="bg-primary text-on-primary">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-1 px-6 py-2 text-center text-xs font-semibold uppercase tracking-wide sm:flex-row sm:gap-3 lg:px-10">
          <span>{t('hero.utility.eyebrow')}</span>
          <span className="hidden h-1 w-1 rounded-full bg-on-primary/70 sm:block" aria-hidden="true" />
          <span className="normal-case tracking-normal">{t('hero.utility.message')}</span>
        </div>
      </div>

      <div className="bg-surface-container-lowest">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:gap-6 sm:px-6 lg:px-10">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0" aria-label="EduPlay">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-on-primary shadow-soft-sm" aria-hidden="true">
              <Icon name="BookOpen" weight="fill" size="md" />
            </span>
            <span className="font-headline text-xl font-bold tracking-tight text-primary-deep sm:text-2xl">
              EduPlay
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              href={ROUTES.AUTH.LOGIN}
              className="hidden sm:inline-flex"
            >
              {t('hero.ctaHaveAccount')}
            </Button>
            <Button
              variant="primary"
              size="sm"
              href={ROUTES.AUTH.REGISTER}
              className="bg-primary text-on-primary hover:bg-primary-deep"
            >
              {t('hero.nav.demoCta')}
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 pb-12 pt-14 lg:px-10 lg:pb-16 lg:pt-20">
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="mx-auto max-w-5xl text-center"
        >
          <motion.div
            variants={staggerItem}
            className="mb-6 inline-flex items-center gap-2 rounded-full bg-surface-container-lowest px-4 py-2 text-xs font-semibold uppercase tracking-wide text-primary-deep shadow-soft-sm"
          >
            <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
            {t('hero.badge')}
          </motion.div>

          <motion.h1
            variants={staggerItem}
            aria-label={`${t('hero.titleLine1')} ${t('hero.titleLine2')}. ${t('hero.titleLine3')}`}
            className="mx-auto max-w-4xl font-headline text-[44px] font-bold leading-[1.03] tracking-tight text-on-surface md:text-[64px] lg:text-[76px]"
          >
            {t('hero.titleLine1')}{' '}
            <span>{t('hero.titleLine2')}.</span>{' '}
            <span className="text-primary">{t('hero.titleLine3')}</span>
          </motion.h1>

          <motion.p
            variants={staggerItem}
            className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed text-on-surface-variant md:text-xl"
          >
            {t('hero.description')}{' '}
            <strong className="font-semibold text-on-surface">{t('hero.descriptionStrong')}</strong>
          </motion.p>

          <motion.div variants={staggerItem} className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              variant="primary"
              size="lg"
              href={ROUTES.AUTH.REGISTER}
              className="min-w-52 bg-primary text-on-primary"
            >
              {t('hero.ctaRegister')}
              <Icon name="ArrowRight" size="sm" aria-hidden />
            </Button>
            <Button
              variant="secondary"
              size="lg"
              href={ROUTES.AUTH.LOGIN}
              className="min-w-52 bg-surface-container-lowest text-on-surface"
            >
              {t('hero.ctaHaveAccount')}
            </Button>
          </motion.div>
        </motion.div>

        <motion.div
          variants={fadeInUp}
          initial="initial"
          animate="animate"
          className="relative mx-auto mt-14 max-w-5xl px-6 lg:px-10"
          aria-label={t('hero.visual.collageLabel')}
        >
          <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-2 shadow-soft">
            <div className="rounded-xl bg-surface-container p-6 md:p-8">
              <div className="grid gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-start">
                <div className="text-left">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-dim">
                    {t('hero.visual.appEyebrow')}
                  </p>
                  <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.1] tracking-tight text-on-surface md:text-[2.6rem]">
                    {t('hero.visual.gameLabel')}
                  </h2>
                  <p className="mt-4 max-w-sm text-base leading-relaxed text-on-surface-variant">
                    {t('hero.visual.gameSublabel')}
                  </p>
                </div>

                <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest text-left">
                  <p className="border-b border-outline-variant px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-on-surface-muted">
                    {t('hero.visual.subjectListLabel')}
                  </p>
                  <ul className="divide-y divide-outline-variant">
                    {(['colors', 'numbers', 'animals', 'letters'] as const).map((subject) => (
                      <li
                        key={subject}
                        className="flex items-center justify-between px-4 py-3 text-sm font-semibold text-on-surface"
                      >
                        <span>{t(`hero.subjects.${subject}`)}</span>
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 grid gap-3 border-t border-outline-variant pt-6 sm:grid-cols-3">
                {(['ro', 'euHosting', 'noAds'] as const).map((key) => (
                  <div key={key} className="flex items-center gap-2.5 text-left">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-deep">
                      <Icon name="Check" weight="bold" size="sm" aria-hidden />
                    </span>
                    <span className="text-sm font-semibold leading-snug text-on-surface">
                      {t(`hero.trustPills.${key}`)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
