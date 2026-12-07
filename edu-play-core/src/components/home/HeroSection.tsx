'use client'

import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/components/ui/Icon'
import { Button } from '@/shared/components/ui/kit'
import { ROUTES } from '@/shared/lib/constants'

import { WRAP } from './LandingSection'
import { EduPlayDemo } from './stageshow/EduPlayDemo'

/**
 * The hero is exactly the first screen: the header, the h1 naming the category
 * and the buyer, one hard fact, one action and the product demo. On a phone
 * the demo is cut by the fold under a fade, on purpose.
 */
export function HeroSection() {
  const { t } = useTranslation('landing')

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative h-[100lvh] overflow-hidden bg-primary-wash pb-6 pt-24 text-on-surface lg:h-[100svh] lg:pb-16 lg:pt-[120px]"
    >
      <div className={`${WRAP} grid h-full grid-rows-[auto_minmax(0,1fr)] gap-6 lg:grid-cols-12 lg:grid-rows-1 lg:items-center`}>
        <div className="lg:col-span-5">
          <h1
            id="hero-heading"
            className="font-headline text-4xl font-bold leading-[1.08] tracking-tight text-on-surface sm:text-[44px] lg:text-[56px]"
          >
            {t('lp.hero.title')}
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-on-surface-variant lg:mt-6 lg:text-xl">{t('lp.hero.lead')}</p>
          <div className="mt-6 lg:mt-8">
            <Button variant="primary" size="lg" href={ROUTES.AUTH.REGISTER} className="max-sm:w-full">
              {t('lp.hero.cta')}
              <Icon name="ArrowRight" size="sm" aria-hidden />
            </Button>
          </div>
        </div>

        <div className="min-h-0 overflow-hidden [mask-image:linear-gradient(to_bottom,black_82%,transparent)] lg:col-span-7 lg:overflow-visible lg:[mask-image:none]">
          <EduPlayDemo />
        </div>
      </div>
    </section>
  )
}
