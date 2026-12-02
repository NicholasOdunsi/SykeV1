export function SykeReply({ text }: { text: string }) {
  return (
    <p
      data-slot="syke-reply"
      className="w-fit max-w-[min(100%,622px)] rounded-[8px] bg-muted px-3 py-2.5 text-body whitespace-pre-wrap text-foreground [overflow-wrap:anywhere] sm:px-4 sm:py-3 sm:text-body-lg"
    >
      {text}
    </p>
  )
}
