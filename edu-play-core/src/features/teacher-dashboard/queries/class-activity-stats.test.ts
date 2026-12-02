import { describe, expect, it } from 'vitest'

import {
  bucharestDayKey,
  computeFreeResponseStats,
  computeGameStats,
  computePathStats,
  countByFilter,
  EMPTY_REVIEW_SUMMARY,
  filterActivityCards,
  isOverdue,
  groupCardsByDay,
  summarizeReview,
  type ClassActivityCard,
} from './class-activity-stats'

describe('computeFreeResponseStats', () => {
  it('returns zeros for 0 students', () => {
    expect(computeFreeResponseStats([], [])).toEqual({
      kind: 'free-response', approved: 0, submitted: 0, needsRevision: 0, inProgress: 0, notStarted: 0,
    })
  })

  it('counts everyone as not started when there are no submissions', () => {
    expect(computeFreeResponseStats(['a', 'b', 'c'], []).notStarted).toBe(3)
  })

  it('buckets mixed statuses and ignores submissions from non-targets', () => {
    const stats = computeFreeResponseStats(
      ['a', 'b', 'c', 'd', 'e', 'f'],
      [
        { student_id: 'a', status: 'approved' },
        { student_id: 'b', status: 'submitted' },
        { student_id: 'c', status: 'needs_revision' },
        { student_id: 'd', status: 'draft' },
        { student_id: 'outsider', status: 'submitted' },
      ],
    )
    expect(stats).toMatchObject({ approved: 1, submitted: 1, needsRevision: 1, inProgress: 1, notStarted: 2 })
  })
})

describe('computeGameStats', () => {
  it('handles 0 students', () => {
    expect(computeGameStats([], [])).toMatchObject({ completed: 0, inProgress: 0, notStarted: 0, meanScore: null })
  })

  it('all not started has no mean score', () => {
    expect(computeGameStats(['a', 'b'], [{ student_id: 'a', status: 'not_started', score: 90 }])).toMatchObject({
      completed: 0, inProgress: 0, notStarted: 2, meanScore: null,
    })
  })

  it('mixes completed / in progress / not started and averages scores', () => {
    const stats = computeGameStats(
      ['a', 'b', 'c'],
      [
        { student_id: 'a', status: 'completed', score: 80 },
        { student_id: 'b', status: 'in_progress', score: 61 },
      ],
    )
    expect(stats).toMatchObject({ completed: 1, inProgress: 1, notStarted: 1, meanScore: 71 })
  })
})

describe('computePathStats', () => {
  const steps = new Map([['s1', 1], ['s2', 2], ['s3', 3], ['s4', 4]])

  it('is 0 with no students', () => {
    expect(computePathStats([], [], steps, 4).meanProgress).toBe(0)
  })

  it('averages completed, mid-path and not-started students', () => {
    const stats = computePathStats(
      ['a', 'b', 'c'],
      [
        { student_id: 'a', status: 'completed', current_step_id: null },
        { student_id: 'b', status: 'active', current_step_id: 's3' },
      ],
      steps,
      4,
    )
    // a = 100, b = 2/4 = 50, c = 0
    expect(stats).toMatchObject({ meanProgress: 50, completed: 1, notStarted: 1, totalSteps: 4 })
  })
})

function card(overrides: Partial<ClassActivityCard>): ClassActivityCard {
  return {
    id: 'x', kind: 'game', title: 't', targetsWholeClass: true, targetCount: 1, dueDate: null,
    createdAt: '2026-12-02T08:00:00.000Z', reviewCount: 0, refId: 'r',
    stats: { kind: 'game', completed: 0, inProgress: 0, notStarted: 1, meanScore: null },
    ...overrides,
  }
}

describe('filters and grouping', () => {
  const now = new Date('2026-12-02T12:00:00.000Z')
  const cards = [
    card({ id: 'open' }),
    card({ id: 'soon', dueDate: '2026-12-05T12:00:00.000Z' }),
    card({ id: 'later', dueDate: '2026-12-20T12:00:00.000Z' }),
    card({ id: 'past', dueDate: '2026-11-30T12:00:00.000Z' }),
    card({ id: 'review', reviewCount: 2 }),
    card({ id: 'shelved', archivedAt: '2026-12-01T10:00:00.000Z', reviewCount: 3, dueDate: '2026-12-04T12:00:00.000Z' }),
  ]

  it('filters', () => {
    // Past-due cards stay in Active until archived.
    expect(filterActivityCards(cards, 'active', now).map((c) => c.id)).toEqual(['open', 'soon', 'later', 'past', 'review'])
    expect(filterActivityCards(cards, 'dueThisWeek', now).map((c) => c.id)).toEqual(['soon'])
    expect(filterActivityCards(cards, 'needsReview', now).map((c) => c.id)).toEqual(['review'])
    expect(filterActivityCards(cards, 'archived', now).map((c) => c.id)).toEqual(['shelved'])
    expect(countByFilter(cards, now)).toEqual({ active: 5, dueThisWeek: 1, needsReview: 1, archived: 1 })
    expect(countByFilter([], now)).toEqual({ active: 0, dueThisWeek: 0, needsReview: 0, archived: 0 })
  })

  it('sends archived learning-path cards to Arhivate only', () => {
    const pathCards = [
      card({ id: 'path-live', kind: 'path' }),
      card({ id: 'path-shelved', kind: 'path', archivedAt: '2026-12-01T10:00:00.000Z' }),
    ]
    expect(filterActivityCards(pathCards, 'active', now).map((c) => c.id)).toEqual(['path-live'])
    expect(filterActivityCards(pathCards, 'archived', now).map((c) => c.id)).toEqual(['path-shelved'])
  })

  it('flags only unarchived past-due cards as overdue', () => {
    expect(isOverdue(cards[3], now)).toBe(true)
    expect(isOverdue(cards[0], now)).toBe(false)
    expect(isOverdue({ ...cards[3], archivedAt: '2026-12-01T10:00:00.000Z' }, now)).toBe(false)
  })

  it('groups newest first by Bucharest day', () => {
    const groups = groupCardsByDay([
      card({ id: 'old', createdAt: '2026-12-01T10:00:00.000Z' }),
      card({ id: 'new', createdAt: '2026-12-02T10:00:00.000Z' }),
      card({ id: 'new2', createdAt: '2026-12-02T09:00:00.000Z' }),
    ])
    expect(groups.map((g) => g.cards.map((c) => c.id))).toEqual([['new', 'new2'], ['old']])
    // 23:30 UTC is already the next day in Bucharest (UTC+2 in winter).
    expect(bucharestDayKey('2026-12-01T23:30:00.000Z')).toBe('2026-12-02')
  })
})

describe('summarizeReview', () => {
  it('is empty at 0', () => {
    expect(summarizeReview([], new Map())).toBe(EMPTY_REVIEW_SUMMARY)
    expect(EMPTY_REVIEW_SUMMARY.count).toBe(0)
  })

  it('finds the oldest, de-duplicates students, caps avatars at 3 with +K', () => {
    const people = new Map(['a', 'b', 'c', 'd', 'e'].map((id) => [id, { id, name: id.toUpperCase(), avatarUrl: null }]))
    const summary = summarizeReview(
      [
        { student_id: 'b', submitted_at: '2026-12-01T10:00:00Z', updated_at: '' },
        { student_id: 'a', submitted_at: '2026-11-30T10:00:00Z', updated_at: '' },
        { student_id: 'a', submitted_at: '2026-12-02T10:00:00Z', updated_at: '' },
        { student_id: 'c', submitted_at: null, updated_at: '2026-12-02T11:00:00Z' },
        { student_id: 'd', submitted_at: '2026-12-02T12:00:00Z', updated_at: '' },
        { student_id: 'e', submitted_at: '2026-12-02T13:00:00Z', updated_at: '' },
      ],
      people,
    )
    expect(summary.count).toBe(6)
    expect(summary.oldestStudentName).toBe('A')
    expect(summary.students.map((s) => s.id)).toEqual(['a', 'b', 'c'])
    expect(summary.extraStudents).toBe(2)
  })
})
