import type { Variants } from 'framer-motion'

/**
 * Scroll-reveal props for below-the-fold landing sections.
 *
 * The reveal is transform-only (see variants below), so content is fully
 * visible on the server, without JS, in full-page captures and in print.
 * Reduced motion is handled globally by `<MotionConfig reducedMotion="user">`
 * (src/app/MotionRoot.tsx), which disables transform animations.
 *
 * Usage: `<motion.div {...reveal.props} variants={...}>`
 */
export function useScrollReveal(margin = '-80px') {
  return {
    props: {
      initial: 'initial',
      whileInView: 'animate',
      viewport: { once: true, margin },
    } as const,
  }
}

/**
 * Reveal variants are transform-only on purpose: content is never faded to
 * zero, so a full-page capture, print, or a missed intersection event can never
 * leave a section blank. Motion is a short rise, 200ms ease-out.
 */
const riseTransition = { duration: 0.2, ease: 'easeOut' } as const

export const revealUp: Variants = {
  initial: { y: 16 },
  animate: { y: 0, transition: riseTransition },
}

export const revealItem: Variants = revealUp

export const revealStagger: Variants = {
  initial: {},
  animate: { transition: { staggerChildren: 0.06 } },
}
