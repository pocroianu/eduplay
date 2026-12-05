"use client";

import { cn } from "@/shared/lib/utils/cn";

import { Icon } from "@/shared/components/ui/Icon";

import type { IconName } from "@/shared/components/ui/Icon.registry";

type Mode = "standard" | "kid";

export interface SegmentedTab {
  /** Stable id returned by `onChange` — use this, not the index. */

  value: string;

  label: string;

  /** Optional Phosphor icon rendered before the label. */

  icon?: IconName;
}

export interface SegmentedTabsProps {
  tabs: SegmentedTab[];

  value: string;

  onChange: (value: string) => void;

  /** Accessible label for the segmented button group. */

  ariaLabel: string;

  /** Visual register. standard = pill; kid = larger classroom card. */

  mode?: Mode;

  className?: string;
}

/**

 * Segmented button group shared by login + register. This is not a true tabset:

 * callers swap forms directly, so buttons expose `aria-pressed` instead of

 * dangling tab/panel relationships.

 */

export function SegmentedTabs(props: SegmentedTabsProps) {
  return <SegmentedTabsContent {...props} />;
}

function SegmentedTabsContent({
  tabs,

  value,

  onChange,

  ariaLabel,

  mode = "standard",

  className,
}: SegmentedTabsProps) {
  if (mode === "kid") {
    return (
      <div
        role="group"
        aria-label={ariaLabel}
        className={cn(
          "clay flex gap-2 bg-surface-container-lowest p-1",

          className,
        )}
      >
        {tabs.map((tab) => {
          const selected = tab.value === value;

          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(tab.value)}
              className={cn(
                "flex-1 flex min-h-16 items-center justify-center gap-2 rounded-xl py-3 font-headline font-bold text-lg transition-colors focus-ring clay-press",

                selected
                  ? "bg-primary text-on-primary shadow-soft"
                  : "text-on-surface hover:bg-primary-soft hover:text-primary-deep",
              )}
            >
              {tab.icon && (
                <Icon name={tab.icon} className="text-lg" aria-hidden />
              )}

              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        "flex gap-1 rounded-xl border border-outline bg-surface-container p-1",
        className,
      )}
    >
      {tabs.map((tab) => {
        const selected = tab.value === value;

        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(tab.value)}
            className={cn(
              "flex-1 flex min-h-11 items-center justify-center gap-2 px-4 py-2 rounded-lg font-label font-bold text-sm transition-colors focus-ring",

              selected
                ? "bg-primary text-on-primary shadow-soft-sm"
                : "text-on-surface-variant hover:bg-primary-soft hover:text-primary-deep",
            )}
          >
            {tab.icon && (
              <Icon name={tab.icon} className="text-lg" aria-hidden />
            )}

            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
