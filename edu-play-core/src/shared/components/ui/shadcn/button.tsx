import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "@radix-ui/react-slot"

import { cn } from "@/shared/lib/utils/cn"

/**
 * shadcn Button, tuned to the EduPlay identity.
 * - `mode="standard"` is the calm flat-soft look (12px radius, 1px border-free fill, light shadow).
 * - `mode="kid"` is the clay look (3px border, --shadow-clay, --radius-clay, soft press, 64px+ target).
 * Hover/active surfaces use `primary-soft`/`primary-deep` because `accent` is fun pink here.
 */
const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 font-headline font-semibold select-none",
    "text-center leading-snug whitespace-normal sm:whitespace-nowrap",
    "focus-ring disabled:opacity-50 aria-disabled:opacity-50 disabled:cursor-not-allowed",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    "lift-press motion-safe:transition-[background-color,color,box-shadow] motion-safe:duration-150 motion-safe:ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none",
  ],
  {
    variants: {
      mode: {
        standard: "rounded-lg",
        kid: "clay clay-press",
      },
      variant: {
        primary: "",
        secondary: "",
        ghost: "",
        icon: "",
        destructive: "",
        /** No colour: callers supply their own surface (ChunkyButton). */
        plain: "",
      },
      size: {
        sm: "",
        md: "",
        lg: "",
        xl: "",
      },
      tone: {
        lime: "",
        sun: "",
        sky: "",
        cream: "",
        ink: "",
      },
    },
    compoundVariants: [
      // standard variants (Juice system: dark ink primary CTA for adult actions, crisp white secondary)
      { mode: "standard", variant: "primary", class: "bg-btn-dark text-on-primary shadow-soft-sm hover:bg-btn-dark-hover" },
      { mode: "standard", variant: "secondary", class: "border border-outline bg-surface-container-lowest text-on-surface shadow-soft-sm hover:bg-surface-container hover:text-ink" },
      { mode: "standard", variant: "ghost", class: "bg-transparent text-on-surface-variant hover:bg-surface-container hover:text-on-surface" },
      { mode: "standard", variant: "icon", class: "border border-outline bg-surface-container-lowest text-on-surface-variant shadow-soft-sm hover:bg-surface-container hover:text-on-surface" },
      { mode: "standard", variant: "destructive", class: "border border-error bg-surface-container-lowest text-error shadow-soft-sm hover:bg-error-soft hover:text-on-error-container" },
      // standard sizes
      { mode: "standard", size: "sm", class: "min-h-11 px-3 text-sm" },
      { mode: "standard", size: "md", class: "min-h-11 px-4 text-sm" },
      { mode: "standard", size: "lg", class: "min-h-12 px-5 text-base" },
      { mode: "standard", size: "xl", class: "min-h-14 px-6 text-lg" },
      { mode: "standard", variant: "icon", size: "sm", class: "h-11 w-11 min-h-0 px-0" },
      { mode: "standard", variant: "icon", size: "md", class: "h-11 w-11 min-h-0 px-0" },
      { mode: "standard", variant: "icon", size: "lg", class: "h-12 w-12 min-h-0 px-0" },
      { mode: "standard", variant: "icon", size: "xl", class: "h-14 w-14 min-h-0 px-0" },
      // kid sizes (64px minimum target, 18px+ text)
      { mode: "kid", size: "sm", class: "min-h-16 min-w-16 px-4 py-2.5 text-lg" },
      { mode: "kid", size: "md", class: "min-h-16 min-w-16 px-6 py-3 text-xl" },
      { mode: "kid", size: "lg", class: "min-h-16 min-w-16 px-7 py-4 text-[1.375rem]" },
      { mode: "kid", size: "xl", class: "min-h-18 min-w-18 px-9 py-5 text-2xl" },
      // kid tones
      { mode: "kid", tone: "lime", class: "bg-primary text-on-primary" },
      { mode: "kid", tone: "sun", class: "bg-gold text-on-gold" },
      { mode: "kid", tone: "sky", class: "bg-blue-soft text-blue-deep" },
      { mode: "kid", tone: "cream", class: "bg-surface-container-lowest text-on-surface" },
      { mode: "kid", tone: "ink", class: "bg-surface-container text-on-surface" },
    ],
    defaultVariants: {
      mode: "standard",
      variant: "primary",
      size: "md",
    },
  },
)

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }

function Button({
  className,
  mode,
  variant,
  size,
  tone,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      data-mode={mode ?? "standard"}
      data-variant={variant ?? "primary"}
      data-size={size ?? "md"}
      className={cn(buttonVariants({ mode, variant, size, tone }), className)}
      {...props}
    />
  )
}

export { Button, buttonVariants }
export type { ButtonProps }
