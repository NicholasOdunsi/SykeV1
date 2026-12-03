import Image from "next/image"

/**
 * The Syke mascot beside the name, as the brand mark in the top bar: a white pill with a soft shadow,
 * like the menu button. The mascot stands on the pill's bottom edge and runs a little past it, so the
 * pill's own curve trims the legs; it reads as peeking in, not as a picture with a hard cut.
 */
export function SykeLockup() {
  return (
    <div data-slot="syke-lockup" className="flex h-10 items-stretch gap-2 overflow-hidden rounded-full bg-background ps-3.5 pe-4 shadow-sm">
      <Image src="/syke-bot.svg" alt="" width={30} height={40} unoptimized priority aria-hidden="true" className="mt-auto -mb-2.5 h-auto w-7.5 shrink-0 self-end" />
      <span className="self-center text-title-body">Syke</span>
    </div>
  )
}
