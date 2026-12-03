import type { ReactNode } from "react"
import { Tag } from "@phosphor-icons/react/ssr"
import { cn } from "@/lib/utils"

/** The small tag-and-price line under an event's venue: "From ₦20,000". */
export function PriceTag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-center gap-1 text-xs/[18px] font-medium", className)}>
      <Tag size={12} weight="fill" className="shrink-0" aria-hidden="true" />
      {children}
    </p>
  )
}
