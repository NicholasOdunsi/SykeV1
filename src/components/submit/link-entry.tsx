"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { isEventLink } from "@/lib/submission"

/** A link field with its Add button beside it. Enter adds too. Only http and https links with a real host are accepted. */
export function LinkEntry({ onAdd }: { onAdd: (link: string) => void }) {
  const [link, setLink] = useState("")
  const ready = isEventLink(link)

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (!ready) return
        onAdd(link)
        setLink("")
      }}
      className="flex gap-2"
    >
      <Input
        type="url"
        inputMode="url"
        autoComplete="off"
        value={link}
        onChange={(event) => setLink(event.target.value)}
        aria-label="Event link"
        placeholder="https://"
      />
      <Button type="submit" disabled={!ready} className="h-11">
        Add link
      </Button>
    </form>
  )
}
