"use client";
import { Badge as ShadcnBadge } from "@/shared/components/ui/shadcn/badge";
import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/shared/lib/utils/cn";

type Mode = "kid" | "standard";

type Tone =
  | "neutral"
  | "lime"
  | "sun"
  | "sky"
  | "cream"
  | "ink"
  | "coral"
  | "purple"
  | "pink";

const KID_TONE_CLASS: Record<Tone, string> = {
  neutral: "bg-surface-container-lowest text-on-surface",
  lime: "bg-primary text-on-primary",
  sun: "bg-gold text-on-gold",
  sky: "bg-blue-soft text-blue-deep",
  cream: "bg-surface text-on-surface",
  ink: "bg-on-surface text-surface",
  coral: "bg-coral-soft text-coral-deep",
  purple: "bg-purple-soft text-purple-deep",
  pink: "bg-pink-soft text-pink-deep",
};

const STANDARD_TONE_CLASS: Record<Tone, string> = {
  neutral:
    "bg-surface-container-lowest text-on-surface border border-outline-variant",

  lime: "bg-primary-soft text-primary-deep",

  sun: "bg-gold-soft text-gold-deep",

  sky: "bg-blue-soft text-blue-deep",

  cream: "bg-surface text-on-surface",

  ink: "bg-class-header text-white",

  coral: "bg-coral-soft text-coral-deep",

  purple: "bg-purple-soft text-purple-deep",

  pink: "bg-pink-soft text-pink-deep",
};

export interface PillProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "className" | "children"> {
  children: ReactNode;

  /** Optional leading slot — typically an `<Icon>`, sized by the caller. */

  leading?: ReactNode;

  /** Optional trailing slot. */

  trailing?: ReactNode;

  mode?: Mode;

  tone?: Tone;

  /** kid-mode only: add the chunky ink border. Default true. */

  outlined?: boolean;

  className?: string;
}

export function Pill({
  children,
  leading,
  trailing,
  mode = "standard",
  tone = "neutral",
  outlined = true,
  className,
  ...props
}: PillProps) {
  const isKid = mode === "kid";

  return (
    <ShadcnBadge
      mode={isKid ? "kid" : "standard"}
      shape="pill"
      className={cn(
        "gap-1.5 px-3 py-1.5 text-xs",
        isKid
          ? cn("font-body font-bold", KID_TONE_CLASS[tone], !outlined && "border-0 shadow-none")
          : cn("font-semibold", STANDARD_TONE_CLASS[tone]),
        className,
      )}
      {...props}
    >
      {leading}
      {children}
      {trailing}
    </ShadcnBadge>
  );
}
