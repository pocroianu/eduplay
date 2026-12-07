import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ROUTES } from '@/shared/lib/constants'
import { getAdminOverviewSnapshot } from '@/features/admin/queries'
import { AdminPageHeader } from '@/features/admin/components/overview/AdminPageHeader'
import { AdminStatStrip } from '@/features/admin/components/overview/AdminStatStrip'
import { AdminActivityFeed } from '@/features/admin/components/overview/AdminActivityFeed'
import { AdminQuickShortcuts } from '@/features/admin/components/overview/AdminQuickShortcuts'
import { AdminRecentReleases } from '@/features/admin/components/overview/AdminRecentReleases'
import { Card, TextLink } from '@/shared/components/ui/kit'

export const dynamic = 'force-dynamic'

export default async function AdminOverviewPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(ROUTES.AUTH.LOGIN)
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single()

  const fullName = profile?.full_name ?? 'Administrator'
  const snapshot = await getAdminOverviewSnapshot(supabase)
  const publishedPct =
    snapshot.publishedGames.total > 0
      ? Math.round((snapshot.publishedGames.published / snapshot.publishedGames.total) * 100)
      : 0

  return (
    <div data-testid="admin-overview-page" className="flex flex-col gap-6">
      <AdminPageHeader fullName={fullName} />

      <AdminStatStrip snapshot={snapshot} />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          <AdminActivityFeed entries={snapshot.recentAuditEntries} />

          <Card padding="sm" className="flex flex-col gap-4">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-lg font-bold text-on-surface">
                Acoperire conținut și conformitate
              </h2>
              <TextLink href={ROUTES.ADMIN.ACTIVITIES}>Catalog activități</TextLink>
            </header>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-surface-container p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-on-surface-variant">
                    Jocuri publicate
                  </span>
                  <span className="text-sm font-bold tabular-nums text-on-surface">
                    {publishedPct}%
                  </span>
                </div>
                <div
                  className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-surface-container-lowest"
                  role="progressbar"
                  aria-label="Procent jocuri publicate"
                  aria-valuenow={publishedPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.max(4, publishedPct)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs font-medium text-on-surface-variant">
                  {snapshot.publishedGames.published} publicate din {snapshot.publishedGames.total} totale
                </p>
              </div>

              <div className="rounded-xl bg-surface-container p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-on-surface-variant">
                    Conformitate GDPR
                  </span>
                  <TextLink href={ROUTES.ADMIN.PRIVACY}>Verifică</TextLink>
                </div>
                <p className="mt-2 font-headline text-xl font-bold tabular-nums text-on-surface">
                  {snapshot.gdprOpen.count === 0
                    ? '0 cereri deschise'
                    : `${snapshot.gdprOpen.count} în așteptare`}
                </p>
                <p className="mt-1 text-xs font-medium text-on-surface-variant">
                  {snapshot.auditIncidents.count === 0
                    ? 'Niciun incident de audit în ultimele 24h.'
                    : `${snapshot.auditIncidents.count} incidente de audit în ultimele 24h.`}
                </p>
              </div>
            </div>
          </Card>
        </div>

        <aside className="flex min-w-0 flex-col gap-6">
          <AdminQuickShortcuts />
          <AdminRecentReleases changes={snapshot.recentFlagChanges} />
        </aside>
      </div>
    </div>
  )
}
