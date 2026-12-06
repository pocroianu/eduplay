import type { ReactNode } from 'react';
import { PageHeader as KitPageHeader } from '@/shared/components/ui/kit';
import { cn } from '@/shared/lib/utils/cn';

export interface PageHeaderProps {
  /** Short sentence-case label rendered above the title (e.g. "Administrare"). */
  eyebrow?: ReactNode;
  /** Page title — kept short and direct. */
  title: ReactNode;
  /** Supporting subtitle copy explaining what the page does. */
  description?: ReactNode;
  /** Optional action slot — typically a compact button or icon button group. */
  actions?: ReactNode;
  /** Optional meta slot rendered under the title (e.g. last-updated stamp). */
  meta?: ReactNode;
  className?: string;
}

/**
 * Per-route admin header. Delegates to the shared kit `PageHeader` so admin
 * pages use the same header treatment as teacher and parent pages; only the
 * optional `meta` row (timestamps, counts) is admin-specific.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  meta,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <KitPageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={actions}
      />
      {meta ? (
        <div className="flex flex-wrap items-center gap-3 text-sm text-on-surface-variant">
          {meta}
        </div>
      ) : null}
    </div>
  );
}
