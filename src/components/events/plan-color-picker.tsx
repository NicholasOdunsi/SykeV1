"use client"

import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { Check } from "@phosphor-icons/react"
import { posterFallbackColors } from "@/components/events/poster-fallback"

/** Names for the poster palette, in its order, so each swatch can be announced. */
const colorNames = ["Orange", "Pink", "Purple", "Green", "Blue", "Yellow", "Magenta", "Teal"] as const

/** The default tint for a new plan. */
export const defaultPlanColor: string = posterFallbackColors[0]

/** Pick a plan's colour from the poster palette: one row of round swatches, one chosen at a time. */
export function PlanColorPicker({ value, onValueChange }: { value: string; onValueChange: (color: string) => void }) {
  return (
    <RadioGroup
      aria-label="Plan colour"
      value={value}
      onValueChange={(next) => onValueChange(String(next))}
      className="flex flex-wrap gap-2"
    >
      {posterFallbackColors.map((color, index) => (
        <Radio.Root
          key={color}
          value={color}
          aria-label={colorNames[index]}
          style={{ backgroundColor: color }}
          className="transition-press grid size-9 cursor-pointer place-items-center rounded-full text-g900 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:active:scale-90"
        >
          <Radio.Indicator keepMounted={false} className="grid place-items-center">
            <Check weight="bold" size={16} aria-hidden="true" />
          </Radio.Indicator>
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}
