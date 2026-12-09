import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { usePauseOffscreen } from './hooks/useInView'
import { startSmoothScroll } from './lib/smooth'
import { ScrollTrigger } from './lib/motion'
import { Loader } from './components/Loader'
import { Nav } from './components/Nav'
import { ScrollProgress } from './components/ScrollProgress'
import { Cursor } from './components/Cursor'
import { Hero } from './sections/Hero'

const BelowFold = lazy(() => import('./BelowFold'))
const Footer = lazy(() => import('./BelowFold').then((m) => ({ default: m.Footer })))

export default function App() {
  const [ready, setReady] = useState(false)
  const [sectionsReady, setSectionsReady] = useState(false)
  const [egg, setEgg] = useState(0)
  const taps = useRef<number[]>([])

  const onLoaded = useCallback(() => setReady(true), [])
  const onSections = useCallback(() => setSectionsReady(true), [])
  usePauseOffscreen(sectionsReady)

  useEffect(() => {
    if (!ready) return
    startSmoothScroll()
    // fonts/images can shift layout; let ScrollTrigger re-measure
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true })
  }, [ready])

  // Easter egg alt trigger: tap the logo 3× within a second.
  const onLogo = () => {
    const now = Date.now()
    taps.current = [...taps.current.filter((t) => now - t < 1000), now]
    if (taps.current.length >= 3) {
      taps.current = []
      setEgg((n) => n + 1)
    }
  }

  return (
    <>
      <Loader onDone={onLoaded} />
      <ScrollProgress />
      <Cursor />
      <div className="grain" aria-hidden="true" />
      <Nav onLogoClick={onLogo} sectionsReady={sectionsReady} />
      <main id="main">
        <Hero ready={ready} />
        <Suspense fallback={<div className="min-h-screen" />}>
          <BelowFold onReady={onSections} egg={egg} />
        </Suspense>
      </main>
      {sectionsReady && (
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      )}
    </>
  )
}
