"use client"

import * as React from "react"
import { Composer } from "@/components/chat/composer"
import { SingleEventResult, type EventResult } from "@/components/chat/single-event-result"
import { SykeReply } from "@/components/chat/syke-reply"
import { UserMessage } from "@/components/chat/user-message"

export function ComposerDemo({ replyExample, eventExample }: { replyExample: string; eventExample: EventResult }) {
  const [busy, setBusy] = React.useState(false)
  const [lastSent, setLastSent] = React.useState<string | null>(null)
  const [showReply, setShowReply] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  function onSend(text: string) {
    setLastSent(text)
    setShowReply(false)
    setBusy(true)
    timer.current = setTimeout(() => {
      setShowReply(true)
      setBusy(false)
    }, 1800)
  }

  function onStop() {
    if (timer.current) clearTimeout(timer.current)
    setBusy(false)
  }

  return (
    <div className="w-full max-w-chat-result space-y-3">
      <div className="flex min-h-32 items-center rounded-lg border border-g30 bg-g10 sm:min-h-44">
        <Composer className="w-full" onSend={onSend} onStop={onStop} busy={busy} />
      </div>
      <p className="text-body text-g200">
        {busy ? "Answering… the send button is Stop." : lastSent ? "Message sent." : "Type something and press Enter."}
      </p>
      <div role="log" aria-label="Chat preview" className="space-y-3 empty:hidden">
        {lastSent !== null && <UserMessage text={lastSent} />}
        {showReply && <SykeReply text={replyExample} />}
        {showReply && <SingleEventResult event={eventExample} />}
      </div>
    </div>
  )
}
