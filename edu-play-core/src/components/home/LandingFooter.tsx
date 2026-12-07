'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/components/ui/Icon'
import { Button } from '@/shared/components/ui/kit'
import { ROUTES } from '@/shared/lib/constants'

import { WRAP } from './LandingSection'

const links = [
  { labelKey: 'lp.footer.register', href: ROUTES.AUTH.REGISTER },
  { labelKey: 'lp.footer.teacherLogin', href: ROUTES.AUTH.LOGIN },
  { labelKey: 'lp.footer.studentLogin', href: ROUTES.AUTH.STUDENT_LOGIN },
] as const

// The ring on the blue ground is white, so it still shows.
const RING = 'focus-visible:outline-surface-container-lowest!'

/** The close and the footer are one screen: row 1 the close, row 2 the links and the legal line. */
export function LandingFooter() {
  const { t } = useTranslation('landing')

  return (
    <footer
      id="inchidere"
      aria-labelledby="close-heading"
      className="closing relative h-[calc(var(--hm)*100lvh)] overflow-hidden bg-primary pb-8 pt-24 text-on-primary lg:h-[100svh] lg:pb-[72px] lg:pt-[120px]"
      style={{ '--hm': 1 } as React.CSSProperties}
    >
      <div className={`${WRAP} flex h-full flex-col justify-between gap-6 lg:gap-10`}>
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <h2 id="close-heading" className="font-headline text-[28px] font-bold leading-tight tracking-tight sm:text-3xl lg:text-5xl">
            {t('lp.close.title')}
          </h2>
          <p className="mt-4 text-lg leading-relaxed">{t('lp.close.text')}</p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center lg:mt-8 sm:gap-4">
            <Button variant="secondary" size="lg" href={ROUTES.AUTH.REGISTER} className="max-sm:w-full focus-visible:outline-surface-container-lowest!">
              {t('lp.close.cta')}
              <Icon name="ArrowRight" size="sm" aria-hidden />
            </Button>
            <Link
              href={ROUTES.AUTH.LOGIN}
              className={`inline-flex min-h-11 items-center justify-center rounded-lg px-2 text-base font-bold underline underline-offset-4 decoration-2 hover:opacity-90 focus-ring ${RING}`}
            >
              {t('lp.close.login')}
            </Link>
          </div>
        </div>
        <div className="hidden rounded-xl bg-surface-container-lowest p-6 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:flex lg:justify-center">
          <Image src="/mascot/pufi-happy.webp" alt="" width={512} height={512} className="h-64 w-64 object-contain" />
        </div>
        </div>

        <div>
          <div className="flex flex-col gap-6 border-t border-on-primary/30 pt-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-md">
              <p className="font-headline text-2xl font-bold tracking-tight">EduPlay</p>
              <p className="mt-3 text-base leading-relaxed max-sm:hidden">{t('lp.footer.description')}</p>
            </div>
            <nav aria-label={t('lp.footer.navAria')}>
              <ul className="flex flex-col lg:flex-row lg:gap-6">
                {links.map((link) => (
                  <li key={link.labelKey}>
                    <Link href={link.href} className={`inline-flex min-h-11 items-center rounded-md text-base font-semibold hover:underline focus-ring ${RING}`}>
                      {t(link.labelKey)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <p className="mt-4 text-sm">{t('lp.footer.copyright', { year: new Date().getFullYear() })}</p>
        </div>
      </div>
    </footer>
  )
}
