import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "@/lib/utils"

/**
 * Text field. 16px type (text-body-lg) so iOS doesn't zoom the page on focus, a 4px corner, and the
 * muted surface the composer uses, with a ring on focus.
 */
export function Input({ className, ...props }: InputPrimitive.Props) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-lg bg-muted px-3 text-body-lg text-foreground outline-none transition-surface placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  )
}
