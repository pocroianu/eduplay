import { Icon } from '@/shared/components/ui/Icon';
import type { IconName } from '@/shared/components/ui/Icon.registry'
import { Card, EmptyState, TextLink } from '@/shared/components/ui/kit'
import { ROUTES } from '@/shared/lib/constants'
import { formatRelativeTime } from '@/lib/i18n/formatters'
import { formatCount, type PluralForms } from '@/lib/i18n/plural'
import { ADMIN_OVERVIEW_PANELS } from '@/features/admin/copy/overview'
import type { RecentAuditEntry } from '@/features/admin/queries'

export interface AdminActivityFeedProps {
  entries: RecentAuditEntry[]
}

/**
 * Last-10 audit feed for the admin overview. Renders nothing fancy — a
 * tone chip per row, the resource type, and the relative timestamp. The
 * "Vezi tot" link routes through to the full audit log surface so the
 * overview keeps to a glanceable summary.
 */
export function AdminActivityFeed({ entries }: AdminActivityFeedProps) {
  const copy = ADMIN_OVERVIEW_PANELS.activityFeed
  const groups = groupEntries(entries)

  return (
    <Card padding="sm" className="flex flex-col gap-4">
      <header className="flex items-center justify-between">
        <h2 className="font-headline text-lg font-bold text-on-surface">
          {copy.title}
        </h2>
        <TextLink href={ROUTES.ADMIN.AUDIT}>{copy.seeAll}</TextLink>
      </header>

      {groups.length === 0 ? (
        <EmptyState icon="ClipboardText" title={copy.emptyState} className="py-8" />
      ) : (
        <ul className="flex flex-col divide-y divide-outline-variant" role="list">
          {groups.map((group) => (
            <li key={group.key} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-deep"
                aria-hidden="true"
              >
                <Icon name={iconForResource(group.resourceType)} size={20} />
              </span>
              <p className="min-w-0 flex-1 truncate text-sm font-semibold text-on-surface">
                {labelForGroup(group)}
              </p>
              <p className="shrink-0 text-xs text-on-surface-variant">
                {group.when}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

interface EntryGroup {
  key: string
  resourceType: string
  label: string
  action: string | null
  when: string
  count: number
}

/**
 * Collapses consecutive audit rows that share the same label and the same
 * relative timestamp ("10 × Înregistrare · acum 3 zile") so a burst of
 * identical events reads as one line instead of a wall of duplicates.
 */
function groupEntries(entries: RecentAuditEntry[]): EntryGroup[] {
  const groups: EntryGroup[] = []
  for (const entry of entries) {
    const label = labelForEntry(entry)
    const when = formatRelativeTime(entry.occurredAt)
    const last = groups[groups.length - 1]
    if (last && last.label === label && last.when === when) {
      last.count += 1
      continue
    }
    groups.push({
      key: entry.id,
      resourceType: entry.resourceType,
      label,
      action: entry.action,
      when,
      count: 1,
    })
  }
  return groups
}

function iconForResource(resourceType: string): IconName {
  switch (resourceType) {
    case 'feature_flags':
      return 'ToggleRight'
    case 'profiles':
      return 'Users'
    case 'games':
      return 'GameController'
    case 'deletion_requests':
      return 'Gavel'
    case 'classes':
      return 'GraduationCap'
    default:
      return 'ListChecks'
  }
}

const RESOURCE_FORMS: Record<string, PluralForms> = {
  feature_flags: { one: 'funcționalitate', few: 'funcționalități', other: 'de funcționalități' },
  profiles: { one: 'utilizator', few: 'utilizatori', other: 'de utilizatori' },
  games: { one: 'joc', few: 'jocuri', other: 'de jocuri' },
  deletion_requests: { one: 'cerere de ștergere', few: 'cereri de ștergere', other: 'de cereri de ștergere' },
  classes: { one: 'clasă', few: 'clase', other: 'de clase' },
}
const DEFAULT_RESOURCE_FORMS: PluralForms = { one: 'înregistrare', few: 'înregistrări', other: 'de înregistrări' }

/** Single entries keep the "Resursă · acțiune" label; repeated ones read "10 înregistrări". */
function labelForGroup(group: EntryGroup): string {
  if (group.count === 1) return group.label
  const forms = RESOURCE_FORMS[group.resourceType] ?? DEFAULT_RESOURCE_FORMS
  const counted = formatCount(group.count, forms)
  return group.action ? `${counted} · ${humanAction(group.action)}` : counted
}

function labelForEntry(entry: RecentAuditEntry): string {
  if (entry.action) {
    return `${humanResource(entry.resourceType)} · ${humanAction(entry.action)}`
  }
  return humanResource(entry.resourceType)
}

function humanResource(resource: string): string {
  switch (resource) {
    case 'feature_flags':
      return 'Funcționalitate'
    case 'profiles':
      return 'Utilizator'
    case 'games':
      return 'Joc'
    case 'deletion_requests':
      return 'Cerere ștergere'
    case 'classes':
      return 'Clasă'
    default:
      return 'Înregistrare'
  }
}

function humanAction(action: string): string {
  return action.replace(/_/g, ' ')
}
