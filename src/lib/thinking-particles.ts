type Particle =
  | { anchor: number; x: number; y: number }
  | { from: number; to: number; along: number; across: number }

// Each row holds the head, chest, hips, then the joints of the arms and legs.
const poses = [
  [20, 9,  21, 17,  21, 26,  15, 20, 25, 22,  29, 19, 18, 23,  12, 32, 10, 40,  28, 32, 34, 39],
  [19, 11, 20, 19,  20, 28,  13, 22, 23, 26,  27, 20, 16, 25,  11, 34, 10, 40,  27, 31, 32, 32],
  [22, 7,  22, 15,  21, 24,  16, 18, 26, 20,  30, 17, 19, 21,  17, 30, 14, 36,  26, 27, 32, 29],
  [26, 9,  26, 17,  25, 25,  20, 19, 29, 24,  33, 20, 22, 22,  18, 31, 13, 38,  31, 32, 36, 39],
  [28, 10, 27, 18,  27, 26,  19, 20, 29, 23,  33, 21, 22, 24,  20, 32, 14, 39,  36, 32, 38, 40],
  [29, 12, 28, 20,  28, 28,  21, 21, 32, 26,  35, 23, 25, 26,  21, 31, 16, 32,  37, 34, 38, 40],
  [26, 7,  26, 15,  27, 24,  18, 17, 29, 21,  32, 18, 22, 20,  22, 27, 16, 29,  31, 30, 34, 36],
  [22, 9,  22, 17,  23, 25,  15, 20, 26, 22,  28, 19, 19, 24,  17, 32, 12, 39,  30, 31, 35, 38],
]
const formationSeconds = 0.62
const cycleSeconds = 1.32
const beats = [0, 0.16, 0.32, 0.52, 0.65, 0.82, 1, 1.19, cycleSeconds]
const particles: Particle[] = []

function disk(anchor: number, rows: readonly number[], spacing: number) {
  rows.forEach((count, row) => {
    for (let column = 0; column < count; column++) {
      particles.push({
        anchor,
        x: (column - (count - 1) / 2) * spacing,
        y: (row - (rows.length - 1) / 2) * spacing,
      })
    }
  })
}

function strip(from: number, to: number, rows: readonly number[], spacing: number) {
  rows.forEach((count, row) => {
    for (let column = 0; column < count; column++) {
      particles.push({
        from,
        to,
        along: (row + 0.45) / (rows.length - 0.1),
        across: (column - (count - 1) / 2) * spacing,
      })
    }
  })
}

// Each point keeps its place on the dancer as the crossed arms and planted feet change pose.
disk(0, [3, 5, 5, 5, 3], 1.23)
strip(0, 1, [1, 2, 2, 2, 3], 1.18)
strip(1, 2, [5, 6, 6, 5, 4, 5, 4], 1.28)
strip(1, 3, [3, 3, 2, 2], 1.12)
strip(3, 4, [2, 2, 2, 2], 1.1)
strip(1, 5, [3, 3, 2, 2], 1.12)
strip(5, 6, [2, 2, 2, 2], 1.1)
disk(4, [2, 2], 1.05)
disk(6, [2, 2], 1.05)
strip(2, 7, [4, 4, 3, 3, 2], 1.17)
strip(7, 8, [2, 3, 3, 2, 2], 1.12)
strip(2, 9, [4, 4, 3, 3, 2], 1.17)
strip(9, 10, [2, 3, 3, 2, 2], 1.12)
disk(8, [2, 3], 1.03)
disk(10, [2, 3], 1.03)

function position(particle: Particle, pose: readonly number[]) {
  if ("anchor" in particle) {
    return [pose[2 * particle.anchor] + particle.x, pose[2 * particle.anchor + 1] + particle.y]
  }

  const x = pose[2 * particle.from]
  const y = pose[2 * particle.from + 1]
  const dx = pose[2 * particle.to] - x
  const dy = pose[2 * particle.to + 1] - y
  const width = particle.across / (Math.hypot(dx, dy) || 1)
  return [x + dx * particle.along - dy * width, y + dy * particle.along + dx * width]
}

/** Resolve the same assembled pose for reduced motion, and an uninterrupted dance for live updates. */
export function getThinkingParticles(seconds: number, reducedMotion: boolean) {
  const beat = Math.max(0, seconds - formationSeconds) % cycleSeconds
  const index = beats.findIndex((boundary) => boundary > beat) - 1
  const next = poses[(index + 1) % poses.length]
  const offset = (beat - beats[index]) / (beats[index + 1] - beats[index])
  const eased = (1 - Math.cos(Math.PI * offset)) / 2
  const pose = reducedMotion ? poses[0] : poses[index].map((value, i) => value + (next[i] - value) * eased)
  const assembly = reducedMotion ? 1 : 1 - (1 - Math.min(seconds / formationSeconds, 1)) ** 3

  return particles.map((particle, index) => {
    const [x, y] = position(particle, pose)
    const angle = index * 2.39996 + (1 - assembly) * 0.35
    const distance = 7 + (index * 17 % 19) * 0.67
    const fromX = 24 + Math.cos(angle) * distance
    const fromY = 24 + Math.sin(angle) * distance * 0.79

    return {
      x: fromX + (x - fromX) * assembly,
      y: fromY + (y - fromY) * assembly,
      radius: index % 7 === 0 ? 0.58 : 0.49,
      faint: index % 5 === 0,
    }
  })
}
