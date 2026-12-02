import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { MantineProvider } from '@mantine/core'
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ToastProvider } from '@/shared/components/ui/kit'
import { ROUTES } from '@/shared/lib/constants'
import { ClassTabContent } from './ClassDetailContent'
import type { ClassDetailData } from '../server'

const componentSource = readFileSync(
  resolve(process.cwd(), 'src/features/teacher-dashboard/components/ClassDetailContent.tsx'),
  'utf8',
)

function expectActiveClassTab(name: RegExp) {
  const tabNav = screen.getByRole('navigation', { name: 'Filele clasei Bradiceni' })

  expect(within(tabNav).getByRole('link', { name })).toHaveAttribute('aria-current', 'page')

  return tabNav
}

const emptyReview: ClassDetailData['review'] = {
  count: 0,
  oldestSubmittedAt: null,
  oldestStudentName: null,
  students: [],
  extraStudents: 0,
}

const classDetailData: ClassDetailData = {
  profile: {
    id: 'teacher-1',
    full_name: 'Geani Pocroianu',
    email: 'geani@example.com',
    role: 'teacher',
    avatar_url: null,
  },
  classData: {
    id: 'class-1',
    name: 'Bradiceni',
    description: 'Clasa de dimineață',
    grade_level: 'Clasa I',
    school_year: '2025-2026',
    is_active: true,
  },
  stats: {
    totalStudents: 2,
    activeStudents: 1,
    lessonsInProgress: 1,
    awardsToday: 1,
  },
  studentRoster: [
    {
      id: 'student-1',
      fullName: 'Sample Student',
      username: 'sample.student',
      avatarUrl: null,
      status: 'online',
      recentGameTitle: 'Introduction - "Long a" Sound-Spelling Board',
      recentGameTime: '2026-05-22T18:45:00.000Z',
      lessonProgress: 50,
      totalScore: 80,
    },
    {
      id: 'student-2',
      fullName: 'Grasu',
      username: 'grasu',
      avatarUrl: null,
      status: 'needs_help',
      recentGameTitle: 'Practice - Feelings',
      recentGameTime: '2026-05-22T19:45:00.000Z',
      lessonProgress: 0,
      totalScore: 10,
    },
  ],
  leaderboard: [
    {
      id: 'student-1',
      fullName: 'Sample Student',
      avatarUrl: null,
      totalScore: 80,
    },
  ],
  review: emptyReview,
  activityCards: [],
}

describe('<ClassTabContent />', () => {
  const renderClassTab = (activeTab: Parameters<typeof ClassTabContent>[0]['activeTab']) =>
    render(
      <MantineProvider><ToastProvider>
        <ClassTabContent data={classDetailData} activeTab={activeTab} />
      </ToastProvider></MantineProvider>,
    )

  it('renders shared EduPlay class workspace chrome', () => {
    renderClassTab('journal')

    expect(screen.getByTestId('class-workspace')).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Navigare EduPlay', hidden: true })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Bradiceni' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /^Adaugă$/ })).toHaveAttribute(
      'href',
      ROUTES.TEACHER.CLASS_JOURNAL_NEW('class-1'),
    )
    expect(screen.getByRole('link', { name: /Setările clasei/i })).toHaveAttribute(
      'href',
      ROUTES.TEACHER.CLASS_SETTINGS('class-1'),
    )

    const tabNav = expectActiveClassTab(/jurnal/i)
    expect(within(tabNav).getByRole('link', { name: /activități/i })).toHaveAttribute(
      'href',
      ROUTES.TEACHER.CLASS_ACTIVITIES('class-1'),
    )
    expect(within(tabNav).getByRole('link', { name: /catalog/i })).toHaveAttribute(
      'href',
      ROUTES.TEACHER.CLASS_GRADEBOOK('class-1'),
    )
    expect(within(tabNav).getByRole('link', { name: /de revizuit/i })).toHaveAttribute(
      'href',
      ROUTES.TEACHER.CLASS_REVIEW('class-1'),
    )

    const rosterNav = screen.getByRole('navigation', { name: 'Elevi jurnal' })
    expect(within(rosterNav).getByText('Jurnalul clasei')).toBeInTheDocument()
    expect(within(rosterNav).queryByText(/postări/)).not.toBeInTheDocument()
    expect(within(rosterNav).getByText('Sample Student')).toBeInTheDocument()
    expect(within(rosterNav).getByText('Grasu')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Adaugă elevi/i })).toHaveAttribute(
      'href',
      ROUTES.TEACHER.CLASS_STUDENT_NEW('class-1'),
    )
    expect(screen.getByRole('link', { name: /Invită familii/i })).toHaveAttribute(
      'href',
      ROUTES.TEACHER.CLASS_FAMILIES('class-1'),
    )
  })

  it('renders an honest empty Activities tab with one CTA and no fake numbers', () => {
    renderClassTab('activities')

    expect(screen.getByRole('heading', { name: 'Bradiceni' })).toBeInTheDocument()
    expectActiveClassTab(/activități/i)
    expect(screen.getByRole('heading', { name: 'Activități' })).toBeInTheDocument()
    expect(screen.getByText('Nu ai atribuit încă nicio activitate acestei clase.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Atribuie activitate/ })).toHaveAttribute(
      'href',
      `${ROUTES.TEACHER.ACTIVITIES}?classId=class-1`,
    )
    expect(screen.queryByText(/Finalizate/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Așteaptă revizuire/)).not.toBeInTheDocument()
    expect(screen.queryByText('Activitate de portofoliu')).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Lucrări care așteaptă feedback' })).not.toBeInTheDocument()
  })

  it('shows the review banner and tab badge when submissions await review', () => {
    render(
      <MantineProvider><ToastProvider>
        <ClassTabContent
          data={{
            ...classDetailData,
            review: {
              count: 7,
              oldestSubmittedAt: '2026-11-01T10:00:00.000Z',
              oldestStudentName: 'Ana M.',
              students: [{ id: 's1', name: 'Ana M.', avatarUrl: null }],
              extraStudents: 2,
            },
          }}
          activeTab="journal"
        />
      </ToastProvider></MantineProvider>,
    )

    const banner = screen.getByRole('region', { name: 'Lucrări care așteaptă feedback' })
    expect(within(banner).getByText('7 lucrări așteaptă feedback')).toBeInTheDocument()
    expect(within(banner).getByRole('link', { name: /Revizuiește pe rând/ })).toHaveAttribute(
      'href',
      ROUTES.TEACHER.CLASS_REVIEW('class-1'),
    )
    expect(screen.getByLabelText('7 lucrări de revizuit')).toBeInTheDocument()
  })

  it('renders the class journal like the EduPlay class-journal reference flow', () => {
    renderClassTab('journal')

    expectActiveClassTab(/jurnal/i)
    expect(screen.getByText('Filtrează după elev')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Jurnalul clasei' })).toBeInTheDocument()
    expect(screen.getAllByText('Sample Student').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Grasu').length).toBeGreaterThan(0)
    expect(screen.getByRole('link', { name: /^Adaugă$/ })).toHaveAttribute(
      'href',
      ROUTES.TEACHER.CLASS_JOURNAL_NEW('class-1'),
    )
    expect(screen.getByRole('button', { name: 'Dată' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dosare' })).toBeInTheDocument()
    expect(screen.getByText(/Nicio postare din jurnal/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Apreciază' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Comentează' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Arată mai multe/i })).not.toBeInTheDocument()
    expect(componentSource).not.toMatch(/<button\b/)
  })

  it('renders the gradebook upsell like the EduPlay class-gradebook reference flow', () => {
    renderClassTab('gradebook')

    expectActiveClassTab(/catalog/i)
    expect(screen.getByRole('heading', { name: 'Progresul clasei' })).toBeInTheDocument()
    expect(screen.getByText(/Vezi cine a terminat fiecare activitate/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /activează catalogul/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /află mai multe/i })).not.toBeInTheDocument()
    expect(screen.getByText(/notele și evaluările vor fi disponibile în curând/i)).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it.each(['activities', 'gradebook', 'review'] as const)('hides journal-only chrome on the %s tab', (tab) => {
    renderClassTab(tab)

    expect(screen.queryByRole('navigation', { name: 'Elevi jurnal' })).not.toBeInTheDocument()
    expect(screen.queryByText('Filtrează după elev')).not.toBeInTheDocument()
    // Roster actions stay reachable from the class header.
    expect(screen.getByRole('link', { name: /Adaugă elevi/i })).toHaveAttribute(
      'href',
      ROUTES.TEACHER.CLASS_STUDENT_NEW('class-1'),
    )
    expect(screen.getByRole('link', { name: /Invită familii/i })).toHaveAttribute(
      'href',
      ROUTES.TEACHER.CLASS_FAMILIES('class-1'),
    )
  })
})
