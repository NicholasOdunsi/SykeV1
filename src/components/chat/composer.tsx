"use client"

import * as React from "react"
import Image from "next/image"
import { ArrowUpIcon, StopIcon } from "@phosphor-icons/react"
import { Button } from "@/components/ui/button"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { cn } from "@/lib/utils"
import { useTypewriterPlaceholder } from "./use-typewriter-placeholder"

/**
 * Chat composer. A single glass field docked at the bottom of the screen, with the send button
 * inside it at the right.
 *
 * Shape: the field starts 64px tall with the standard 12px corners (not a pill) and grows with the text. The 40px
 * send button is inset 12px from the field edges with the same corners, and it uses translucent
 * gray when disabled.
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
  /** Shows Syke's face inside the field, beside the prompt. */
  showAvatar?: boolean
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
  showAvatar = false,
  className,
}: ComposerProps) {
  const [value, setValue] = React.useState("")
  const [focused, setFocused] = React.useState(false)
  const fieldRef = React.useRef<HTMLTextAreaElement>(null)
  const hasText = value.trim().length > 0
  const reducedMotion = usePrefersReducedMotion()

  const phrases = React.useMemo(() => (placeholder ? [placeholder] : placeholders), [placeholder, placeholders])
  const typing = useTypewriterPlaceholder(phrases, !focused && value.length === 0 && !disabled && !reducedMotion)

  // Grow with the content, up to MAX_FIELD_HEIGHT.
  React.useLayoutEffect(() => {
    const el = fieldRef.current
    if (!el) return
    el.style.height = "auto"
    if (el.scrollHeight > 0) el.style.height = `${Math.min(el.scrollHeight, MAX_FIELD_HEIGHT)}px`
  }, [value])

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
      <div className="group/composer glass flex min-h-16 min-w-0 flex-1 items-end gap-1 rounded-lg p-[3px]">
        {showAvatar && (
          <span
            data-slot="composer-avatar"
            aria-hidden="true"
            className="relative mb-3 ms-2.25 size-8.5 shrink-0 overflow-hidden rounded-full bg-muted group-focus-within/composer:bg-accent"
          >
            <Image
              src="/syke-bot.svg"
              alt=""
              width={50}
              height={66}
              unoptimized
              className="absolute start-1/2 top-1 h-auto w-8 max-w-none -translate-x-1/2"
            />
          </span>
        )}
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
            "max-h-[120px] min-h-14 min-w-0 flex-1 resize-none overflow-y-auto bg-transparent py-4 pr-2 text-body-lg text-foreground outline-none [scrollbar-width:none] placeholder:text-g200 disabled:cursor-not-allowed [&::-webkit-scrollbar]:hidden",
            showAvatar ? "pl-1.5" : "pl-3 sm:pl-4",
          )}
        />
        <Button
          type="submit"
          size="icon"
          aria-label={busy ? "Stop" : "Send"}
          disabled={sendDisabled}
          className="mr-2 mb-2 shrink-0 rounded-lg focus-visible:ring-1 focus-visible:ring-ring disabled:bg-foreground/15 disabled:text-foreground/40 disabled:opacity-100"
        >
          {busy ? <StopIcon weight="fill" /> : <ArrowUpIcon />}
        </Button>
      </div>
    </form>
  )
}
