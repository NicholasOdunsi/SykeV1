"use client"

import Image from "next/image"

export type Prompt = { label: string; iconSrc: string }

/**
 * Starter questions, as a plain list under the composer, each led by its own small illustration. The
 * icons start where the composer's own text starts (its padding plus the field's), so the two share a left edge.
 * Each one sends its own words, so a tap is the same as typing it.
 * Motion (animate skill): press feedback only, from the shared `transition-press`; no entrance, since
 * this is the first thing seen and anything that moves delays reading it.
 */
export function PromptSuggestions({ prompts, onSelect }: { prompts: readonly Prompt[]; onSelect: (prompt: string) => void }) {
  return (
    <ul data-slot="prompt-suggestions" aria-label="Suggested questions" className="grid">
      {prompts.map(({ label, iconSrc }) => (
        <li key={label}>
          <button
            type="button"
            onClick={() => onSelect(label)}
            className="flex w-full cursor-pointer items-center gap-4 rounded-lg ps-4 pe-3 py-2 text-start md:py-3.5 sm:ps-5 text-body-lg text-muted-foreground transition-press outline-none select-none hover:bg-foreground/5 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.99] motion-reduce:active:scale-100"
          >
            <Image src={iconSrc} alt="" width={24} height={24} unoptimized aria-hidden="true" className="size-6 shrink-0 scheme-light dark:scheme-dark" />
            <span className="min-w-0">{label}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
