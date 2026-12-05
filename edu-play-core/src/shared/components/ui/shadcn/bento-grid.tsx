import { type ComponentPropsWithoutRef, type ReactNode } from "react"

import { cn } from "@/shared/lib/utils/cn"

interface BentoGridProps extends ComponentPropsWithoutRef<"div"> {
  children: ReactNode
  className?: string
}

/** Magic UI bento grid: one column on phones, three on large screens. */
export function BentoGrid({ children, className, ...props }: BentoGridProps) {
  return (
    <div className={cn("grid w-full grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3", className)} {...props}>
      {children}
    </div>
  )
}

interface BentoCardProps extends Omit<ComponentPropsWithoutRef<"article">, "title"> {
  /** Decorative art, aria-hidden */
  background?: ReactNode
  /** Icon tile shown above the title */
  icon?: ReactNode
  /** Footer slot: a proof chip and a link */
  footer?: ReactNode
  title: ReactNode
  description: ReactNode
}

/**
 * Magic UI bento card, adapted to EduPlay tokens: white card, flat-soft
 * shadow, content in normal flow (always visible, nothing slides in on
 * hover), art on top.
 */
export function BentoCard({ background, icon, footer, title, description, className, ...props }: BentoCardProps) {
  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-xl bg-surface-container-lowest p-6 text-on-surface shadow-soft-sm",
        className
      )}
      {...props}
    >
      {background ? (
        <div aria-hidden="true" className="mb-6 flex min-h-32 flex-1 items-center justify-center">
          {background}
        </div>
      ) : null}
      {icon}
      <h3 className="mb-3 font-headline text-xl font-bold leading-tight tracking-tight">{title}</h3>
      <p className="mb-5 text-sm leading-relaxed text-on-surface-variant">{description}</p>
      {footer ? <div className="mt-auto space-y-4">{footer}</div> : null}
    </article>
  )
}
