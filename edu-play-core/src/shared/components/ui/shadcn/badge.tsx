import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "@radix-ui/react-slot"

import { cn } from "@/shared/lib/utils/cn"

/**
 * shadcn Badge, tuned to the EduPlay identity. Colour comes from the kit
 * wrappers (Badge, Pill); this layer owns shape: flat-soft for standard,
 * a soft raised clay chip (2px light border + soft shadow) for kid surfaces.
 */
const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap [&>svg]:pointer-events-none",
  {
    variants: {
      mode: {
        standard: "",
        kid: "border-2 border-surface-container-lowest shadow-soft",
      },
      shape: {
        pill: "rounded-full",
        tag: "rounded-sm",
      },
    },
    defaultVariants: {
      mode: "standard",
      shape: "pill",
    },
  }
)

function Badge({
  className,
  mode,
  shape,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span"

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ mode, shape }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
