'use client'

import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { formatDateTime } from '@/lib/i18n/formatters'
import { Icon } from '@/shared/components/ui/Icon'
import { Button, Card, DuoProgress, Pill } from '@/shared/components/ui/kit'
import type { TeacherReviewQueueItem } from '../types'
import { ReviewActions, SubmissionResponse } from './TeacherReviewQueue'

interface ClassReviewModeProps {
  items: TeacherReviewQueueItem[]
  /** Where "back" links go once the queue is done (the class Activities tab). */
  backHref: string
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

/** Reviews one submission at a time, auto-advancing to the next unreviewed one. */
export function ClassReviewMode({ items, backHref }: ClassReviewModeProps) {
  const { t } = useTranslation('teacher')
  const [index, setIndex] = useState(0)
  const [reviewed, setReviewed] = useState<ReadonlySet<string>>(new Set())

  const total = items.length
  const allDone = total > 0 && reviewed.size >= total

  const goTo = useCallback(
    (next: number) => setIndex(Math.min(Math.max(next, 0), Math.max(total - 1, 0))),
    [total],
  )

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || isTypingTarget(event.target)) return
      if (event.key === 'ArrowRight') goTo(index + 1)
      else if (event.key === 'ArrowLeft') goTo(index - 1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goTo, index])

  if (total === 0 || allDone) {
    return (
      <Card padding="lg" shadow={false} className="flex flex-col items-center gap-3 border border-outline-variant py-16 text-center">
        <span className={`flex size-14 items-center justify-center rounded-full ${allDone ? 'bg-primary text-on-primary' : 'bg-primary-soft text-primary-deep'}`}>
          <Icon name={allDone ? 'Confetti' : 'CheckCircle'} size={32} aria-hidden />
        </span>
        <h2 className="font-headline text-2xl font-bold text-on-surface">
          {allDone ? t('classes.detail.review.doneTitle') : t('classes.detail.review.emptyTitle')}
        </h2>
        <p className="max-w-xl text-sm font-semibold text-on-surface-variant">
          {allDone
            ? t(total === 1 ? 'classes.detail.review.doneBodyOne' : 'classes.detail.review.doneBodyOther', { count: total })
            : t('classes.detail.review.emptyBody')}
        </p>
        <Button href={backHref} variant="secondary">{t('classes.detail.review.backToActivities')}</Button>
      </Card>
    )
  }

  const item = items[index]
  const isReviewed = reviewed.has(item.submissionId)
  const progressLabel = t('classes.detail.review.progress', { current: index + 1, total })

  function handleReviewed() {
    const next = new Set(reviewed).add(item.submissionId)
    setReviewed(next)
    for (let step = 1; step <= total; step++) {
      const candidate = (index + step) % total
      if (!next.has(items[candidate].submissionId)) {
        setIndex(candidate)
        return
      }
    }
  }

  return (
    <section aria-label={t('classes.detail.review.regionLabel')} className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="font-headline text-lg font-bold text-on-surface" aria-live="polite">{progressLabel}</p>
        <div className="min-w-32 flex-1">
          <DuoProgress value={((index + 1) / total) * 100} ariaLabel={progressLabel} />
        </div>
        <Button
          variant="secondary"
          size="md"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          aria-label={t('classes.detail.review.previous')}
          className="min-h-11 min-w-11"
        >
          <Icon name="ArrowLeft" size="sm" aria-hidden />
        </Button>
        <Button
          variant="secondary"
          size="md"
          onClick={() => goTo(index + 1)}
          disabled={index === total - 1}
          aria-label={t('classes.detail.review.next')}
          className="min-h-11 min-w-11"
        >
          <Icon name="ArrowRight" size="sm" aria-hidden />
        </Button>
      </div>
      <p className="text-xs font-semibold text-on-surface-variant">{t('classes.detail.review.keyboardHint')}</p>

      <Card padding="none" shadow={false} className="overflow-hidden border border-outline-variant bg-surface-container-lowest">
        <div className="flex flex-col gap-4 p-4 md:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap gap-2">
                <Pill tone={isReviewed ? 'lime' : 'sun'}>
                  {isReviewed ? t('classes.detail.review.reviewed') : t('classes.detail.review.pending')}
                </Pill>
                <Pill tone="neutral">{t('classes.detail.review.attemptOne', { count: item.attemptNumber })}</Pill>
              </div>
              <h2 className="font-headline text-xl font-bold text-on-surface md:text-2xl">{item.activityTitle}</h2>
              <p className="text-sm font-semibold text-on-surface-variant">{item.studentName}</p>
            </div>
            {item.submittedAt ? (
              <p className="text-sm font-bold text-on-surface-variant">
                {t('classes.detail.review.submittedAt', { date: formatDateTime(item.submittedAt) })}
              </p>
            ) : null}
          </div>
          <SubmissionResponse item={item} />
        </div>
        {isReviewed ? null : (
          <ReviewActions
            key={item.submissionId}
            submissionId={item.submissionId}
            shareWithFamilyOnApproval={item.shareWithFamilyOnApproval}
            onReviewed={handleReviewed}
          />
        )}
      </Card>
    </section>
  )
}
