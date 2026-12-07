import { cn } from '@/shared/lib/utils/cn';

export interface EduPlayLogoProps {
  /** Brand wordmark text. Defaults to "eduplay". */
  label?: string;
  /** Compact size for narrow headers/sidebars; default is standard (26px). */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const MARK_SIZE = {
  sm: { width: 22, height: 18, text: 'text-[22px] tracking-[-0.04em]' },
  md: { width: 26, height: 22, text: 'text-[26px] tracking-[-0.045em]' },
  lg: { width: 28, height: 24, text: 'text-[31px] tracking-[-0.05em]' },
} as const;

/**
 * EduPlay two-pill emerald brand mark + bold wordmark from the Juice visual system.
 */
export function EduPlayLogo({ label = 'eduplay', size = 'md', className }: EduPlayLogoProps) {
  const cfg = MARK_SIZE[size];
  return (
    <span className={cn('inline-flex items-center gap-1.5 select-none', className)}>
      <svg
        width={cfg.width}
        height={cfg.height}
        viewBox="0 0 26 22"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="0.5" y="1" width="10" height="20" rx="5" fill="var(--color-primary)" />
        <rect x="12.5" y="1" width="12.5" height="20" rx="6.25" fill="var(--color-primary)" />
      </svg>
      <span className={cn('font-headline font-bold leading-none text-on-surface', cfg.text)}>
        {label}
      </span>
    </span>
  );
}
