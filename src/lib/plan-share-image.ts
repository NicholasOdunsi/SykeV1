import { planShareCity, planShareCode, planSharePosterSize } from "@/lib/plan-share-pages"
import { colorFor } from "@/lib/poster-fallback-color"
import type { CalendarEvent, PlanSummary } from "@/lib/schemas"

const margin = 57
const dayFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", timeZone: "UTC" })
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" })

function loadArtwork(src?: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null)
  const image = new Image()
  image.crossOrigin = "anonymous"
  image.src = src
  return image.decode().then(() => image, () => null)
}

function drawContained(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  anchorX: number,
  center: number,
  maxWidth: number,
  maxHeight: number,
  align: "center" | "right" = "right",
) {
  const scale = Math.min(maxWidth / image.naturalWidth, maxHeight / image.naturalHeight)
  const w = image.naturalWidth * scale
  const h = image.naturalHeight * scale
  const x = anchorX - (align === "center" ? w / 2 : w)
  const y = center - h / 2
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, 7)
  ctx.clip()
  ctx.drawImage(image, x, y, w, h)
  ctx.restore()
}

function wrapText(ctx: CanvasRenderingContext2D, value: string, maxWidth: number, maxLines: number) {
  const lines = [""]
  for (const word of value.trim().split(/\s+/)) {
    const index = lines.length - 1
    const next = lines[index] ? `${lines[index]} ${word}` : word
    if (ctx.measureText(next).width <= maxWidth) {
      lines[index] = next
    } else {
      lines.push(word)
    }
  }

  const wrapped = lines.filter(Boolean)
  return wrapped.slice(0, maxLines).map((line, index) => {
    const hasMore = index === maxLines - 1 && wrapped.length > maxLines
    if (!hasMore && ctx.measureText(line).width <= maxWidth) return line
    const characters = Array.from(line)
    while (characters.length && ctx.measureText(`${characters.join("")}…`).width > maxWidth) characters.pop()
    return `${characters.join("").trimEnd()}…`
  })
}

function drawLine(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}

/** Draws the ticket layout once for both the preview and the shared PNG. */
export async function renderPlanShareImage(
  plan: PlanSummary,
  events: readonly CalendarEvent[],
  page: number,
  pageCount: number,
) {
  const count = plan.events?.length ?? 0
  const { featured, width, height } = planSharePosterSize(count)
  const innerWidth = width - 2 * margin
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Image export is unavailable")

  const styles = getComputedStyle(document.documentElement)
  const dark = styles.getPropertyValue("--color-g900").trim()
  const paper = styles.getPropertyValue("--color-g0").trim()
  const quiet = styles.getPropertyValue("--color-g500").trim()
  const divider = styles.getPropertyValue("--color-g200").trim()
  const artworkBackground = styles.getPropertyValue("--color-g20").trim()
  const rule = styles.getPropertyValue("--color-g50").trim()
  const body = styles.getPropertyValue("--font-dm-sans").trim() || "sans-serif"
  const mono = styles.getPropertyValue("--font-dm-mono").trim() || "monospace"
  const display = styles.getPropertyValue("--font-bricolage").trim() || body
  const [logo, artwork, fallbackMark] = await Promise.all([
    loadArtwork("/syke-logo.svg"),
    Promise.all(events.map((event) => loadArtwork(event.posterSrc))),
    featured ? loadArtwork("/poster-mark.svg") : null,
    document.fonts.load(`800 122px ${display}`),
    document.fonts.load(`800 37px ${body}`),
    document.fonts.load(`600 32px ${body}`),
    document.fonts.load(`500 42px ${mono}`),
  ])

  ctx.fillStyle = dark
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = paper
  ctx.textBaseline = "alphabetic"
  if (logo) {
    ctx.filter = "brightness(0) invert(1)"
    ctx.drawImage(logo, margin, margin, 112, 62)
    ctx.filter = "none"
  }
  ctx.font = `700 32px ${body}`
  ctx.textAlign = "right"
  ctx.fillText("www.syke.com", width - margin, margin + 41)
  const countLabel = `${count} ${count === 1 ? "event" : "events"}`
  const titleWidth = innerWidth - ctx.measureText(countLabel).width - 38
  let titleSize = featured ? 108 : 122
  ctx.letterSpacing = "-6px"
  ctx.font = `800 ${titleSize}px ${display}`
  let title = wrapText(ctx, plan.name, titleWidth, 2)
  while (titleSize > 82 && title.some((line) => line.endsWith("…"))) {
    titleSize -= 4
    ctx.font = `800 ${titleSize}px ${display}`
    ctx.letterSpacing = `${-titleSize * .05}px`
    title = wrapText(ctx, plan.name, titleWidth, 2)
  }
  ctx.textAlign = "left"
  const titleBaseline = 130 + titleSize
  const titleLeading = titleSize * .92
  title.forEach((line, index) => ctx.fillText(line, margin, titleBaseline + index * titleLeading))
  ctx.letterSpacing = "0px"

  const headerBottom = titleBaseline + 44 + (title.length - 1) * titleLeading
  ctx.font = `700 32px ${body}`
  ctx.textAlign = "right"
  ctx.fillText(countLabel, width - margin, headerBottom - 42)
  if (pageCount > 1) {
    ctx.font = `600 26px ${body}`
    ctx.fillStyle = rule
    ctx.fillText(`Part ${page + 1} of ${pageCount}`, width - margin, headerBottom - 10)
  }
  ctx.strokeStyle = divider
  ctx.lineWidth = 2
  drawLine(ctx, margin, headerBottom, width - margin, headerBottom)

  const footerTop = height - (featured ? 122 : 147)
  const gap = 16
  const available = footerTop - headerBottom - 2 * 30
  const rowHeight = Math.min(380, (available - (events.length - 1) * gap) / events.length)
  const start = headerBottom + 30 + (available - (events.length * rowHeight + (events.length - 1) * gap)) / 2
  const featureGap = 24
  const featureWidth = (innerWidth - (events.length - 1) * featureGap) / events.length
  const stub = margin + 140

  events.forEach((event, index) => {
    if (featured) {
      const left = margin + index * (featureWidth + featureGap)
      const top = headerBottom + 27
      const bottom = footerTop - 27
      const perforation = bottom - 151
      ctx.fillStyle = paper
      ctx.beginPath()
      ctx.roundRect(left, top, featureWidth, bottom - top, 7)
      ctx.fill()

      const image = artwork[index]
      ctx.fillStyle = image ? artworkBackground : colorFor(event.title)
      ctx.beginPath()
      ctx.roundRect(left, top, featureWidth, perforation - top, [7, 7, 0, 0])
      ctx.fill()
      if (image) {
        drawContained(ctx, image, left + featureWidth / 2, (top + perforation) / 2, featureWidth - 42, perforation - top - 32, "center")
      } else if (fallbackMark) {
        ctx.save()
        ctx.globalCompositeOperation = "multiply"
        ctx.globalAlpha = 0.5
        drawContained(ctx, fallbackMark, left + featureWidth / 2, (top + perforation) / 2, featureWidth * 0.72, (perforation - top) * 0.76, "center")
        ctx.restore()
      }

      ctx.strokeStyle = rule
      ctx.setLineDash([6, 5])
      drawLine(ctx, left + 12, perforation, left + featureWidth - 12, perforation)
      ctx.setLineDash([])
      ctx.fillStyle = dark
      for (const x of [left, left + featureWidth]) {
        ctx.beginPath()
        ctx.arc(x, perforation, 12, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.textAlign = "left"
      ctx.font = `800 44px ${body}`
      const lines = wrapText(ctx, event.title, featureWidth - 44, 2)
      const titleTop = perforation + (lines.length === 1 ? 65 : 49)
      lines.forEach((line, lineIndex) => ctx.fillText(line, left + 22, titleTop + lineIndex * 45))
      ctx.fillStyle = quiet
      ctx.font = `600 29px ${body}`
      const day = new Date(event.date)
      const city = planShareCity(event.venue)
      ctx.fillText([dayFormat.format(day) + " " + monthFormat.format(day), city].filter(Boolean).join(" · "), left + 22, titleTop + (lines.length - 1) * 45 + 37)
      return
    }

    const y = start + index * (rowHeight + gap)
    const center = y + rowHeight / 2
    ctx.fillStyle = paper
    ctx.beginPath()
    ctx.roundRect(margin, y, innerWidth, rowHeight, 7)
    ctx.fill()
    ctx.fillStyle = dark
    for (const [x, cutY] of [[stub, y], [stub, y + rowHeight], [margin, center], [width - margin, center]]) {
      ctx.beginPath()
      ctx.arc(x, cutY, 12, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.strokeStyle = rule
    ctx.setLineDash([6, 5])
    drawLine(ctx, stub, y + 17, stub, y + rowHeight - 17)
    ctx.setLineDash([])

    const day = new Date(event.date)
    ctx.textAlign = "center"
    ctx.font = `800 57px ${body}`
    ctx.fillText(dayFormat.format(day), margin + 69, center + 8)
    ctx.font = `700 25px ${body}`
    ctx.fillStyle = quiet
    ctx.fillText(monthFormat.format(day), margin + 69, center + 43)

    const image = artwork[index]
    const artworkWidth = Math.min(247, rowHeight * 1.7)
    if (image) drawContained(ctx, image, width - margin - 17, center, artworkWidth, rowHeight - 31)
    const x = stub + 26
    const right = width - margin - (image ? artworkWidth + 34 : 26)
    ctx.textAlign = "left"
    ctx.fillStyle = dark
    ctx.font = `800 37px ${body}`
    const lines = wrapText(ctx, event.title, right - x, 2)
    const city = planShareCity(event.venue)
    const textHeight = lines.length * 40 + (city ? 32 : 0)
    const top = center - textHeight / 2
    lines.forEach((line, lineIndex) => ctx.fillText(line, x, top + 32 + lineIndex * 40))
    if (city) {
      ctx.font = `600 27px ${body}`
      ctx.fillStyle = quiet
      ctx.fillText(city, x, top + textHeight - 4)
    }
  })

  ctx.strokeStyle = divider
  drawLine(ctx, margin, footerTop, width - margin, footerTop)
  ctx.fillStyle = paper
  ctx.font = `700 35px ${body}`
  ctx.textAlign = "left"
  const code = planShareCode(plan)
  ctx.fillText(code ? "Use code on Syke" : "Made with Syke", margin, footerTop + 54)
  if (code) {
    ctx.fillStyle = rule
    ctx.font = `500 28px ${body}`
    ctx.fillText("Get this plan", margin, footerTop + 89)

    ctx.font = `500 42px ${mono}`
    const badgeWidth = ctx.measureText(code).width + 52
    ctx.fillStyle = paper
    ctx.beginPath()
    ctx.roundRect(width - margin - badgeWidth, footerTop + 25, badgeWidth, 64, 7)
    ctx.fill()
    ctx.fillStyle = dark
    ctx.textAlign = "right"
    ctx.fillText(code, width - margin - 26, footerTop + 71)
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((image) => image ? resolve(image) : reject(new Error("Image export failed")), "image/png")
  })
  const name = plan.name.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 80).toLowerCase() || "syke-plan"
  return new File([blob], `${name}${pageCount > 1 ? `-${page + 1}` : ""}.png`, { type: "image/png" })
}
