import { PageHeader } from '@/shared/components/ui/kit'
import { ADMIN_OVERVIEW_HEADER, getAdminGreeting } from '@/features/admin/copy/overview'

export interface AdminPageHeaderProps {
  /** Display name shown in the greeting line. */
  fullName: string
  /** Defaults to `new Date()` — accept an injected value so tests stay deterministic. */
  now?: Date
}

/**
 * Header for the `/admin` overview surface: the shared kit `PageHeader` with
 * the time-of-day greeting as the title. Copy comes from `ADMIN_OVERVIEW_HEADER`
 * so the Romanian strings stay reviewed in one place.
 */
export function AdminPageHeader({ fullName, now }: AdminPageHeaderProps) {
  const greeting = ADMIN_OVERVIEW_HEADER.greeting(getAdminGreeting(now), fullName)

  return (
    <PageHeader
      eyebrow={ADMIN_OVERVIEW_HEADER.eyebrow}
      title={greeting}
      description={ADMIN_OVERVIEW_HEADER.subtitle}
    />
  )
}
