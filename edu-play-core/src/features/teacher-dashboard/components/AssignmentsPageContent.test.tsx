import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MantineProvider } from '@mantine/core'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ToastProvider } from '@/shared/components/ui/kit'
import { AssignmentsPageContent } from './AssignmentsPageContent'
import type { AssignmentRow } from '../queries'

const archiveMock = vi.fn()
const unarchiveMock = vi.fn()
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { title?: string }) => (opts?.title ? `${key}:${opts.title}` : key),
  }),
}))
vi.mock('../actions/assignment-actions', () => ({
  deleteAssignment: vi.fn().mockResolvedValue({ success: false }),
  archiveAssignment: (input: unknown) => archiveMock(input),
  unarchiveAssignment: (input: unknown) => unarchiveMock(input),
}))
vi.mock('./TeacherActivityPicker', () => ({ TeacherActivityPicker: () => null }))

function row(overrides: Partial<AssignmentRow> & { id: string; title: string }): AssignmentRow {
  const { title, ...rest } = overrides
  return {
    teacher_id: 't', activity_id: 'g', version_id: 'v', class_id: null, student_id: null, due_date: null,
    is_mandatory: false, created_at: null, updated_at: null, class: null, student: null,
    activity: { id: 'g', title, category: null, difficulty: null, thumbnail_url: null },
    ...rest,
  }
}

function renderPage(assignments: AssignmentRow[]) {
  return render(
    <MantineProvider>
      <ToastProvider>
        <AssignmentsPageContent
          profile={{ id: 't', full_name: 'T', email: '', role: 'teacher' }}
          classes={[]}
          assignments={assignments}
        />
      </ToastProvider>
    </MantineProvider>,
  )
}

beforeEach(() => {
  archiveMock.mockReset()
  unarchiveMock.mockReset()
})

describe('AssignmentsPageContent', () => {
  it('keeps the confirmation open and reports a failed deletion', async () => {
    renderPage([row({ id: 'a', title: 'Fructe' })])
    fireEvent.click(screen.getByRole('button', { name: 'assignments.delete' }))
    const dialog = screen.getByRole('alertdialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'assignments.deleteConfirm.confirm' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Nu am putut șterge. Încearcă din nou.')
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
  })

  it('hides archived assignments by default and lists them under Arhivate', () => {
    renderPage([
      row({ id: 'a', title: 'Fructe' }),
      row({ id: 'b', title: 'Culori', archived_at: '2026-12-01T10:00:00.000Z' }),
    ])
    expect(screen.getByRole('heading', { name: 'Fructe' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Culori' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /assignments\.view\.archived/ }))
    expect(screen.getByRole('heading', { name: 'Culori' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Fructe' })).not.toBeInTheDocument()
  })

  it('archives optimistically and rolls back when the action fails', async () => {
    archiveMock.mockResolvedValue({ success: false, error: 'Nu am putut arhiva activitatea.' })
    renderPage([row({ id: 'a', title: 'Fructe' })])

    fireEvent.click(screen.getByRole('button', { name: 'assignments.archive' }))
    expect(archiveMock).toHaveBeenCalledWith({ assignmentId: 'a', classId: undefined })
    expect(await screen.findByText('Nu am putut arhiva activitatea.')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Fructe' })).toBeInTheDocument())
  })

  it('unarchives from the archived view', async () => {
    unarchiveMock.mockResolvedValue({ success: true })
    renderPage([row({ id: 'b', title: 'Culori', class_id: 'c1', archived_at: '2026-12-01T10:00:00.000Z' })])

    fireEvent.click(screen.getByRole('button', { name: /assignments\.view\.archived/ }))
    fireEvent.click(screen.getByRole('button', { name: 'assignments.unarchive' }))

    expect(unarchiveMock).toHaveBeenCalledWith({ assignmentId: 'b', classId: 'c1' })
    expect(await screen.findByText('assignments.toast.unarchived:Culori')).toBeInTheDocument()
    expect(screen.getByText('assignments.empty.archivedTitle')).toBeInTheDocument()
  })
})
