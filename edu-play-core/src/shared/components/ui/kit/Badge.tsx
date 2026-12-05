"use client";
import { Badge as ShadcnBadge } from "@/shared/components/ui/shadcn/badge";
import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/shared/lib/utils/cn";

type Mode = "kid" | "standard";

type Tone = "neutral" | "primary" | "success" | "warning" | "info" | "danger";

type Size = "sm" | "md";

const KID_TONE_CLASS: Record<Tone, string> = {
  neutral: "bg-surface-container-lowest text-on-surface",
  primary: "bg-primary text-on-primary",
  success: "bg-success-soft text-success",
  warning: "bg-gold text-on-gold",
  info: "bg-blue-soft text-blue-deep",
  danger: "bg-error-soft text-on-error-container",
};

const STANDARD_TONE_CLASS: Record<Tone, string> = {
  neutral: "bg-surface-container text-on-surface-variant",

  primary: "bg-primary-soft text-primary-deep",

  success: "bg-success-soft text-success",

  warning: "bg-gold-soft text-gold-deep",

  info: "bg-blue-soft text-blue-deep",

  danger: "bg-error-soft text-on-error-container",
};

const SIZE_CLASS: Record<Size, string> = {
  sm: "px-2 py-0.5 text-[10px]",

  md: "px-2.5 py-1 text-xs",
};

export interface BadgeProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "className" | "children"> {
  children: ReactNode;

  mode?: Mode;

  tone?: Tone;

  size?: Size;

  className?: string;
}

export function Badge({
  children,
  mode = "standard",
  tone = "neutral",
  size = "md",
  className,
  ...props
}: BadgeProps) {
  const isKid = mode === "kid";

  return (
    <ShadcnBadge
      mode={mode}
      shape={isKid ? "pill" : "tag"}
      className={cn(
        isKid
          ? "font-headline font-bold uppercase tracking-wider"
          : "font-body font-semibold uppercase tracking-wide",
        SIZE_CLASS[size],
        isKid ? KID_TONE_CLASS[tone] : STANDARD_TONE_CLASS[tone],
        className,
      )}
      {...props}
    >
      {children}
    </ShadcnBadge>
  );
}
