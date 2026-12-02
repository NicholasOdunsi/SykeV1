import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"
import { typeScale } from "@/lib/tokens/type-scale"

// tailwind-merge must know our type-scale classes are font sizes. Without this it
// reads `text-body-bold` as a text color and drops `text-primary-foreground`.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: typeScale.map((t) => t.token) }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
