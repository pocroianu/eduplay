import { MantineProvider } from '@mantine/core'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ROUTES } from '@/shared/lib/constants'
import { ClassActivitiesPanel } from './ClassActivitiesPanel'
import type { ClassActivityCard } from '../queries/class-activity-stats'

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
      <ClassActivitiesPanel classId="class-1" cards={list} now={now} />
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

  it('exposes only the filters the data supports, with counts', () => {
    renderPanel(cards)
    const group = screen.getByRole('group', { name: 'Filtrează activitățile' })
    expect(within(group).getByRole('button', { name: 'Necesită revizuire, 1' })).toBeInTheDocument()
    expect(within(group).getByRole('button', { name: 'Cu termen săptămâna asta, 1' })).toBeInTheDocument()
    expect(within(group).queryByRole('button', { name: /Arhivate/ })).not.toBeInTheDocument()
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
})
