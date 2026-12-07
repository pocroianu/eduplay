import type { ReactNode } from 'react';
import { StatBlock } from '@/shared/components/ui/kit';
import type { IconName } from '@/shared/components/ui/Icon.registry';
import { cn } from '@/shared/lib/utils/cn';

export type StatDeltaTone = 'positive' | 'negative' | 'neutral';

export interface StatStripItem {
  /** Stable key used as React key. */
  key: string;
  /** Short label rendered above the value. */
  label: ReactNode;
  /** Primary value — kept as a string so callers control formatting. */
  value: ReactNode;
  /** Optional Phosphor icon name displayed in a soft badge. */
  icon?: IconName;
  /**
   * Supporting copy. Not rendered: admin stats stay as short as every other
   * StatBlock row. Kept on the type so existing call sites keep compiling.
   */
  hint?: ReactNode;
  /** Optional delta pill. Not rendered; kept for call-site compatibility. */
  delta?: {
    label: ReactNode;
    tone?: StatDeltaTone;
  };
}

export interface StatStripProps {
  items: StatStripItem[];
  className?: string;
}

const COLUMNS_CLASS: Record<number, string> = {
  1: 'lg:grid-cols-1',
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
};

/**
 * Admin stat row built from the shared kit `StatBlock`, so admin metrics look
 * identical to teacher and parent ones. Stacks on mobile, then one column per
 * item (max four) from `lg`.
 */
export function StatStrip({ items, className }: StatStripProps) {
  return (
    <section
      aria-label="Statistici"
      className={cn(
        'grid grid-cols-1 gap-4 sm:grid-cols-2',
        COLUMNS_CLASS[Math.min(Math.max(items.length, 1), 4)],
        className,
      )}
    >
      {items.map((item) => (
        <StatBlock
          key={item.key}
          label={item.label}
          value={item.value}
          icon={item.icon ?? 'ListChecks'}
          variant="primary"
          className="h-full"
        />
      ))}
    </section>
  );
}
