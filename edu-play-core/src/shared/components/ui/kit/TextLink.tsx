import Link from 'next/link';
import type { AnchorHTMLAttributes, ReactNode } from 'react';

import { Icon } from '@/shared/components/ui/Icon';
import { cn } from '@/shared/lib/utils/cn';

export interface TextLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children' | 'href'> {
  href: string;
  children: ReactNode;
  /**
   * `section` is the standalone "Vezi tot" link beside a section title: 44px hit area,
   * trailing caret. `inline` sits inside running text and keeps its natural height.
   */
  variant?: 'section' | 'inline';
  className?: string;
}

/**
 * The one text-link look: primary colour, semibold, underline on hover/focus,
 * the shared focus ring. Use for "Vezi tot"-type section links and inline links.
 */
export function TextLink({
  href,
  children,
  variant = 'section',
  className,
  ...props
}: TextLinkProps) {
  const isSection = variant === 'section';
  return (
    <Link
      href={href}
      className={cn(
        'focus-ring rounded-sm font-semibold text-on-surface underline-offset-4 hover:text-primary-deep hover:underline',
        'motion-safe:transition-colors motion-safe:duration-150 motion-reduce:transition-none',
        isSection
          ? 'inline-flex min-h-11 shrink-0 items-center gap-1 whitespace-nowrap text-sm'
          : 'underline',
        className,
      )}
      {...props}
    >
      {children}
      {isSection ? <Icon name="CaretRight" size={16} aria-hidden /> : null}
    </Link>
  );
}
