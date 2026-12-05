"use client";

import type { HTMLAttributes, ReactNode } from "react";

import { motion, useReducedMotion } from "motion/react";

import { Icon } from "@/shared/components/ui/Icon";

import type { IconName } from "@/shared/components/ui/Icon.registry";

import { Card } from "@/shared/components/ui/shadcn/card";
import { cn } from "@/shared/lib/utils/cn";

import { StatValue } from "./StatBlock";


type Variant = "standard" | "kid";

type Tone = "primary" | "tertiary" | "secondary" | "warning";

/** Handlers whose React DOM signatures conflict with motion's. */

type MotionConflictingHandlers =
  | "onDrag"
  | "onDragStart"
  | "onDragEnd"
  | "onDragOver"
  | "onDragEnter"
  | "onDragLeave"
  | "onDragExit"
  | "onAnimationStart"
  | "onAnimationEnd"
  | "onAnimationIteration"
  | "onTransitionEnd";

type DivProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "className" | "children" | MotionConflictingHandlers
>;

/**

 * Semantic token names for each tone. The chip background and icon accent stay

 * traceable to `src/app/globals.css` — no raw hex here.

 */

const TONE_TOKEN: Record<Tone, { chipBg: string; accent: string }> = {
  primary: { chipBg: "bg-primary/10", accent: "text-primary" },

  tertiary: { chipBg: "bg-primary/10", accent: "text-primary" },

  secondary: { chipBg: "bg-gold/10", accent: "text-gold" },

  warning: { chipBg: "bg-coral/10", accent: "text-coral" },
};

export interface StatCardProps extends DivProps {
  label: ReactNode;

  value: ReactNode;

  /** Material Symbol name. Rendered inside the trailing 36x36 chip. */

  icon: IconName;

  tone?: Tone;

  variant?: Variant;

  className?: string;
}

/**

 * @deprecated Use `StatBlock` for new compact metrics. StatCard remains for

 * transitional dashboard consumers only.

 */

export function StatCard({
  label,

  value,

  icon,

  tone = "primary",

  variant = "standard",

  className,

  ...props
}: StatCardProps) {
  if (variant === "kid") {
    return (
      <KidStatCard
          label={label}
          value={value}
          icon={icon}
          tone={tone}
          className={className}
          {...props}
        />
    );
  }

  return (
    <OverviewStatCard
        label={label}
        value={value}
        icon={icon}
        tone={tone}
        className={className}
        {...props}
    />
  );
}

type InnerProps = {
  label: ReactNode;

  value: ReactNode;

  icon: IconName;

  tone: Tone;

  className?: string;
} & DivProps;

function OverviewStatCard({
  label,
  value,
  icon,
  tone,
  className,
  ...props
}: InnerProps) {
  const tokens = TONE_TOKEN[tone];

  return (
    <Card
      className={cn(
        "rounded-xl border border-outline-variant bg-surface-container-lowest p-4 shadow-soft-sm",

        "flex items-center justify-between gap-4",

        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-sm font-medium text-on-surface-variant">
          {label}
        </p>

        <p className="font-headline text-3xl font-bold leading-none tabular-nums text-on-surface">
          <StatValue value={value} />
        </p>
      </div>

      <div
        className={cn(
          "h-9 w-9 shrink-0 rounded-lg flex items-center justify-center",

          tokens.chipBg,

          tokens.accent,
        )}
        aria-hidden="true"
      >
        <Icon name={icon} size={20} />
      </div>
    </Card>
  );
}

function KidStatCard({
  label,
  value,
  icon,
  tone,
  className,
  ...props
}: InnerProps) {
  const reduceMotion = useReducedMotion();

  const tokens = TONE_TOKEN[tone];

  return (
    <motion.div
      initial={reduceMotion ? undefined : { opacity: 0, y: 12 }}
      animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn(
        "clay bg-surface-container-lowest p-5 flex items-center justify-between gap-4",

        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-sm font-medium text-on-surface-variant">
          {label}
        </p>

        <p className="font-headline text-3xl font-bold leading-none tabular-nums text-on-surface">
          <StatValue value={value} />
        </p>
      </div>

      <div
        className={cn(
          "h-9 w-9 shrink-0 rounded-lg flex items-center justify-center",

          tokens.chipBg,

          tokens.accent,
        )}
        aria-hidden="true"
      >
        <Icon name={icon} size={20} />
      </div>
    </motion.div>
  );
}
