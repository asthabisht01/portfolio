import { useEffect, useRef, useState } from 'react'
import { gsap, isFinePointer, prefersReducedMotion } from '../lib/motion'

/**
 * Desktop-only ink cursor: a dot + a lagging ring. The ring swells over
 * anything interactive and shows a label for elements with data-cursor="…".
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')
  const [enabled] = useState(() => isFinePointer())

  useEffect(() => {
    if (!enabled || !dot.current || !ring.current) return
    document.documentElement.classList.add('has-cursor')
    const lag = prefersReducedMotion() ? 0.01 : 0.45
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.08, ease: 'power3' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.08, ease: 'power3' })
    const rx = gsap.quickTo(ring.current, 'x', { duration: lag, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: lag, ease: 'power3' })
    let visible = false

    const move = (e: PointerEvent) => {
      if (!visible) {
        visible = true
        gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.3 })
      }
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
    }
    const over = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('a, button, [data-cursor], input, textarea, label, [role="tab"]')
      const text = t?.dataset.cursor ?? ''
      setLabel(text && text !== 'top' ? text : '')
      const isText = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')
      gsap.to(ring.current, { scale: t ? (text && text !== 'top' ? 2.6 : isText ? 0.6 : 1.7) : 1, duration: 0.4, ease: 'power3.out' })
      gsap.to(dot.current, { scale: t ? 0 : 1, duration: 0.25 })
    }
    const leave = () => {
      visible = false
      gsap.to([dot.current, ring.current], { opacity: 0, duration: 0.3 })
    }
    const down = () => gsap.to(ring.current, { scale: '-=0.3', duration: 0.15, yoyo: true, repeat: 1 })

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerover', over, { passive: true })
    window.addEventListener('pointerdown', down, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
      window.removeEventListener('pointerdown', down)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <>
      <div
        ref={ring}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[120] -ml-5 -mt-5 grid h-10 w-10 place-items-center rounded-full border-[1.5px] border-accent opacity-0 mix-blend-normal"
      >
        <span className="font-hand text-[9px] font-bold leading-none text-accent">{label}</span>
      </div>
      <div ref={dot} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[121] -ml-1 -mt-1 h-2 w-2 rounded-full bg-accent opacity-0" />
    </>
  )
}
