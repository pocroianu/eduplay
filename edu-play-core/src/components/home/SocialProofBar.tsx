'use client'

import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { staggerContainer, staggerItem } from '@/config/animations'
import { Icon } from '@/shared/components/ui/Icon'
import type { IconName } from '@/shared/components/ui/Icon.registry'

const proofItems = [
  { key: 'ro', icon: 'MapPin' as IconName },
  { key: 'euHosting', icon: 'HardDrives' as IconName },
  { key: 'noAds', icon: 'Prohibit' as IconName },
  { key: 'diacritics', icon: 'BookOpen' as IconName },
] as const

export function SocialProofBar() {
  const { t } = useTranslation('landing')

  return (
    <section className="bg-surface-container-lowest">
      <motion.div
        variants={staggerContainer}
        initial="initial"
        whileInView="animate"
        viewport={{ once: true, margin: '-50px' }}
        className="mx-auto max-w-7xl px-6 py-10 lg:px-10"
      >
        <div className="flex flex-col gap-8 rounded-2xl border border-outline-variant bg-surface-container px-6 py-7 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <motion.div variants={staggerItem} className="max-w-xs lg:shrink-0">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-dim">
              {t('socialProof.headline')}
            </div>
            <p className="mt-2 font-display text-2xl font-semibold leading-tight tracking-tight text-on-surface">
              {t('socialProof.title')}
            </p>
          </motion.div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4 lg:grow lg:justify-items-end">
            {proofItems.map((item) => (
              <motion.div
                key={item.key}
                variants={staggerItem}
                className="flex items-start gap-3 text-left"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-deep">
                  <Icon name={item.icon} weight="fill" size="sm" aria-hidden />
                </span>
                <span>
                  <span className="block text-sm font-bold leading-tight text-on-surface">
                    {t(`socialProof.stickers.${item.key}.short`)}
                  </span>
                  <span className="mt-1 block text-xs font-medium leading-snug text-on-surface-variant">
                    {t(`socialProof.stickers.${item.key}.label`)}
                  </span>
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  )
}
