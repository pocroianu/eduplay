'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/components/ui/Icon'
import { SubjectPill } from '@/shared/components/ui/kit'
import type { QuestLesson } from './types'

interface TodaysLessonsProps {
  lessons: QuestLesson[]
  emptyHref: string
}

export function TodaysLessons({ lessons, emptyHref }: TodaysLessonsProps) {
  const { t } = useTranslation('student')

  if (lessons.length === 0) {
    return (
      <section aria-labelledby="todays-lessons-empty">
        <h2
          id="todays-lessons-empty"
          className="mb-2 font-headline text-[20px] font-bold text-on-surface"
        >
          {t('questMap.todaysLessons.empty.title')}
        </h2>
        <div className="rounded-clay bg-surface-container p-4">
          <p className="text-[18px] font-semibold text-on-surface-variant">
            {t('questMap.todaysLessons.empty.body')}
          </p>
          <Link
            href={emptyHref}
            className="inline-flex min-h-[64px] items-center py-2 text-[18px] font-bold text-primary-deep underline focus-ring"
          >
            {t('questMap.todaysLessons.viewAll')}
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section aria-labelledby="todays-lessons-heading">
      <h2
        id="todays-lessons-heading"
        className="mb-2 font-headline text-[20px] font-bold text-on-surface"
      >
        {t('questMap.todaysLessons.title', { count: lessons.length })}
      </h2>
      <ul className="flex flex-col gap-2">
        {lessons.map((lesson) => (
          <li key={lesson.id}>
            <Link
              href={lesson.href}
              aria-label={`${lesson.title} — ${t('questMap.todaysLessons.duration', {
                minutes: lesson.durationMinutes,
              })}`}
              className="block rounded-clay focus-ring"
            >
              <div
                className={`clay clay-press flex min-h-[64px] items-center gap-3 p-3 ${
                  lesson.done ? 'bg-surface-container' : 'bg-surface-container-lowest'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                    lesson.done ? 'bg-success' : 'bg-primary'
                  }`}
                >
                  <Icon
                    name={lesson.done ? 'Check' : 'Play'}
                    size={20}
                    weight="fill"
                    className="text-on-primary"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <SubjectPill tone={lesson.subjectTone} className="px-3 py-1 text-[18px]">
                    {lesson.subjectLabel}
                  </SubjectPill>
                  <span className="mt-1 block truncate text-[18px] font-bold">
                    {lesson.title}
                  </span>
                  <span className="block text-[18px] font-semibold text-on-surface-variant">
                    {t('questMap.todaysLessons.duration', {
                      minutes: lesson.durationMinutes,
                    })}
                  </span>
                </span>
                {lesson.done ? (
                  <span className="text-[18px] font-bold text-success-deep">
                    {t('questMap.todaysLessons.done')}
                  </span>
                ) : null}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
