import { MantineProvider } from '@mantine/core'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { ToastProvider } from '@/shared/components/ui/kit'
import { ROUTES } from '@/shared/lib/constants'
import { ClassActivitiesPanel } from './ClassActivitiesPanel'
import type { ClassActivityCard } from '../queries/class-activity-stats'

const archiveMock = vi.fn()
const unarchiveMock = vi.fn()
const archivePathMock = vi.fn()
const unarchivePathMock = vi.fn()
vi.mock('../actions/assignment-actions', () => ({
  archivePathAssignment: (input: unknown) => archivePathMock(input),
  unarchivePathAssignment: (input: unknown) => unarchivePathMock(input),
  archiveAssignment: (input: unknown) => archiveMock(input),
  unarchiveAssignment: (input: unknown) => unarchiveMock(input),
}))

const now = new Date('2026-12-02T12:00:00.000Z')

const cards: ClassActivityCard[] = [
  {
    id: 'assignment-1', kind: 'free-response', title: 'Desenează familia ta', targetsWholeClass: true, targetCount: 22,
    dueDate: null, createdAt: '2026-12-02T09:00:00.000Z', reviewCount: 7, refId: 'a1',
    stats: { kind: 'free-response', approved: 5, submitted: 7, needsRevision: 2, inProgress: 0, notStarted: 8 },
  },
  {
    id: 'assignment-2', kind: 'game', title: 'Fructe colorate', targetsWholeClass: false, targetCount: 3,
    dueDate: '2026-12-03T12:00:00.000Z', createdAt: '2026-12-01T09:00:00.000Z', reviewCount: 0, refId: 'a2',
    stats: { kind: 'game', completed: 2, inProgress: 1, notStarted: 0, meanScore: 82 },
  },
]

function renderPanel(list: ClassActivityCard[]) {
  return render(
    <MantineProvider>
      <ToastProvider>
        <ClassActivitiesPanel classId="class-1" cards={list} now={now} />
      </ToastProvider>
    </MantineProvider>,
  )
}

describe('<ClassActivitiesPanel />', () => {
  it('renders real cards with counts, text-equivalent bars and state-dependent actions', () => {
    renderPanel(cards)

    expect(screen.getByRole('heading', { name: 'Desenează familia ta' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: '5 aprobate, 7 de revizuit, 2 de refăcut, 8 neîncepute' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Revizuiește 7' })).toHaveAttribute(
      'href',
      `${ROUTES.TEACHER.CLASS_REVIEW('class-1')}?assignment=a1`,
    )
    expect(screen.getByText(/Toată clasa/)).toBeInTheDocument()
    expect(screen.getByText(/3 elevi · scor mediu 82%/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Vezi rezultate' })).toHaveAttribute('href', ROUTES.TEACHER.ASSIGNMENT('a2'))
    expect(screen.getByText('Fără termen')).toBeInTheDocument()
  })

  it('exposes the filters with counts, Arhivate included', () => {
    renderPanel(cards)
    const group = screen.getByRole('group', { name: 'Filtrează activitățile' })
    expect(within(group).getByRole('button', { name: 'Necesită revizuire, 1' })).toBeInTheDocument()
    expect(within(group).getByRole('button', { name: 'Cu termen săptămâna asta, 1' })).toBeInTheDocument()
    expect(within(group).getByRole('button', { name: 'Arhivate, 0' })).toBeInTheDocument()
  })

  it('renders the thumbnail and falls back to the kind tile when it fails to load', () => {
    const { container } = renderPanel([{ ...cards[0], thumbnailUrl: '/thumbnails/missing.png' }])
    const image = container.querySelector('img')
    expect(image).toHaveAttribute('src', expect.stringContaining('/thumbnails/missing.png'))
    fireEvent.error(image as HTMLImageElement)
    expect(container.querySelector('img')).toBeNull()
  })

  it('shows one sentence and one CTA when empty', () => {
    renderPanel([])
    expect(screen.getByText('Nu ai atribuit încă nicio activitate acestei clase.')).toBeInTheDocument()
    expect(screen.getAllByRole('link')).toHaveLength(1)
  })

  it('shows an archive control on activity cards and an overdue label on past-due ones', () => {
    renderPanel([{ ...cards[1], id: 'assignment-3', refId: 'a3', dueDate: '2026-11-30T12:00:00.000Z' }, cards[0]])
    expect(screen.getByText('Termen depășit')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Acțiuni pentru/ })).toHaveLength(2)
  })

  it('archives optimistically, moves the card to Arhivate and confirms with a toast', async () => {
    archiveMock.mockResolvedValue({ success: true })
    renderPanel(cards)

    await userEvent.click(screen.getByRole('button', { name: 'Acțiuni pentru Desenează familia ta' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Arhivează' }))

    expect(archiveMock).toHaveBeenCalledWith({ assignmentId: 'a1', classId: 'class-1' })
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Desenează familia ta' })).not.toBeInTheDocument())
    expect(await screen.findByText('„Desenează familia ta” a fost arhivată.')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Arhivate, 1' }))
    expect(screen.getByRole('heading', { name: 'Desenează familia ta' })).toBeInTheDocument()
  })

  it('rolls the card back and shows an error toast when archiving fails', async () => {
    archiveMock.mockResolvedValue({ success: false, error: 'Nu am putut arhiva activitatea.' })
    renderPanel(cards)

    await userEvent.click(screen.getByRole('button', { name: 'Acțiuni pentru Desenează familia ta' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Arhivează' }))

    expect(await screen.findByText('Nu am putut arhiva activitatea.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Desenează familia ta' })).toBeInTheDocument()
  })

  describe('learning-path cards', () => {
    const pathCard: ClassActivityCard = {
      id: 'path-lpa1', kind: 'path', title: 'Povestea literelor', targetsWholeClass: true, targetCount: 22,
      dueDate: null, createdAt: '2026-12-02T08:00:00.000Z', reviewCount: 0, refId: 'path-1', assignmentId: 'lpa1',
      stats: { kind: 'path', meanProgress: 40, completed: 2, notStarted: 10, totalSteps: 5 },
    }

    it('archives a path card with the path-assignment id, optimistically, and toasts', async () => {
      archivePathMock.mockResolvedValue({ success: true })
      renderPanel([pathCard])

      await userEvent.click(screen.getByRole('button', { name: 'Acțiuni pentru Povestea literelor' }))
      await userEvent.click(await screen.findByRole('menuitem', { name: 'Arhivează' }))

      expect(archivePathMock).toHaveBeenCalledWith({ assignmentId: 'lpa1', classId: 'class-1' })
      expect(archiveMock).not.toHaveBeenCalled()
      await waitFor(() => expect(screen.queryByRole('heading', { name: 'Povestea literelor' })).not.toBeInTheDocument())
      expect(await screen.findByText('„Povestea literelor” a fost arhivată.')).toBeInTheDocument()
    })

    it('unarchives an archived path card from the Arhivate filter', async () => {
      unarchivePathMock.mockResolvedValue({ success: true })
      renderPanel([{ ...pathCard, archivedAt: '2026-12-01T10:00:00.000Z' }])

      await userEvent.click(screen.getByRole('button', { name: 'Arhivate, 1' }))
      await userEvent.click(screen.getByRole('button', { name: 'Acțiuni pentru Povestea literelor' }))
      await userEvent.click(await screen.findByRole('menuitem', { name: 'Dezarhivează' }))

      expect(unarchivePathMock).toHaveBeenCalledWith({ assignmentId: 'lpa1', classId: 'class-1' })
      expect(await screen.findByText('„Povestea literelor” a fost dezarhivată.')).toBeInTheDocument()
    })

    it('rolls a path card back when archiving fails', async () => {
      archivePathMock.mockResolvedValue({ success: false, error: 'Nu am putut arhiva parcursul.' })
      renderPanel([pathCard])

      await userEvent.click(screen.getByRole('button', { name: 'Acțiuni pentru Povestea literelor' }))
      await userEvent.click(await screen.findByRole('menuitem', { name: 'Arhivează' }))

      expect(await screen.findByText('Nu am putut arhiva parcursul.')).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Povestea literelor' })).toBeInTheDocument()
    })
  })
})
