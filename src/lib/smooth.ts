import Lenis from 'lenis'
import { gsap, ScrollTrigger, isFinePointer, prefersReducedMotion } from './motion'

let lenis: Lenis | null = null

export function startSmoothScroll() {
  // Smooth scrolling is a desktop nicety; touch devices keep native momentum.
  if (lenis || prefersReducedMotion() || !isFinePointer()) return lenis
  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis?.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export const getLenis = () => lenis

/** Scroll to a section id (or top). Uses Lenis when active, native otherwise. */
export function scrollToId(id: string | null) {
  const target = id ? document.getElementById(id) : null
  if (id && !target) return
  if (lenis) {
    lenis.scrollTo(target ?? 0, { offset: id ? -72 : 0, duration: 1.4 })
  } else {
    if (target) target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }
  if (target) {
    // Move keyboard focus to the section for accessibility.
    target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  }
}

export function lockScroll(locked: boolean) {
  if (lenis) (locked ? lenis.stop() : lenis.start())
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}
