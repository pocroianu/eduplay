import { notFound, redirect } from 'next/navigation'
import { getClassAssignmentIds, getClassDetailData } from '@/features/teacher-dashboard/server'
import { ClassTabContent } from '@/features/teacher-dashboard'
import { ClassReviewMode } from '@/features/teacher-activities'
import { getTeacherReviewQueue } from '@/features/teacher-activities/server'
import { createClient } from '@/lib/supabase/server'
import { I18nProvider } from '@/lib/i18n/I18nProvider'
import { getServerLanguage, preloadNamespaces } from '@/lib/i18n/server'
import { ROUTES } from '@/shared/lib/constants'

export default async function ClassReviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ classId: string }>
  searchParams: Promise<{ assignment?: string }>
}) {
  const { classId } = await params
  const { assignment } = await searchParams
  const data = await getClassDetailData(classId)

  if (!data) {
    redirect(ROUTES.AUTH.LOGIN)
  }

  if (data === 'not-found') {
    notFound()
  }

  const supabase = await createClient()
  const assignmentIds = await getClassAssignmentIds(
    supabase,
    data.profile.id,
    classId,
    data.studentRoster.map((student) => student.id),
  )
  // Optional narrowing to one assignment (from "Revizuiește N" on a card).
  const scopedIds = assignment ? assignmentIds.filter((id) => id === assignment) : assignmentIds
  const items = await getTeacherReviewQueue(supabase, data.profile.id, { assignmentIds: scopedIds })

  const lang = await getServerLanguage()
  const resources = await preloadNamespaces(lang, ['teacher'])

  return (
    <I18nProvider lang={lang} resources={resources}>
      <ClassTabContent data={data} activeTab="review">
        <ClassReviewMode
          key={assignment ?? 'all'}
          items={items}
          backHref={ROUTES.TEACHER.CLASS_ACTIVITIES(classId)}
        />
      </ClassTabContent>
    </I18nProvider>
  )
}
