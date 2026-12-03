import Image, { type ImageProps } from "next/image"
import { PosterFallback } from "@/components/events/poster-fallback"
import { cn } from "@/lib/utils"

/**
 * An event's artwork, or the generated fallback tile when it has none, so no other event's poster is
 * ever borrowed. Decorative: the event's title is always written beside it.
 */
export function EventPoster({
  title,
  src,
  className,
  width = 64,
  height = 64,
  ...imageProps
}: { title: string; src?: string; className?: string } & Partial<Omit<ImageProps, "src" | "alt" | "className">>) {
  if (!src) return <PosterFallback title={title} className={className} />
  return <Image src={src} alt="" width={width} height={height} className={cn("object-cover", className)} {...imageProps} />
}
