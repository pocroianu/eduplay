import { type ComponentPropsWithoutRef } from "react"

import { cn } from "@/shared/lib/utils/cn"
import styles from "./marquee.module.css"

interface MarqueeProps extends ComponentPropsWithoutRef<"div"> {
  className?: string
  /** Reverse the scroll direction */
  reverse?: boolean
  /** Stop the scroll (a visible pause control sets this) */
  paused?: boolean
  children: React.ReactNode
  /** Number of copies of the content; copies after the first are aria-hidden */
  repeat?: number
}

/**
 * Magic UI marquee, adapted: scrolls horizontally, pauses on hover and on
 * keyboard focus, stops under reduced motion (the first copy wraps and shows
 * statically), and exposes `paused` so a page can offer a pause control.
 */
export function Marquee({
  className,
  reverse = false,
  paused = false,
  children,
  repeat = 3,
  ...props
}: MarqueeProps) {
  return (
    <div
      {...props}
      className={cn("flex overflow-hidden gap-(--gap)", styles.root, paused && styles.paused, className)}
    >
      {Array.from({ length: repeat }, (_, i) => (
        <div
          key={i}
          aria-hidden={i > 0 ? true : undefined}
          className={cn("flex shrink-0 flex-row justify-around gap-(--gap)", styles.track, reverse && styles.reverse)}
        >
          {children}
        </div>
      ))}
    </div>
  )
}
