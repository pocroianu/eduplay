'use client'

import { useTranslation } from 'react-i18next'

import { formatRelativeTime } from '@/lib/i18n/formatters'
import { Icon } from '@/shared/components/ui/Icon'
import { Button, DuoAvatar } from '@/shared/components/ui/kit'
import { ROUTES } from '@/shared/lib/constants'

import type { ClassReviewSummary } from '../queries/class-activity-stats'

/** Shown on every class tab while submissions await feedback; hidden at 0. */
export function ClassReviewBanner({ classId, review }: { classId: string; review: ClassReviewSummary }) {
  const { t } = useTranslation('teacher')
  if (review.count <= 0) return null

  const oldest = review.oldestSubmittedAt
    ? t('classes.detail.reviewBanner.oldest', {
        name: review.oldestStudentName ?? t('classes.detail.reviewBanner.someone'),
        when: formatRelativeTime(review.oldestSubmittedAt),
      })
    : null

  return (
    <div
      role="region"
      aria-label={t('classes.detail.reviewBanner.region')}
      className="mb-4 flex flex-wrap items-center gap-4 rounded-md border border-gold-soft bg-gold-wash p-4"
    >
      <Icon name="ClipboardText" size="lg" className="text-gold-deep" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-headline text-base font-bold text-on-surface">
          {t(review.count === 1 ? 'classes.detail.reviewBanner.titleOne' : 'classes.detail.reviewBanner.titleOther', { count: review.count })}
        </p>
        {oldest ? <p className="text-sm font-semibold text-on-surface-variant">{oldest}</p> : null}
      </div>
      {review.students.length > 0 ? (
        <div className="flex items-center -space-x-2" aria-hidden>
          {review.students.map((student) => (
            <DuoAvatar key={student.id} name={student.name || '?'} size={32} />
          ))}
          {review.extraStudents > 0 ? (
            <span className="flex size-8 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary-deep">
              +{review.extraStudents}
            </span>
          ) : null}
        </div>
      ) : null}
      <Button href={ROUTES.TEACHER.CLASS_REVIEW(classId)} className="min-h-11">
        {t('classes.detail.reviewBanner.cta')}
        <Icon name="ArrowRight" size="sm" aria-hidden />
      </Button>
    </div>
  )
}
