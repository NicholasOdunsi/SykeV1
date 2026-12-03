export function UserMessage({ text }: { text: string }) {
  return (
    <p
      data-slot="user-message"
      className="ms-auto w-fit max-w-[min(100%,588px)] rounded-lg bg-g700 px-3 py-2.5 text-body whitespace-pre-wrap text-g0 dark:bg-g600 [overflow-wrap:anywhere] sm:px-4 sm:py-3 sm:text-body-lg"
    >
      {text}
    </p>
  )
}
