"use client"

import { useState, type ComponentProps } from "react"
import { CalendarHeart } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"

type SaveToPlanButtonProps = Omit<ComponentProps<typeof Button>, "aria-pressed" | "aria-label" | "children"> & {
  /** What's being saved, for the accessible name: "Save {label} to plan". */
  label: string
  actionLabel?: string
  /** Controlled state. Leave out and the button keeps its own. */
  saved?: boolean
  onSavedChange?: (saved: boolean) => void
  iconClassName?: string
}

/**
 * The calendar-heart toggle on every event row and card. One component so that wiring it to a real
 * plan (a store, an API) happens in one place: pass `saved` and `onSavedChange` to control it.
 */
export function SaveToPlanButton({
  label,
  actionLabel,
  saved: savedProp,
  onSavedChange,
  onClick,
  iconClassName,
  variant = "ghost",
  size = "icon-sm",
  ...props
}: SaveToPlanButtonProps) {
  const [savedState, setSavedState] = useState(false)
  const saved = savedProp ?? savedState

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      aria-label={actionLabel ?? `Save ${label} to plan`}
      aria-pressed={props["aria-haspopup"] === "dialog" ? undefined : saved}
      onClick={(event) => {
        if (savedProp === undefined) setSavedState(!saved)
        onSavedChange?.(!saved)
        onClick?.(event)
      }}
      {...props}
    >
      <CalendarHeart className={iconClassName} weight={saved ? "fill" : "regular"} aria-hidden="true" />
    </Button>
  )
}
