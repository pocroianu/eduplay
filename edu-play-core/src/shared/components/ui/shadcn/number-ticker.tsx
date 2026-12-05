"use client"

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react"
import { animate, useReducedMotion } from "motion/react"

import { formatNumber, formatScore } from "@/lib/i18n/formatters"
import { cn } from "@/shared/lib/utils/cn"

interface NumberTickerProps extends ComponentPropsWithoutRef<"span"> {
  value: number
  startValue?: number
  direction?: "up" | "down"
  /** Seconds to wait (after the element scrolls into view) before counting. */
  delay?: number
  /** 0 formats as a whole number, anything higher as a one-decimal score. */
  decimalPlaces?: number
}

function formatTick(n: number, decimalPlaces: number): string {
  return decimalPlaces > 0 ? formatScore(n) : formatNumber(Math.round(n))
}

/**
 * Magic UI NumberTicker, adapted for EduPlay:
 * - the FINAL value is the rendered content (server render, tests, no-JS, reduced motion);
 * - when motion is allowed it counts from `startValue` once the element scrolls into view
 *   (until then the final value stays visible),
 *   by mutating the text node in place so React's reconciliation stays valid;
 * - inherits colour from its parent and keeps `tabular-nums`.
 */
export function NumberTicker({
  value,
  startValue = 0,
  direction = "up",
  delay = 0,
  className,
  decimalPlaces = 0,
  ...props
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduceMotion = useReducedMotion()
  const from = direction === "down" ? value : startValue
  const to = direction === "down" ? startValue : value

  useEffect(() => {
    const el = ref.current
    const textNode = el?.firstChild
    if (!el || !textNode || reduceMotion || typeof IntersectionObserver !== "function") return

    let controls: ReturnType<typeof animate> | undefined
    let io: IntersectionObserver
    try {
      io = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        io.disconnect()
        textNode.nodeValue = formatTick(from, decimalPlaces)
        controls = animate(from, to, {
          duration: 1.2,
          delay,
          ease: "easeOut",
          onUpdate: (latest) => {
            textNode.nodeValue = formatTick(latest, decimalPlaces)
          },
          onComplete: () => {
            textNode.nodeValue = formatTick(to, decimalPlaces)
          },
        })
      })
      io.observe(el)
    } catch {
      // No usable IntersectionObserver (e.g. test stubs): keep the final value.
      return
    }

    return () => {
      io.disconnect()
      controls?.stop()
      textNode.nodeValue = formatTick(to, decimalPlaces)
    }
  }, [reduceMotion, from, to, delay, decimalPlaces])

  return (
    <span
      ref={ref}
      className={cn("inline-block tabular-nums", className)}
      {...props}
    >
      {formatTick(to, decimalPlaces)}
    </span>
  )
}
