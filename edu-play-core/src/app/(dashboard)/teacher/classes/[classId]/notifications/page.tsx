import { redirect } from 'next/navigation'
import { ROUTES } from '@/shared/lib/constants'

/** The notifications tab was replaced by the review queue. */
export default async function ClassNotificationsPage({
  params,
}: {
  params: Promise<{ classId: string }>
}) {
  const { classId } = await params
  redirect(ROUTES.TEACHER.CLASS_REVIEW(classId))
}
