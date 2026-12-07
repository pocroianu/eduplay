'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ToolbarRow } from '@/shared/components/ui/kit';

export type PathStatusFilterValue = 'all' | 'published' | 'draft' | 'archived';

const FILTER_LABELS: Record<PathStatusFilterValue, string> = {
  all: 'Toate',
  published: 'Publicate',
  draft: 'Ciorne',
  archived: 'Arhivate',
};

const FILTER_KEYS: PathStatusFilterValue[] = ['all', 'published', 'draft', 'archived'];

export function PathStatusFilter({
  active,
  counts,
}: {
  active: PathStatusFilterValue;
  counts: Record<PathStatusFilterValue, number>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function setFilter(next: PathStatusFilterValue) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === 'all') params.delete('status');
    else params.set('status', next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <ToolbarRow
      filters={FILTER_KEYS.map((key) => ({ key, label: FILTER_LABELS[key], count: counts[key] }))}
      activeFilterKey={active}
      onFilterChange={setFilter}
    />
  );
}
