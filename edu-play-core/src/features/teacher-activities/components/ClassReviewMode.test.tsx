import { MantineProvider } from '@mantine/core'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ToastProvider } from '@/shared/components/ui/kit'
import { ClassReviewMode } from './ClassReviewMode'
import type { TeacherReviewQueueItem } from '../types'

vi.mock('../actions', () => ({
  reviewActivitySubmission: vi.fn(async () => ({ success: true })),
}))

function item(id: string, studentName: string): TeacherReviewQueueItem {
  return {
    submissionId: id, assignmentId: 'as', activityId: 'ac', activityTitle: 'Desenează familia ta',
    studentId: id, studentName, studentUsername: id, className: null, attemptNumber: 1,
    submittedAt: '2026-12-01T10:00:00.000Z', text: `Răspuns ${studentName}`, drawingArtifactId: null,
    drawingUrl: null, voiceArtifactId: null, voiceUrl: null, voiceDurationMs: null, shareWithFamilyOnApproval: false,
  }
}

function renderMode(items: TeacherReviewQueueItem[]) {
  return render(
    <MantineProvider>
      <ToastProvider>
        <ClassReviewMode items={items} backHref="/back" />
      </ToastProvider>
    </MantineProvider>,
  )
}

describe('<ClassReviewMode />', () => {
  it('shows progress and navigates with arrow keys', () => {
    renderMode([item('1', 'Ana'), item('2', 'Dan'), item('3', 'Ioana')])

    expect(screen.getByText('1 din 3')).toBeInTheDocument()
    expect(screen.getByText('Răspuns Ana')).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(screen.getByText('2 din 3')).toBeInTheDocument()
    expect(screen.getByText('Răspuns Dan')).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(screen.getByText('1 din 3')).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(screen.getByText('1 din 3')).toBeInTheDocument()
  })

  it('ignores arrows while typing feedback', () => {
    renderMode([item('1', 'Ana'), item('2', 'Dan')])
    const feedback = screen.getByLabelText('Feedback pentru elev')
    fireEvent.keyDown(feedback, { key: 'ArrowRight' })
    expect(screen.getByText('1 din 2')).toBeInTheDocument()
  })

  it('names its navigation buttons and shows the empty state with no items', () => {
    const { unmount } = renderMode([item('1', 'Ana'), item('2', 'Dan')])
    expect(screen.getByRole('button', { name: 'Lucrarea următoare' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Lucrarea anterioară' })).toBeDisabled()
    unmount()

    renderMode([])
    expect(screen.getByText('Nimic de revizuit')).toBeInTheDocument()
  })
})
