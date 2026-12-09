import { useEffect, useState, type ComponentType } from 'react'
import { marquee } from './data/content'
import { useGlobalReveal } from './hooks/useInView'
import { ScrollTrigger } from './lib/motion'
import { Marquee } from './components/Marquee'
import { EasterEgg } from './components/EasterEgg'
import { RecruiterTLDR } from './sections/RecruiterTLDR'
import { About } from './sections/About'
import { Interlude } from './sections/Interlude'
import { Work } from './sections/Work'
import { Services } from './sections/Services'
import { Education } from './sections/Education'
import { Skills } from './sections/Skills'
import { Beyond } from './sections/Beyond'
import { Contact } from './sections/Contact'
export { Footer } from './sections/Footer'

const Strip = () => (
  <div className="zone-a bg-bg py-2 [overflow-x:clip]">
    <Marquee items={marquee} tilt={-2} tone="accent" />
  </div>
)

/** Page order below the hero. */
const parts: ComponentType[] = [RecruiterTLDR, Strip, About, Work, Services, Skills, Interlude, Education, Beyond, Contact]

const idle = (cb: () => void) => {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(cb, { timeout: 250 })
    return () => window.cancelIdleCallback(id)
  }
  const id = window.setTimeout(cb, 16)
  return () => clearTimeout(id)
}

/**
 * Everything below the hero, in its own lazily-loaded chunk. Sections mount
 * one per idle slice instead of all at once, so the main thread never
 * blocks long enough to make the page feel stuck.
 */
export default function BelowFold({ onReady, egg }: { onReady: () => void; egg: number }) {
  const [count, setCount] = useState(2)
  useGlobalReveal([count])

  useEffect(() => {
    if (count < parts.length) return idle(() => setCount((c) => c + 1))
    onReady()
    ScrollTrigger.refresh()
    // A deep link (#contact) can only resolve once every section exists.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [count, onReady])

  return (
    <>
      {parts.slice(0, count).map((Part, i) => (
        <Part key={i} />
      ))}
      <EasterEgg trigger={egg} />
    </>
  )
}
