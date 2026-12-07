'use client';

import { useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { FilterChipGroup, MantineBoundary } from '@/shared/components/ui/kit';

export interface ChildOption {
  id: string;
  name: string;
}

export interface ChildSelectorProps {
  childOptions: ChildOption[];
  /** Active child id, or `null` for "all children". Provided by the page. */
  selectedChildId: string | null;
  /**
   * Optional override for the click handler. Defaults to a router-based
   * implementation that mirrors the active selection into `?child=<id>`.
   * Pass an explicit handler for unit-test coverage of the click contract.
   */
  onChange?: (childId: string | null) => void;
  className?: string;
}

const QUERY_KEY = 'child';
const ALL_VALUE = '__all__';

/**
 * Pill row at the top of the parent feed. "Toți copiii" is always first,
 * followed by one pill per linked child. Active selection is reflected in
 * `?child=<id>` so the server component re-renders the feed for that child;
 * removing the filter restores the cross-child page.
 *
 * `childOptions` (not `children`) intentionally — `children` would shadow
 * React's built-in JSX children slot and confuse consumers.
 */
export function ChildSelector({
  childOptions,
  selectedChildId,
  onChange,
  className,
}: ChildSelectorProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const apply = (childId: string | null) => {
    if (onChange) {
      onChange(childId);
      return;
    }
    const next = new URLSearchParams(searchParams?.toString());
    if (childId) {
      next.set(QUERY_KEY, childId);
    } else {
      next.delete(QUERY_KEY);
    }
    const queryString = next.toString();
    const target = queryString ? `${pathname}?${queryString}` : pathname;
    startTransition(() => {
      router.replace(target, { scroll: false });
    });
  };

  const items = [
    { value: ALL_VALUE, label: 'Toți copiii' },
    ...childOptions.map((child) => ({ value: child.id, label: child.name })),
  ];

  return (
    <MantineBoundary>
      <FilterChipGroup
        data-testid="family-feed-child-selector"
        ariaLabel="Filtrează după copil"
        className={className}
        items={items}
        value={selectedChildId ?? ALL_VALUE}
        onChange={(value) => apply(value === ALL_VALUE ? null : value)}
      />
    </MantineBoundary>
  );
}
