"use client"

import { Popover } from "@base-ui/react/popover"
import { ArrowUpRight, GlobeSimple } from "@phosphor-icons/react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export type EventSource = {
  label: string
  href: string
  iconSrc?: string
}

const sourcePill = "inline-flex max-w-[170px] cursor-pointer items-center gap-1.5 rounded-full bg-foreground/10 py-1 ps-1 pe-2 text-xs leading-4 text-foreground hover:bg-foreground/15 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ring"

export function EventSources({ sources }: { sources: readonly EventSource[] }) {
  const [first, ...others] = sources
  if (!first) return null

  const label = (
    <>
      <Avatar className="size-4" aria-hidden="true">
        {first.iconSrc && <AvatarImage src={first.iconSrc} alt="" />}
        <AvatarFallback><GlobeSimple size={12} /></AvatarFallback>
      </Avatar>
      <span className="truncate">{first.label}</span>
    </>
  )

  if (others.length === 0) {
    return <a className={sourcePill} href={first.href}>{label}</a>
  }

  return (
    <Popover.Root>
      <Popover.Trigger className={sourcePill} aria-label={`Show ${sources.length} sources`}>
        {label}
        <span className="shrink-0 text-muted-foreground">+{others.length}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="top" align="end" sideOffset={6} className="z-50">
          <Popover.Popup className="w-52 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md">
            <Popover.Title className="sr-only">Event sources</Popover.Title>
            <ul>
              {sources.map(({ label, href }) => (
                <li key={href}>
                  <a className="flex items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-body hover:bg-muted focus-visible:outline-1 focus-visible:outline-ring" href={href}>
                    {label} <ArrowUpRight size={14} className="shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
