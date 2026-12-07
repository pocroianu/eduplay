'use client'

import { useTranslation } from 'react-i18next'

export function SkipLink() {
  const { t } = useTranslation('landing')
  return (
    <a
      href="#continut"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:font-semibold focus:text-on-primary focus-ring"
    >
      {t('lp.nav.skip')}
    </a>
  )
}
