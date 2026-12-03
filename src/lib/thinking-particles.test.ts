import { describe, expect, it } from "vitest"
import { getThinkingParticles } from "@/lib/thinking-particles"

describe("getThinkingParticles", () => {
  it("keeps the same dots as the cloud gathers and the dancer changes pose", () => {
    const cloud = getThinkingParticles(0, false)
    const gathered = getThinkingParticles(0.62, false)
    const nextStep = getThinkingParticles(0.94, false)

    expect(cloud).toHaveLength(gathered.length)
    expect(gathered).toHaveLength(nextStep.length)
    expect(gathered).not.toEqual(cloud)
    expect(nextStep).not.toEqual(gathered)
    expect(getThinkingParticles(1.94, false)[0].x).toBeCloseTo(gathered[0].x)
  })

  it("shows a still assembled silhouette when reduced motion is on", () => {
    expect(getThinkingParticles(0, true)).toEqual(getThinkingParticles(0.62, false))
    expect(getThinkingParticles(3, true)).toEqual(getThinkingParticles(0, true))
  })
})
