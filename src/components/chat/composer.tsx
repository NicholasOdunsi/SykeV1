"use client"

import * as React from "react"
import { ArrowUpIcon, StopIcon } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { cn } from "@/lib/utils"
import { useTypewriterPlaceholder } from "./use-typewriter-placeholder"

/**
 * Chat composer. A single flat white card docked at the bottom of the screen, with the send button
 * inside it at the right.
 *
 * Shape: the field starts 48px tall on a phone and 56px from `sm` up, with the standard 4px corners (not a pill),
 * and grows with the text. A soft shadow lifts it off a light page. The send button is 40px, inset 4px (8px from `sm`) from the field edges with the same
 * corners, and it uses translucent gray when disabled.
 * Type: 16px (text-body-lg), which is also the size iOS needs to not zoom the page on focus.
 * Keys: Enter sends, Shift+Enter adds a line. Enter while an IME is composing never sends.
 * Busy: the send button becomes Stop. Enter does not send while busy.
 * Motion (animate skill): the send button press and the
 * placeholder typewriter. The typewriter shows what people can ask, so it plays only while the field
 * is empty and not focused, stops the moment someone taps or types, and is static under reduced
 * motion. Pass `placeholder` for a fixed line with no animation.
 * Safe area: pads the bottom by the home-indicator inset (needs viewport-fit=cover, set in layout).
 */

export const DEFAULT_PLACEHOLDERS = [
  "Plan my weekend for me",
  "Events in Nigeria this December",
  "What's on Dec 26 under ₦20k?",
  "Free things to do with the kids",
  "Best New Year's party in Lagos?",
] as const

export type ComposerProps = {
  /** Called with the trimmed text. The field clears and keeps focus. */
  onSend: (text: string) => void
  /** Called when the send button is pressed while `busy`. */
  onStop?: () => void
  /** The assistant is answering: the send button turns into Stop. */
  busy?: boolean
  disabled?: boolean
  /** Lines the placeholder types out in turn while the field is empty and idle. */
  placeholders?: readonly string[]
  /** A fixed placeholder. Wins over `placeholders` and does not animate. */
  placeholder?: string
  /** Sits to the left of the field, outside it: the compass button on the home screen. */
  leading?: React.ReactNode
  className?: string
}

/** Five 24px lines. Past this the field scrolls instead of growing. */
const MAX_FIELD_HEIGHT = 120

export function Composer({
  onSend,
  onStop,
  busy = false,
  disabled = false,
  placeholders = DEFAULT_PLACEHOLDERS,
  placeholder,
  leading,
  className,
}: ComposerProps) {
  const [value, setValue] = React.useState("")
  const [focused, setFocused] = React.useState(false)
  const fieldRef = React.useRef<HTMLTextAreaElement>(null)
  const hasText = value.trim().length > 0
  const reducedMotion = usePrefersReducedMotion()

  const phrases = React.useMemo(() => (placeholder ? [placeholder] : placeholders), [placeholder, placeholders])
  const typing = useTypewriterPlaceholder(phrases, !focused && value.length === 0 && !disabled && !reducedMotion)

  // Grow with the content, up to MAX_FIELD_HEIGHT. An empty field keeps no inline height, so the CSS
  // minimum (48px on a phone, 56px from sm up) decides; and the height is measured again when the window
  // is resized, because the padding changes at sm and a height measured at the old size would hang the text.
  const fit = React.useCallback(() => {
    const el = fieldRef.current
    if (!el) return
    el.style.height = ""
    if (el.value && el.scrollHeight > 0) el.style.height = `${Math.min(el.scrollHeight, MAX_FIELD_HEIGHT)}px`
  }, [])
  React.useLayoutEffect(fit, [fit, value])
  React.useEffect(() => {
    window.addEventListener("resize", fit)
    return () => window.removeEventListener("resize", fit)
  }, [fit])

  function submit() {
    if (busy) {
      onStop?.()
      return
    }
    const text = value.trim()
    if (!text || disabled) return
    onSend(text)
    setValue("")
    fieldRef.current?.focus()
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return
    e.preventDefault()
    if (!busy) submit()
  }

  const sendDisabled = disabled || (busy ? !onStop : !hasText)

  return (
    <form
      data-slot="composer"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className={cn("flex items-end gap-2 px-2 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] sm:px-3", className)}
    >
      {leading}
      <div className="group/composer flex min-h-12 min-w-0 flex-1 items-end gap-1 rounded-lg bg-card shadow-sm sm:min-h-14">
        <textarea
          ref={fieldRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          rows={1}
          name="message"
          aria-label="Message Syke"
          placeholder={typing}
          disabled={disabled}
          enterKeyHint="send"
          autoComplete="off"
          autoCapitalize="sentences"
          className={cn(
            "max-h-[120px] min-h-12 min-w-0 flex-1 resize-none overflow-y-auto bg-transparent py-3 pr-2 pl-3 text-body-lg text-foreground outline-none [scrollbar-width:none] placeholder:text-g200 disabled:cursor-not-allowed sm:min-h-14 sm:py-4 sm:pl-4 [&::-webkit-scrollbar]:hidden",
          )}
        />
        <Button
          type="submit"
          size="icon"
          aria-label={busy ? "Stop" : "Send"}
          disabled={sendDisabled}
          className="mr-1 mb-1 shrink-0 rounded-lg sm:mr-2 sm:mb-2 focus-visible:ring-1 focus-visible:ring-ring disabled:bg-foreground/15 disabled:text-foreground/40 disabled:opacity-100"
        >
          {busy ? <StopIcon weight="fill" /> : <ArrowUpIcon />}
        </Button>
      </div>
    </form>
  )
}
