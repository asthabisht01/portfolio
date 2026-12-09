import type { ReactNode } from 'react'

/** Wrap figures like "200+", "60–80%", "25%" in a marker highlight. */
export function highlightNumbers(text: string, className = 'marker font-semibold'): ReactNode[] {
  const re = /(\d+(?:[–-]\d+)?%?\+?%?)/g
  const out: ReactNode[] = []
  let last = 0
  let m: RegExpExecArray | null
  let k = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    out.push(
      <mark key={k++} className={`bg-transparent text-inherit ${className}`}>
        {m[0]}
      </mark>,
    )
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}
