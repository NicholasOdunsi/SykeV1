"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"

/** A plain textarea with its Add button inside, at the bottom right. Cmd or Ctrl + Enter adds too. */
export function TextComposer({ onAdd }: { onAdd: (text: string) => void }) {
  const [text, setText] = useState("")
  const ready = text.trim() !== ""

  function add() {
    if (!ready) return
    onAdd(text)
    setText("")
  }

  return (
    <div className="relative">
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) add()
        }}
        aria-label="Event text"
        placeholder="Paste the caption or message here. Gates open 3pm, 18+, beachwear welcome…"
        className="block min-h-36 w-full resize-none rounded-lg bg-muted p-3.5 pb-16 text-body-lg text-foreground outline-none transition-surface placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
      />
      <Button type="button" size="sm" disabled={!ready} onClick={add} className="absolute end-2.5 bottom-2.5">
        Add text
      </Button>
    </div>
  )
}
