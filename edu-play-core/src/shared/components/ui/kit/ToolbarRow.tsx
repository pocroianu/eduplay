"use client";

import type { ChangeEvent, HTMLAttributes, ReactNode } from "react";
import { Input } from "@mantine/core";
import { MantineBoundary } from "./MantineBoundary";

import { Icon } from "@/shared/components/ui/Icon";

import { cn } from "@/shared/lib/utils/cn";
import { CountBadge } from "./CountBadge";

export interface ToolbarFilter<TKey extends string = string> {
  key: TKey;

  label: string;

  /** Optional count, rendered as the shared small tabular-nums badge. */

  count?: number;
}

export interface ToolbarSearch {
  "aria-label": string;

  placeholder?: string;

  value: string;

  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export interface ToolbarRowProps<TKey extends string = string>
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "className" | "children" | "onChange"
  > {
  filters?: ReadonlyArray<ToolbarFilter<TKey>>;

  activeFilterKey?: TKey;

  onFilterChange?: (key: TKey) => void;

  /** Accessible name for the filter group. Defaults to "Filtre". */

  filtersLabel?: string;

  search?: ToolbarSearch;

  /** Optional trailing slot — additional buttons or controls. */

  trailing?: ReactNode;

  className?: string;
}

/**

 * Filter pills + search input row, used above DataTable in the standard-mode

 * dashboards. Renders nothing if no filters and no search are provided.

 */

export function ToolbarRow<TKey extends string = string>({
  filters,

  activeFilterKey,

  onFilterChange,

  filtersLabel = "Filtre",

  search,

  trailing,

  className,

  ...props
}: ToolbarRowProps<TKey>) {
  const hasFilters = filters && filters.length > 0;

  const hasSearch = Boolean(search);

  if (!hasFilters && !hasSearch && !trailing) return null;

  return (
    <MantineBoundary>
      <div
        className={cn(
          "flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-between",

          className,
        )}
        {...props}
      >
        {hasFilters ? (
          <div
            role="group"
            aria-label={filtersLabel}
            className="flex flex-wrap items-center gap-5 border-b border-outline"
          >
            {filters!.map((filter) => {
              const selected = filter.key === activeFilterKey;

              return (
                <button
                  key={filter.key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onFilterChange?.(filter.key)}
                  className={cn(
                    "relative -mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-1 py-2 font-body text-sm font-semibold transition-colors",
                    "focus-ring",
                    selected
                      ? "border-ink text-primary-deep"
                      : "border-transparent text-on-surface-variant hover:text-on-surface",
                  )}
                >
                  {filter.label}

                  {typeof filter.count === "number" ? (
                    <CountBadge count={filter.count} selected={selected} />
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : null}

        {hasSearch ? (
          <label className="relative flex min-h-11 flex-1 items-center md:max-w-sm">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3 z-10 text-on-surface-variant"
            >
              <Icon name="MagnifyingGlass" size="md" weight="bold" />
            </span>

            <Input
              unstyled
              withAria={false}
              className="w-full"
              type="search"
              aria-label={search!["aria-label"]}
              placeholder={search!.placeholder}
              value={search!.value}
              onChange={search!.onChange}
              classNames={{
                input: cn(
                  "min-h-11 w-full rounded-lg border border-outline bg-surface-container py-2.5 pl-10 pr-4",
                  "text-sm font-medium text-on-surface placeholder:font-normal placeholder:text-on-surface-muted",
                  "focus:border-ink focus:bg-surface-container-lowest focus-ring",
                ),
              }}
            />
          </label>
        ) : null}

        {trailing ? (
          <div className="flex items-center gap-2">{trailing}</div>
        ) : null}
      </div>
    </MantineBoundary>
  );
}
