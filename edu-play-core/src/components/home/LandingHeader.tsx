'use client'

import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/components/ui/Icon'
import { Button } from '@/shared/components/ui/kit'
import { ROUTES } from '@/shared/lib/constants'

import { WRAP } from './LandingSection'
import { SkipLink } from './SkipLink'

const links = [
  { href: '#cum-functioneaza', key: 'howItWorks' },
  { href: '#roluri', key: 'roles' },
  { href: '#siguranta', key: 'safety' },
] as const

export function LandingHeader() {
  const { t } = useTranslation('landing')

  return (
    <header className="nav absolute inset-x-0 top-0 z-20 h-[72px]">
      <SkipLink />
      <div className={`${WRAP} flex h-full items-center justify-between gap-4`}>
        <a href={ROUTES.HOME} className="flex min-h-11 items-center gap-2 rounded-lg focus-ring" aria-label={t('lp.nav.brand')}>
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-on-primary shadow-soft-sm" aria-hidden="true">
            <Icon name="BookOpen" weight="fill" size="md" />
          </span>
          <span className="font-headline text-2xl font-bold tracking-tight text-primary-deep">{t('lp.nav.brand')}</span>
        </a>

        <nav aria-label={t('lp.nav.aria')} className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <a
              key={link.key}
              href={link.href}
              className="inline-flex min-h-11 items-center rounded-lg px-4 text-base font-semibold text-on-surface hover:bg-primary-soft hover:text-primary-deep focus-ring"
            >
              {t(`lp.nav.${link.key}`)}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Button variant="secondary" size="md" href={ROUTES.AUTH.LOGIN} className="hidden sm:inline-flex">
            {t('lp.nav.login')}
          </Button>
          <Button variant="primary" size="md" href={ROUTES.AUTH.REGISTER}>
            {t('lp.nav.cta')}
          </Button>
        </div>
      </div>
    </header>
  )
}
