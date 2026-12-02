import type { SupabaseClient } from '@supabase/supabase-js'

import {
  computeFreeResponseStats,
  computeGameStats,
  computePathStats,
  summarizeReview,
  type ClassActivityCard,
  type ClassReviewSummary,
  type PathProgressRow,
  type PendingSubmissionRow,
  type ProgressStatusRow,
  type ReviewSummaryStudent,
  type SubmissionStatusRow,
} from './class-activity-stats'

interface ClassStudentRef {
  id: string
  name: string
  avatarUrl: string | null
}

interface AssignmentJoinRow {
  id: string
  activity_id: string
  class_id: string | null
  student_id: string | null
  due_date: string | null
  created_at: string | null
  archived_at: string | null
  activity: { id: string; title: string | null; template: string | null; thumbnail_url: string | null } | null
}

interface SubmissionRow extends SubmissionStatusRow, PendingSubmissionRow {
  assignment_id: string
}

interface PathAssignmentRow {
  id: string
  path_id: string
  class_id: string | null
  student_id: string | null
  due_date: string | null
  created_at: string
  archived_at: string | null
}

/** Assignments that target this class (class-wide or one of its students); archived ones only on request. */
async function getClassAssignments(
  supabase: SupabaseClient,
  teacherId: string,
  classId: string,
  studentIds: string[],
  { includeArchived = false }: { includeArchived?: boolean } = {},
): Promise<AssignmentJoinRow[]> {
  const targetFilter = studentIds.length > 0
    ? `class_id.eq.${classId},student_id.in.(${studentIds.join(',')})`
    : `class_id.eq.${classId}`
  let query = supabase
    .from('assignments')
    .select('id, activity_id, class_id, student_id, due_date, created_at, archived_at, activity:activities!assignments_activity_id_fkey(id, title, template, thumbnail_url)')
    .eq('teacher_id', teacherId)
    .or(targetFilter)
  if (!includeArchived) query = query.is('archived_at', null)
  const { data, error } = await query.order('created_at', { ascending: false })
  if (error) {
    console.error('getClassAssignments error:', error)
    return []
  }
  return (data ?? []) as unknown as AssignmentJoinRow[]
}

function targetsOf(row: { class_id: string | null; student_id: string | null }, studentIds: string[]) {
  return row.student_id ? [row.student_id] : studentIds
}

/**
 * Review banner data: submissions awaiting review for this class's assignments.
 * One query for assignments, one for submissions (RLS-scoped, user client).
 */
export async function getClassReviewSummary(
  supabase: SupabaseClient,
  teacherId: string,
  classId: string,
  students: ClassStudentRef[],
): Promise<ClassReviewSummary> {
  const studentIds = students.map((student) => student.id)
  const assignments = await getClassAssignments(supabase, teacherId, classId, studentIds)
  if (assignments.length === 0) return summarizeReview([], new Map())
  const { data, error } = await supabase
    .from('activity_submissions')
    .select('student_id, submitted_at, updated_at')
    .eq('status', 'submitted')
    .in('assignment_id', assignments.map((a) => a.id))
  if (error) {
    console.error('getClassReviewSummary error:', error)
    return summarizeReview([], new Map())
  }
  const byId = new Map<string, ReviewSummaryStudent>(
    students.map((student) => [student.id, student]),
  )
  return summarizeReview((data ?? []) as PendingSubmissionRow[], byId)
}

/** Assignment ids of this class, for scoping the review queue. */
export async function getClassAssignmentIds(
  supabase: SupabaseClient,
  teacherId: string,
  classId: string,
  studentIds: string[],
): Promise<string[]> {
  return (await getClassAssignments(supabase, teacherId, classId, studentIds)).map((a) => a.id)
}

async function getPathCards(
  supabase: SupabaseClient,
  classId: string,
  studentIds: string[],
): Promise<ClassActivityCard[]> {
  const targetFilter = studentIds.length > 0
    ? `class_id.eq.${classId},student_id.in.(${studentIds.join(',')})`
    : `class_id.eq.${classId}`
  const { data, error } = await supabase
    .from('learning_path_assignments')
    .select('id, path_id, class_id, student_id, due_date, created_at, archived_at')
    .or(targetFilter)
    .order('created_at', { ascending: false })
  if (error) {
    console.error('getPathCards assignments error:', error)
    return []
  }
  const assignments = (data ?? []) as PathAssignmentRow[]
  if (assignments.length === 0) return []

  const pathIds = [...new Set(assignments.map((a) => a.path_id))]
  const [pathsResult, stepsResult, progressResult] = await Promise.all([
    supabase.from('learning_paths').select('id, title').in('id', pathIds),
    supabase.from('learning_path_steps').select('id, path_id, step_order').in('path_id', pathIds),
    studentIds.length > 0
      ? supabase
          .from('student_path_progress')
          .select('path_id, student_id, status, current_step_id')
          .in('path_id', pathIds)
          .in('student_id', studentIds)
      : Promise.resolve({ data: [], error: null }),
  ])
  const titleByPath = new Map(((pathsResult.data ?? []) as Array<{ id: string; title: string }>).map((p) => [p.id, p.title]))
  const stepsByPath = new Map<string, Map<string, number>>()
  for (const step of (stepsResult.data ?? []) as Array<{ id: string; path_id: string; step_order: number }>) {
    const steps = stepsByPath.get(step.path_id) ?? new Map<string, number>()
    steps.set(step.id, step.step_order)
    stepsByPath.set(step.path_id, steps)
  }
  const progressByPath = new Map<string, Array<PathProgressRow>>()
  for (const row of (progressResult.data ?? []) as Array<PathProgressRow & { path_id: string }>) {
    const rows = progressByPath.get(row.path_id) ?? []
    rows.push(row)
    progressByPath.set(row.path_id, rows)
  }

  return assignments.map((assignment) => {
    const targets = targetsOf(assignment, studentIds)
    const steps = stepsByPath.get(assignment.path_id) ?? new Map<string, number>()
    return {
      id: `path-${assignment.id}`,
      kind: 'path',
      title: titleByPath.get(assignment.path_id) ?? '',
      targetsWholeClass: !assignment.student_id,
      targetCount: targets.length,
      dueDate: assignment.due_date,
      createdAt: assignment.created_at,
      reviewCount: 0,
      stats: computePathStats(targets, progressByPath.get(assignment.path_id) ?? [], steps, steps.size),
      refId: assignment.path_id,
      assignmentId: assignment.id,
      archivedAt: assignment.archived_at,
    }
  })
}

/**
 * Activity cards for the class: one per assignment + one per learning-path
 * assignment. Fixed number of queries regardless of card count.
 */
export async function getClassActivityCards(
  supabase: SupabaseClient,
  teacherId: string,
  classId: string,
  studentIds: string[],
): Promise<ClassActivityCard[]> {
  const [assignments, pathCards] = await Promise.all([
    getClassAssignments(supabase, teacherId, classId, studentIds, { includeArchived: true }),
    getPathCards(supabase, classId, studentIds),
  ])

  let activityCards: ClassActivityCard[] = []
  if (assignments.length > 0) {
    const activityIds = [...new Set(assignments.map((a) => a.activity_id))]
    const [submissionsResult, progressResult] = await Promise.all([
      supabase
        .from('activity_submissions')
        .select('assignment_id, student_id, status, submitted_at, updated_at')
        .in('assignment_id', assignments.map((a) => a.id)),
      studentIds.length > 0
        ? supabase
            .from('activity_progress')
            .select('activity_id, student_id, status, score')
            .in('activity_id', activityIds)
            .in('student_id', studentIds)
        : Promise.resolve({ data: [], error: null }),
    ])
    const submissionsByAssignment = new Map<string, SubmissionRow[]>()
    for (const row of (submissionsResult.data ?? []) as SubmissionRow[]) {
      const rows = submissionsByAssignment.get(row.assignment_id) ?? []
      rows.push(row)
      submissionsByAssignment.set(row.assignment_id, rows)
    }
    const progressByActivity = new Map<string, ProgressStatusRow[]>()
    for (const row of (progressResult.data ?? []) as Array<ProgressStatusRow & { activity_id: string }>) {
      const rows = progressByActivity.get(row.activity_id) ?? []
      rows.push(row)
      progressByActivity.set(row.activity_id, rows)
    }

    activityCards = assignments.map((assignment) => {
      const targets = targetsOf(assignment, studentIds)
      const isFreeResponse = assignment.activity?.template === 'free-response'
      const stats = isFreeResponse
        ? computeFreeResponseStats(targets, submissionsByAssignment.get(assignment.id) ?? [])
        : computeGameStats(targets, progressByActivity.get(assignment.activity_id) ?? [])
      return {
        id: `assignment-${assignment.id}`,
        kind: isFreeResponse ? 'free-response' : 'game',
        title: assignment.activity?.title ?? '',
        thumbnailUrl: assignment.activity?.thumbnail_url ?? null,
        targetsWholeClass: !assignment.student_id,
        targetCount: targets.length,
        dueDate: assignment.due_date,
        createdAt: assignment.created_at ?? new Date(0).toISOString(),
        reviewCount: stats.kind === 'free-response' ? stats.submitted : 0,
        stats,
        refId: assignment.id,
        assignmentId: assignment.id,
        archivedAt: assignment.archived_at,
      } satisfies ClassActivityCard
    })
  }

  return [...activityCards, ...pathCards]
}
