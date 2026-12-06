import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/utils/cn';

export interface PageHeaderProps {
  title: ReactNode;
  /** Small sentence-case label above the title. Skip it when it only repeats the title. */
  eyebrow?: ReactNode;
  /** One-line muted description under the title. */
  description?: ReactNode;
  /** Right-aligned actions (desktop). On mobile they stack under the title and the first one goes full width. */
  actions?: ReactNode;
  /** @deprecated Use `description`. */
  subtitle?: ReactNode;
  /** @deprecated Use `actions`. */
  action?: ReactNode;
  className?: string;
}

/**
 * The single page header for adult surfaces (teacher, parent, admin).
 *
 * Transparent on the page surface: no white band, no card, no border. Pages put it
 * first inside their content container and let the container own horizontal padding.
 *
 * ```tsx
 * <PageHeader
 *   eyebrow="Biblioteca profesorului"
 *   title="Activități"
 *   description="Alege, creează și atribuie activități."
 *   actions={<Button>Creează activitate</Button>}
 * />
 * ```
 *
 * Keep the title consistent with the top app bar section name (or make it the more
 * specific page title). Put one primary action first in `actions`; it is the one that
 * goes full width on mobile.
 */
export function PageHeader({
  title,
  eyebrow,
  description,
  actions,
  subtitle,
  action,
  className,
}: PageHeaderProps) {
  const descriptionNode = description ?? subtitle;
  const actionsNode = actions ?? action;

  return (
    <header
      aria-label={headerLabel(eyebrow, title)}
      className={cn(
        'flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-6',
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        {eyebrow ? (
          <p className="mb-1 text-sm font-semibold text-primary-deep">{eyebrow}</p>
        ) : null}
        <h1 className="font-headline text-display-sm font-bold leading-tight tracking-tight text-on-surface md:text-2xl">
          {title}
        </h1>
        {descriptionNode ? (
          <p className="mt-1 max-w-2xl text-sm text-on-surface-variant md:text-base">{descriptionNode}</p>
        ) : null}
      </div>
      {actionsNode ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2 max-md:[&>*:first-child]:w-full max-md:[&>*:first-child]:justify-center md:justify-end">
          {actionsNode}
        </div>
      ) : null}
    </header>
  );
}

/** Names the header landmark from the eyebrow, else the title, when either is plain text. */
function headerLabel(eyebrow: ReactNode, title: ReactNode): string | undefined {
  if (typeof eyebrow === 'string') return eyebrow;
  if (typeof title === 'string') return title;
  return undefined;
}
