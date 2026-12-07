import { Badge, StatBlock } from '@/shared/components/ui/kit'
import { formatNumber } from '@/lib/i18n/formatters'
import { ADMIN_OVERVIEW_STATS } from '@/features/admin/copy/overview'
import type { AdminOverviewSnapshot } from '@/features/admin/queries'

export interface AdminStatStripProps {
  snapshot: Pick<
    AdminOverviewSnapshot,
    'activeUsers' | 'publishedGames' | 'gdprOpen' | 'auditIncidents'
  >
}

/**
 * Four-up overview stats for the admin home: active users (7d), published
 * games, open GDPR requests, and 24h audit incidents. Wraps `StatBlock` from
 * the kit so re-skins (Duo polish, alt themes) flow through without per-page
 * edits. Responsive grid: 1-up mobile, 2x2 tablet, 4-up desktop.
 */
export function AdminStatStrip({ snapshot }: AdminStatStripProps) {
  const { activeUsers, publishedGames, gdprOpen, auditIncidents } = snapshot
  const gdprBadge = gdprOpen.count > 0
  const auditTone: 'warning' | 'primary' = auditIncidents.count > 0 ? 'warning' : 'primary'
  const isHealthy = gdprOpen.count === 0 && auditIncidents.count === 0

  return (
    <section
      aria-label="Statistici platformă"
      className="flex flex-col gap-3 rounded-2xl bg-gold-soft p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="font-headline text-sm font-bold text-on-surface">
          Starea platformei
        </p>
        <Badge tone={isHealthy ? 'success' : 'warning'}>
          {isHealthy
            ? 'Operațional · 0 alerte'
            : `${gdprOpen.count + auditIncidents.count} de verificat`}
        </Badge>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatBlock
          className="h-full"
          label={ADMIN_OVERVIEW_STATS.activeUsers.label}
          value={formatNumber(activeUsers.count)}
          icon="TrendUp"
          variant="primary"
        />

        <StatBlock
          className="h-full"
          label={ADMIN_OVERVIEW_STATS.publishedGames.label}
          value={`${formatNumber(publishedGames.published)} / ${formatNumber(publishedGames.total)}`}
          icon="GameController"
          variant="primary"
        />

        <div className="relative">
          <StatBlock
            className="h-full"
            label={ADMIN_OVERVIEW_STATS.gdprOpen.label}
            value={formatNumber(gdprOpen.count)}
            icon="Gavel"
            variant="secondary"
          />
          {gdprBadge && (
            <span className="absolute top-3 right-3">
              <Badge tone="warning">Atenție</Badge>
            </span>
          )}
        </div>

        <StatBlock
          className="h-full"
          label={ADMIN_OVERVIEW_STATS.auditIncidents.label}
          value={formatNumber(auditIncidents.count)}
          icon="ListChecks"
          variant={auditTone}
        />
      </div>
    </section>
  )
}
