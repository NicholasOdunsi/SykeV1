"use client"

import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "@/lib/utils"

/**
 * On/off switch. Fully round, as switches are. The thumb slides on the `translate` property over 150ms
 * on the strong ease-out, and stays put under reduced motion.
 */
export function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full bg-border p-0.5 outline-none transition-surface focus-visible:ring-2 focus-visible:ring-ring data-checked:bg-foreground disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="block size-5 rounded-full bg-background shadow-sm motion-safe:transition-[translate] motion-safe:duration-150 motion-safe:ease-(--ease-out) data-checked:translate-x-4 data-checked:bg-background" />
    </SwitchPrimitive.Root>
  )
}
