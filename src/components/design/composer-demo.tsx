"use client"

import * as React from "react"
import { Composer } from "@/components/chat/composer"
import { SingleEventResult } from "@/components/events/single-event-result"
import type { EventResult } from "@/lib/schemas"
import { SykeReply } from "@/components/chat/syke-reply"
import { SykeThinking } from "@/components/chat/syke-thinking"
import { UserMessage } from "@/components/chat/user-message"
import { useReplyPreview } from "@/hooks/use-reply-preview"

/** Previews the composer and a sample reply, including the status changes before results appear. */
export function ComposerDemo({ replyExample, eventExample }: { replyExample: string; eventExample: EventResult }) {
  const [lastSent, setLastSent] = React.useState<string | null>(null)
  const [showReply, setShowReply] = React.useState(false)
  const preview = useReplyPreview()

  function onSend(text: string) {
    setLastSent(text)
    setShowReply(false)
    preview.start(() => setShowReply(true), true)
  }

  return (
    <div className="w-full max-w-chat-result space-y-3">
      <div className="flex min-h-32 items-center rounded-lg border border-g30 bg-g10 sm:min-h-44">
        <Composer className="w-full" onSend={onSend} onStop={preview.stop} busy={preview.status !== null} />
      </div>
      <div role="log" aria-label="Chat preview" className="space-y-3 empty:hidden">
        {lastSent !== null && <UserMessage text={lastSent} />}
        {preview.status && <SykeThinking status={preview.status} />}
        {showReply && <SykeReply text={replyExample} />}
        {showReply && <SingleEventResult event={eventExample} />}
      </div>
    </div>
  )
}
