import { typeScale, weightName } from "@/lib/tokens/type-scale"

const SAMPLE = "The quick brown fox jumps over the lazy dog."

export function TypeSection() {
  return (
    <div className="divide-y divide-g30">
      {typeScale.map((t) => (
        <div key={t.token} className="grid gap-4 py-6 first:pt-0 sm:grid-cols-[220px_1fr]">
          <div>
            <div className="text-title-body">{t.label}</div>
            <div className="mt-1 text-body text-g500">{weightName[t.weight]}</div>
            <div className="text-body text-g500">
              {t.size}px / {t.line}px
            </div>
            <code className="mt-1 block font-mono text-xs text-g100">{t.cls.split(" ")[0]}</code>
          </div>
          <div>
            <p className={t.cls}>{SAMPLE}</p>
            <p className="mt-1.5 max-w-xl text-body text-g100">{t.usage}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
