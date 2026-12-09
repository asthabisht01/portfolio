import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { gsap, prefersReducedMotion } from '../lib/motion'

/**
 * Hidden easter egg: type "ping" anywhere (or tap the AB logo 3× quickly)
 * and a table-tennis ball rallies across the page. A nod to her nationals.
 */
export function EasterEgg({ trigger }: { trigger: number }) {
  const [active, setActive] = useState(false)
  const ball = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // eslint-disable-next-line no-console
    console.log(
      '%cHi there 👋%c\nRecruiter or developer, thanks for looking under the hood.\nPsst: type "ping" anywhere on the page.',
      'font: 600 20px system-ui; color: #FF6B5B',
      'font: 13px system-ui; color: #6b7280',
    )
    let buf = ''
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, [contenteditable]')) return
      buf = (buf + e.key.toLowerCase()).slice(-4)
      if (buf === 'ping') {
        buf = ''
        setActive(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (trigger > 0) setActive(true)
  }, [trigger])

  useEffect(() => {
    if (!active) return
    const done = window.setTimeout(() => setActive(false), 3800)
    if (!ball.current || prefersReducedMotion()) return () => clearTimeout(done)
    const w = window.innerWidth
    const h = window.innerHeight
    const tl = gsap.timeline()
    const hops = [
      [0.08, 0.7],
      [0.92, 0.55],
      [0.12, 0.62],
      [0.88, 0.5],
      [0.5, 0.75],
    ]
    gsap.set(ball.current, { x: -40, y: h * 0.6 })
    hops.forEach(([fx, fy], i) => {
      tl.to(ball.current, { x: w * fx, duration: 0.55, ease: 'none' }, i * 0.55)
      tl.to(ball.current, { y: h * 0.25, duration: 0.275, ease: 'power2.out' }, i * 0.55)
      tl.to(ball.current, { y: h * fy, duration: 0.275, ease: 'power2.in' }, i * 0.55 + 0.275)
    })
    tl.to(ball.current, { scale: 0, duration: 0.3 })
    return () => {
      tl.kill()
      clearTimeout(done)
    }
  }, [active])

  return (
    <AnimatePresence>
      {active && (
        <motion.div className="pointer-events-none fixed inset-0 z-[110]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div ref={ball} className="absolute left-0 top-0 h-7 w-7 rounded-full bg-[#f7f3ea] shadow-[inset_-4px_-4px_0_rgb(0_0_0/0.12),0_8px_20px_rgb(0_0_0/0.25)] ring-1 ring-black/10" />
          <motion.div
            role="status"
            initial={{ y: 30, opacity: 0, rotate: -4 }}
            animate={{ y: 0, opacity: 1, rotate: -2 }}
            exit={{ y: 20, opacity: 0 }}
            className="absolute bottom-8 left-1/2 w-[min(90vw,26rem)] -translate-x-1/2 rounded-2xl bg-fg px-6 py-4 text-center text-bg shadow-2xl"
          >
            <p className="t-serif text-3xl">pong!</p>
            <p className="mt-1 text-sm opacity-80">You found it. Astha played table tennis at nationals and won 2 university golds. 🏓</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
