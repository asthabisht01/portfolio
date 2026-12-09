import { useEffect } from 'react'
import { gsap } from '../lib/motion'

/** How long the CSS ink-drawing in index.html takes before the sheet can lift. */
const DRAW_MS = 1150

/**
 * Drives the static intro in index.html: once the "AB" monogram has been
 * inked (pure CSS, starts on first paint) the paper sheet lifts away.
 * Phones, reduced-motion users and repeat visits skip it entirely.
 */
export function Loader({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const el = document.getElementById('loader')
    if (!el || document.documentElement.classList.contains('skip-loader')) {
      el?.remove()
      onDone()
      return
    }
    let tl: gsap.core.Timeline | undefined
    const wait = Math.max(0, DRAW_MS - performance.now())
    const t = window.setTimeout(() => {
      tl = gsap
        .timeline()
        .to(el.querySelector('.ld-inner'), { y: -30, opacity: 0, duration: 0.3, ease: 'power2.in' })
        .add(() => onDone(), '-=0.05')
        .to(el, { yPercent: -100, duration: 0.7, ease: 'expo.inOut' }, '<')
        .add(() => {
          el.remove()
          try {
            sessionStorage.setItem('intro-seen', '1')
          } catch {
            /* private mode */
          }
        })
    }, wait)
    return () => {
      clearTimeout(t)
      tl?.kill()
    }
  }, [onDone])

  return null
}
