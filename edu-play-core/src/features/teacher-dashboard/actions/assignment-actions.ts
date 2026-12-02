'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import {
  createAssignmentSchema,
  updateAssignmentSchema,
} from '@/features/api/schemas/assignment.schema'
import { createTeacherAssignment } from '../assignments/create-assignment'
import { ROUTES } from '@/shared/lib/constants'

export interface AssignmentActionResult {
  success: boolean
  error?: string
  data?: { id: string; ids?: string[] }
}

async function getTeacherUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'teacher') return null
  return { supabase, userId: user.id }
}

export async function createAssignment(input: unknown): Promise<AssignmentActionResult> {
  const parsed = createAssignmentSchema.safeParse(input)
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Date invalide' }
  const auth = await getTeacherUser()
  if (!auth) return { success: false, error: 'Nu ești autentificat ca profesor' }
  let result: Awaited<ReturnType<typeof createTeacherAssignment>>
  try {
    result = await createTeacherAssignment(auth.supabase, auth.userId, parsed.data)
  } catch {
    return { success: false, error: 'Nu am putut crea tema. Verifică activitatea și elevii selectați.' }
  }
  revalidatePath(ROUTES.TEACHER.ASSIGNMENTS)
  for (const classId of result.classIds) revalidatePath(ROUTES.TEACHER.CLASS(classId))
  const ids = result.assignments.map(row => row.id)
  return { success: true, data: { id: ids[0], ids } }
}

export async function updateAssignment(
  assignmentId: string,
  input: unknown,
): Promise<AssignmentActionResult> {
  const parsed = updateAssignmentSchema.safeParse(input)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? 'Date invalide' }
  }

  const auth = await getTeacherUser()
  if (!auth) {
    return { success: false, error: 'Nu ești autentificat ca profesor' }
  }

  const { supabase, userId } = auth

  const updateData: Record<string, unknown> = {}
  if (parsed.data.dueDate !== undefined) updateData.due_date = parsed.data.dueDate
  if (parsed.data.isMandatory !== undefined) updateData.is_mandatory = parsed.data.isMandatory

  const { error } = await supabase
    .from('assignments')
    .update(updateData)
    .eq('id', assignmentId)
    .eq('teacher_id', userId)

  if (error) {
    console.error('updateAssignment error:', error)
    return { success: false, error: 'Eroare la actualizarea temei' }
  }

  revalidatePath(ROUTES.TEACHER.ASSIGNMENTS)
  return { success: true, data: { id: assignmentId } }
}

export async function deleteAssignment(
  assignmentId: string,
): Promise<AssignmentActionResult> {
  const auth = await getTeacherUser()
  if (!auth) {
    return { success: false, error: 'Nu ești autentificat ca profesor' }
  }

  const { supabase, userId } = auth

  const { error } = await supabase
    .from('assignments')
    .delete()
    .eq('id', assignmentId)
    .eq('teacher_id', userId)

  if (error) {
    console.error('deleteAssignment error:', error)
    return { success: false, error: 'Eroare la ștergerea temei' }
  }

  revalidatePath(ROUTES.TEACHER.ASSIGNMENTS)
  return { success: true, data: { id: assignmentId } }
}

const archiveAssignmentSchema = z.object({
  assignmentId: z.string().uuid(),
  /** Omitted for assignments targeting a single student. */
  classId: z.string().uuid().optional(),
})

async function setAssignmentArchived(
  input: unknown,
  archived: boolean,
): Promise<AssignmentActionResult> {
  const parsed = archiveAssignmentSchema.safeParse(input)
  if (!parsed.success) return { success: false, error: 'Date invalide' }

  const auth = await getTeacherUser()
  if (!auth) return { success: false, error: 'Nu ești autentificat ca profesor' }

  const { supabase, userId } = auth
  const { data, error } = await supabase
    .from('assignments')
    .update({ archived_at: archived ? new Date().toISOString() : null })
    .eq('id', parsed.data.assignmentId)
    .eq('teacher_id', userId)
    .select('id')

  if (error || !data || data.length === 0) {
    if (error) console.error('setAssignmentArchived error:', error)
    return {
      success: false,
      error: archived ? 'Nu am putut arhiva activitatea.' : 'Nu am putut dezarhiva activitatea.',
    }
  }

  revalidatePath(ROUTES.TEACHER.ASSIGNMENTS)
  if (parsed.data.classId) revalidatePath(ROUTES.TEACHER.CLASS(parsed.data.classId), 'layout')
  return { success: true, data: { id: parsed.data.assignmentId } }
}

export async function archiveAssignment(input: unknown): Promise<AssignmentActionResult> {
  return setAssignmentArchived(input, true)
}

export async function unarchiveAssignment(input: unknown): Promise<AssignmentActionResult> {
  return setAssignmentArchived(input, false)
}

async function setPathAssignmentArchived(
  input: unknown,
  archived: boolean,
): Promise<AssignmentActionResult> {
  // Same shape as assignments: `assignmentId` is the learning_path_assignments row id.
  const parsed = archiveAssignmentSchema.safeParse(input)
  if (!parsed.success) return { success: false, error: 'Date invalide' }

  const auth = await getTeacherUser()
  if (!auth) return { success: false, error: 'Nu ești autentificat ca profesor' }

  // Ownership is enforced by the "Teachers manage own learning_path_assignments" RLS policy.
  const { data, error } = await auth.supabase
    .from('learning_path_assignments')
    .update({ archived_at: archived ? new Date().toISOString() : null })
    .eq('id', parsed.data.assignmentId)
    .select('id')

  if (error || !data || data.length === 0) {
    if (error) console.error('setPathAssignmentArchived error:', error)
    return {
      success: false,
      error: archived ? 'Nu am putut arhiva parcursul.' : 'Nu am putut dezarhiva parcursul.',
    }
  }

  revalidatePath(ROUTES.TEACHER.ASSIGNMENTS)
  if (parsed.data.classId) revalidatePath(ROUTES.TEACHER.CLASS(parsed.data.classId), 'layout')
  return { success: true, data: { id: parsed.data.assignmentId } }
}

export async function archivePathAssignment(input: unknown): Promise<AssignmentActionResult> {
  return setPathAssignmentArchived(input, true)
}

export async function unarchivePathAssignment(input: unknown): Promise<AssignmentActionResult> {
  return setPathAssignmentArchived(input, false)
}
