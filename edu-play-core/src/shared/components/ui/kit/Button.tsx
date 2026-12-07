"use client";
import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Button as ShadcnButton } from "@/shared/components/ui/shadcn/button";
import { cn } from "@/shared/lib/utils/cn";

type Mode = "kid" | "standard";
type Size = "sm" | "md" | "lg" | "xl";
type Variant = "primary" | "secondary" | "ghost" | "icon" | "destructive";
type KidTone = "lime" | "sun" | "sky" | "cream" | "ink";

const KID_DEFAULT_TONE: Record<Variant, KidTone> = {
  primary: "lime",
  secondary: "sun",
  ghost: "cream",
  icon: "cream",
  destructive: "cream",
};

/**
 * Event handlers motion re-types (drag, animation, transition). We omit them
 * from the public API because the signatures don't line up with React's DOM
 * event typings and the UI kit doesn't need them.
 */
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

export interface ButtonProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "className" | "children" | MotionConflictingHandlers
  > {
  children: ReactNode;
  mode?: Mode;
  variant?: Variant;
  size?: Size;
  /** Kid-mode colour family. Ignored when mode='standard'. Defaults per variant. */
  tone?: KidTone;
  /** Render as a Next.js <Link> instead of a <button>. */
  href?: string;
  /** Expand to 100% width of the parent. */
  fullWidth?: boolean;
  /** Loading state — disables interaction but does not change layout. */
  isPending?: boolean;
  className?: string;
}

/** shadcn-backed kit Button. Public props are unchanged. */
export function Button({
  children,
  mode = "standard",
  variant = "primary",
  size = "md",
  tone,
  href,
  fullWidth = false,
  isPending = false,
  className,
  disabled,
  onClick,
  tabIndex,
  type,
  ...props
}: ButtonProps) {
  const isDisabled = Boolean(disabled || isPending);
  const classes = cn(fullWidth && "w-full", isDisabled && "cursor-not-allowed", className);
  const variantProps = {
    mode,
    variant,
    size,
    tone: tone ?? KID_DEFAULT_TONE[variant],
  } as const;

  if (href) {
    const { style, ...linkProps } = props;
    return (
      <ShadcnButton asChild {...variantProps} className={classes}>
        <Link
          {...(linkProps as Record<string, unknown>)}
          href={href}
          aria-disabled={isDisabled || undefined}
          aria-busy={isPending || undefined}
          tabIndex={isDisabled ? -1 : tabIndex}
          style={{ ...style, pointerEvents: isDisabled ? "none" : undefined }}
          onClick={(event) => {
            if (isDisabled) {
              event.preventDefault();
              return;
            }
            // The public click handler is button-typed for compatibility.
            onClick?.(event as unknown as Parameters<NonNullable<typeof onClick>>[0]);
          }}
        >
          {children}
        </Link>
      </ShadcnButton>
    );
  }

  return (
    <ShadcnButton
      {...variantProps}
      className={classes}
      type={type ?? "button"}
      disabled={isDisabled}
      aria-busy={isPending || undefined}
      tabIndex={tabIndex}
      onClick={onClick}
      {...props}
    >
      {children}
    </ShadcnButton>
  );
}
