import Link from 'next/link'
import { Icon } from '@/shared/components/ui/Icon';
import { Card } from '@/shared/components/ui/kit'
import { ROUTES } from '@/shared/lib/constants'
import { ADMIN_OVERVIEW_PANELS } from '@/features/admin/copy/overview'

const SHORTCUT_ROUTES = [
  { href: ROUTES.ADMIN.USERS, icon: 'Users' },
  { href: ROUTES.ADMIN.FLAGS, icon: 'ToggleRight' },
  { href: ROUTES.ADMIN.PRIVACY, icon: 'Gavel' },
] as const

/**
 * Three quick navigation shortcuts beside the activity feed. Routes to the
 * users, feature-flags, and privacy admin surfaces. Copy comes from the
 * shared `ADMIN_OVERVIEW_PANELS.quickShortcuts.items` tuple — the order
 * matches `SHORTCUT_ROUTES` so we don't drift between copy and href.
 */
export function AdminQuickShortcuts() {
  const copy = ADMIN_OVERVIEW_PANELS.quickShortcuts

  return (
    <Card padding="sm" className="flex flex-col gap-2">
      <h2 className="px-2 pt-1 font-headline text-lg font-bold text-on-surface">
        {copy.title}
      </h2>
      <ul className="flex flex-col" role="list">
        {copy.items.map((item, index) => {
          const route = SHORTCUT_ROUTES[index]
          if (!route) return null
          return (
            <li key={route.href}>
              <Link
                href={route.href}
                className="focus-ring flex min-h-14 items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-surface-container"
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-deep"
                  aria-hidden="true"
                >
                  <Icon name={route.icon} size={20} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-bold text-on-surface">{item.label}</span>
                  <span className="text-xs text-on-surface-variant">{item.helper}</span>
                </span>
                <Icon name="CaretRight" size={16} className="text-outline" aria-hidden />
              </Link>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
