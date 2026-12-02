/**
 * Pure stat computation for the class Activities tab and the review banner.
 * No I/O: callers pass rows already fetched (batched) from Supabase.
 */

export type ClassActivityKind = 'free-response' | 'game' | 'path'
export type ClassActivityFilter = 'active' | 'dueThisWeek' | 'needsReview' | 'archived'

export interface SubmissionStatusRow {
  student_id: string
  status: string
}

export interface ProgressStatusRow {
  student_id: string
  status: string | null
  score: number | null
}

export interface FreeResponseStats {
  kind: 'free-response'
  approved: number
  submitted: number
  needsRevision: number
  inProgress: number
  notStarted: number
}

export interface GameStats {
  kind: 'game'
  completed: number
  inProgress: number
  notStarted: number
  /** Mean score of rows that carry a score, rounded; null when none. */
  meanScore: number | null
}

export interface PathStats {
  kind: 'path'
  /** Mean progress 0-100 across targeted students; 0 when there are none. */
  meanProgress: number
  completed: number
  notStarted: number
  totalSteps: number
}

export type ActivityStats = FreeResponseStats | GameStats | PathStats

export interface ClassActivityCard {
  id: string
  kind: ClassActivityKind
  title: string
  /** Activity thumbnail, when the activity has one. */
  thumbnailUrl?: string | null
  /** True when the assignment targets the whole class. */
  targetsWholeClass: boolean
  targetCount: number
  dueDate: string | null
  createdAt: string
  /** Awaiting teacher review (free-response only; 0 otherwise). */
  reviewCount: number
  stats: ActivityStats
  /** assignment id (activities) or path id (paths). */
  refId: string
  /** Row id of the assignment (assignments or learning_path_assignments), used by archive actions. */
  assignmentId?: string
  /** Set when the teacher archived the assignment. */
  archivedAt?: string | null
}

export function computeFreeResponseStats(
  targetStudentIds: readonly string[],
  submissions: readonly SubmissionStatusRow[],
): FreeResponseStats {
  const targets = new Set(targetStudentIds)
  const statusByStudent = new Map<string, string>()
  for (const row of submissions) {
    if (targets.has(row.student_id)) statusByStudent.set(row.student_id, row.status)
  }
  const stats: FreeResponseStats = {
    kind: 'free-response',
    approved: 0,
    submitted: 0,
    needsRevision: 0,
    inProgress: 0,
    notStarted: 0,
  }
  for (const studentId of targets) {
    switch (statusByStudent.get(studentId)) {
      case 'approved':
        stats.approved++
        break
      case 'submitted':
        stats.submitted++
        break
      case 'needs_revision':
        stats.needsRevision++
        break
      case 'draft':
        stats.inProgress++
        break
      default:
        stats.notStarted++
    }
  }
  return stats
}

export function computeGameStats(
  targetStudentIds: readonly string[],
  progress: readonly ProgressStatusRow[],
): GameStats {
  const targets = new Set(targetStudentIds)
  const rowByStudent = new Map<string, ProgressStatusRow>()
  for (const row of progress) {
    if (targets.has(row.student_id)) rowByStudent.set(row.student_id, row)
  }
  const stats: GameStats = { kind: 'game', completed: 0, inProgress: 0, notStarted: 0, meanScore: null }
  const scores: number[] = []
  for (const studentId of targets) {
    const row = rowByStudent.get(studentId)
    if (!row || !row.status || row.status === 'not_started') {
      stats.notStarted++
      continue
    }
    if (row.status === 'completed') stats.completed++
    else stats.inProgress++
    if (typeof row.score === 'number') scores.push(row.score)
  }
  if (scores.length > 0) {
    stats.meanScore = Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length)
  }
  return stats
}

export interface PathProgressRow {
  student_id: string
  status: string
  current_step_id: string | null
}

/**
 * Per-student path progress: completed = 100, not started = 0, otherwise the
 * share of steps before the current step.
 */
export function computePathStats(
  targetStudentIds: readonly string[],
  progress: readonly PathProgressRow[],
  stepOrderById: ReadonlyMap<string, number>,
  totalSteps: number,
): PathStats {
  const targets = new Set(targetStudentIds)
  const rowByStudent = new Map<string, PathProgressRow>()
  for (const row of progress) {
    if (targets.has(row.student_id)) rowByStudent.set(row.student_id, row)
  }
  let sum = 0
  let completed = 0
  let notStarted = 0
  for (const studentId of targets) {
    const row = rowByStudent.get(studentId)
    if (!row) {
      notStarted++
      continue
    }
    if (row.status === 'completed') {
      completed++
      sum += 100
      continue
    }
    const order = row.current_step_id ? stepOrderById.get(row.current_step_id) : undefined
    if (totalSteps > 0 && order !== undefined) {
      // step_order is zero- or one-based; normalise against the smallest order.
      const minOrder = Math.min(...stepOrderById.values())
      sum += Math.min(100, Math.max(0, ((order - minOrder) / totalSteps) * 100))
    }
  }
  return {
    kind: 'path',
    meanProgress: targets.size > 0 ? Math.round(sum / targets.size) : 0,
    completed,
    notStarted,
    totalSteps,
  }
}

// ---------------------------------------------------------------------------
// Filters and grouping
// ---------------------------------------------------------------------------

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

function dueTime(card: ClassActivityCard): number | null {
  if (!card.dueDate) return null
  const time = new Date(card.dueDate).getTime()
  return Number.isNaN(time) ? null : time
}

/** Past its due date and still not archived. */
export function isOverdue(card: ClassActivityCard, now: Date = new Date()): boolean {
  const due = dueTime(card)
  return !card.archivedAt && due !== null && due < now.getTime()
}

export function filterActivityCards(
  cards: readonly ClassActivityCard[],
  filter: ClassActivityFilter,
  now: Date = new Date(),
): ClassActivityCard[] {
  const nowMs = now.getTime()
  return cards.filter((card) => {
    const archived = Boolean(card.archivedAt)
    if (filter === 'archived') return archived
    if (archived) return false
    const due = dueTime(card)
    switch (filter) {
      case 'active':
        return true
      case 'dueThisWeek':
        return due !== null && due >= nowMs && due <= nowMs + WEEK_MS
      case 'needsReview':
        return card.reviewCount > 0
    }
  })
}

export function countByFilter(
  cards: readonly ClassActivityCard[],
  now: Date = new Date(),
): Record<ClassActivityFilter, number> {
  return {
    active: filterActivityCards(cards, 'active', now).length,
    dueThisWeek: filterActivityCards(cards, 'dueThisWeek', now).length,
    needsReview: filterActivityCards(cards, 'needsReview', now).length,
    archived: filterActivityCards(cards, 'archived', now).length,
  }
}

const BUCHAREST_DAY = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Bucharest',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/** Calendar day (YYYY-MM-DD) in Europe/Bucharest. */
export function bucharestDayKey(date: Date | string): string {
  return BUCHAREST_DAY.format(typeof date === 'string' ? new Date(date) : date)
}

export interface ActivityDayGroup {
  dayKey: string
  cards: ClassActivityCard[]
}

/** Newest first, grouped by creation day. */
export function groupCardsByDay(cards: readonly ClassActivityCard[]): ActivityDayGroup[] {
  const sorted = [...cards].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const groups: ActivityDayGroup[] = []
  for (const card of sorted) {
    const dayKey = bucharestDayKey(card.createdAt)
    const last = groups[groups.length - 1]
    if (last && last.dayKey === dayKey) last.cards.push(card)
    else groups.push({ dayKey, cards: [card] })
  }
  return groups
}

// ---------------------------------------------------------------------------
// Review summary (banner)
// ---------------------------------------------------------------------------

export interface ReviewSummaryStudent {
  id: string
  name: string
  avatarUrl: string | null
}

export interface ClassReviewSummary {
  count: number
  oldestSubmittedAt: string | null
  oldestStudentName: string | null
  /** Up to 3 distinct students, oldest submission first. */
  students: ReviewSummaryStudent[]
  /** Distinct students beyond `students`. */
  extraStudents: number
}

export const EMPTY_REVIEW_SUMMARY: ClassReviewSummary = {
  count: 0,
  oldestSubmittedAt: null,
  oldestStudentName: null,
  students: [],
  extraStudents: 0,
}

export interface PendingSubmissionRow {
  student_id: string
  submitted_at: string | null
  updated_at: string
}

export function summarizeReview(
  pending: readonly PendingSubmissionRow[],
  studentById: ReadonlyMap<string, ReviewSummaryStudent>,
  maxAvatars = 3,
): ClassReviewSummary {
  if (pending.length === 0) return EMPTY_REVIEW_SUMMARY
  const dated = pending
    .map((row) => ({ studentId: row.student_id, at: row.submitted_at ?? row.updated_at }))
    .sort((a, b) => a.at.localeCompare(b.at))
  const distinct: ReviewSummaryStudent[] = []
  const seen = new Set<string>()
  for (const { studentId } of dated) {
    if (seen.has(studentId)) continue
    seen.add(studentId)
    distinct.push(studentById.get(studentId) ?? { id: studentId, name: '', avatarUrl: null })
  }
  const oldest = dated[0]
  return {
    count: pending.length,
    oldestSubmittedAt: oldest.at,
    oldestStudentName: studentById.get(oldest.studentId)?.name || null,
    students: distinct.slice(0, maxAvatars),
    extraStudents: Math.max(0, distinct.length - maxAvatars),
  }
}
