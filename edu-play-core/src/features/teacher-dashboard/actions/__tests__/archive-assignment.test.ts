import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createClient } from '@/lib/supabase/server'
import { archiveAssignment, unarchiveAssignment } from '../assignment-actions'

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
  const calls: { payload?: Record<string, unknown>; eq: Array<[string, unknown]> } = { eq: [] }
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

describe('archiveAssignment / unarchiveAssignment', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("sets archived_at on the teacher's own assignment and revalidates class pages", async () => {
    const calls = mockSupabase()
    const result = await archiveAssignment({ assignmentId: ASSIGNMENT_ID, classId: CLASS_ID })

    expect(result).toEqual({ success: true, data: { id: ASSIGNMENT_ID } })
    expect(typeof calls.payload?.archived_at).toBe('string')
    expect(calls.eq).toEqual([['id', ASSIGNMENT_ID], ['teacher_id', TEACHER_ID]])
    expect(revalidatePathMock).toHaveBeenCalledWith(`/teacher/classes/${CLASS_ID}`, 'layout')
  })

  it('clears archived_at when unarchiving', async () => {
    const calls = mockSupabase()
    const result = await unarchiveAssignment({ assignmentId: ASSIGNMENT_ID, classId: CLASS_ID })

    expect(result.success).toBe(true)
    expect(calls.payload).toEqual({ archived_at: null })
  })

  it('rejects invalid input without touching the database', async () => {
    const result = await archiveAssignment({ assignmentId: 'nope', classId: CLASS_ID })
    expect(result.success).toBe(false)
    expect(createClient).not.toHaveBeenCalled()
  })

  it('rejects non-teachers', async () => {
    mockSupabase({ role: 'student' })
    const result = await archiveAssignment({ assignmentId: ASSIGNMENT_ID, classId: CLASS_ID })
    expect(result.success).toBe(false)
    expect(revalidatePathMock).not.toHaveBeenCalled()
  })

  it("fails when RLS matches no row (not the teacher's assignment)", async () => {
    mockSupabase({ updated: [] })
    const result = await archiveAssignment({ assignmentId: ASSIGNMENT_ID, classId: CLASS_ID })
    expect(result).toEqual({ success: false, error: 'Nu am putut arhiva activitatea.' })
    expect(revalidatePathMock).not.toHaveBeenCalled()
  })
})
