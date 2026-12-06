import { cn } from '@/shared/lib/utils/cn';

/** The small tabular-nums count after a filter or tab label; decorative, the label carries the meaning. */
export function CountBadge({ count, selected }: { count: number; selected: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex min-h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold leading-none tabular-nums',
        selected
          ? 'bg-surface-container-lowest text-primary-deep'
          : 'bg-surface-container-high text-on-surface-variant',
      )}
    >
      {count}
    </span>
  );
}
