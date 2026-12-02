import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createClient } from '@/lib/supabase/server'
import { archivePathAssignment, unarchivePathAssignment } from '../assignment-actions'

vi.mock('@/lib/supabase/server', () => ({ createClient: vi.fn() }))

const revalidatePathMock = vi.fn()
vi.mock('next/cache', () => ({
  revalidatePath: (...args: unknown[]) => revalidatePathMock(...args),
}))

const TEACHER_ID = '11111111-1111-4111-8111-111111111111'
const ASSIGNMENT_ID = '22222222-2222-4222-8222-222222222222'
const CLASS_ID = '33333333-3333-4333-8333-333333333333'

function mockSupabase({
  role = 'teacher',
  updated = [{ id: ASSIGNMENT_ID }],
}: { role?: string; updated?: Array<{ id: string }> } = {}) {
  const calls: { table?: string; payload?: Record<string, unknown>; eq: Array<[string, unknown]> } = { eq: [] }
  const updateChain = {
    eq(column: string, value: unknown) {
      calls.eq.push([column, value])
      return updateChain
    },
    select: () => Promise.resolve({ data: updated, error: null }),
  }
  const client = {
    auth: { getUser: () => Promise.resolve({ data: { user: { id: TEACHER_ID } } }) },
    from: (table: string) => {
      if (table === 'profiles') {
        return { select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { role } }) }) }) }
      }
      calls.table = table
      return {
        update: (payload: Record<string, unknown>) => {
          calls.payload = payload
          return updateChain
        },
      }
    },
  }
  vi.mocked(createClient).mockResolvedValue(client as never)
  return calls
}

describe('archivePathAssignment / unarchivePathAssignment', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('sets archived_at on learning_path_assignments and revalidates class pages', async () => {
    const calls = mockSupabase()
    const result = await archivePathAssignment({ assignmentId: ASSIGNMENT_ID, classId: CLASS_ID })

    expect(result).toEqual({ success: true, data: { id: ASSIGNMENT_ID } })
    expect(calls.table).toBe('learning_path_assignments')
    expect(typeof calls.payload?.archived_at).toBe('string')
    expect(calls.eq).toEqual([['id', ASSIGNMENT_ID]])
    expect(revalidatePathMock).toHaveBeenCalledWith(`/teacher/classes/${CLASS_ID}`, 'layout')
  })

  it('clears archived_at when unarchiving', async () => {
    const calls = mockSupabase()
    const result = await unarchivePathAssignment({ assignmentId: ASSIGNMENT_ID, classId: CLASS_ID })

    expect(result.success).toBe(true)
    expect(calls.payload).toEqual({ archived_at: null })
  })

  it('rejects invalid input without touching the database', async () => {
    const result = await archivePathAssignment({ assignmentId: 'nope', classId: CLASS_ID })
    expect(result.success).toBe(false)
    expect(createClient).not.toHaveBeenCalled()
  })

  it('rejects non-teachers', async () => {
    mockSupabase({ role: 'student' })
    const result = await archivePathAssignment({ assignmentId: ASSIGNMENT_ID, classId: CLASS_ID })
    expect(result.success).toBe(false)
    expect(revalidatePathMock).not.toHaveBeenCalled()
  })

  it("fails when RLS matches no row (another teacher's assignment)", async () => {
    mockSupabase({ updated: [] })
    const result = await unarchivePathAssignment({ assignmentId: ASSIGNMENT_ID, classId: CLASS_ID })
    expect(result).toEqual({ success: false, error: 'Nu am putut dezarhiva parcursul.' })
    expect(revalidatePathMock).not.toHaveBeenCalled()
  })
})
