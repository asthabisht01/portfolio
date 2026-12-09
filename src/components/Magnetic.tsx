import { useRef, type ReactNode } from 'react'
import { gsap, isFinePointer, prefersReducedMotion } from '../lib/motion'

/** Wrap an interactive element: it leans toward the cursor on desktop. */
export function Magnetic({ children, strength = 0.35, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const enabled = () => isFinePointer() && !prefersReducedMotion()

  return (
    <span
      ref={ref}
      className={`inline-block ${className}`}
      onPointerMove={(e) => {
        if (!enabled() || !ref.current) return
        const r = ref.current.getBoundingClientRect()
        const x = (e.clientX - (r.left + r.width / 2)) * strength
        const y = (e.clientY - (r.top + r.height / 2)) * strength
        gsap.to(ref.current, { x, y, duration: 0.5, ease: 'power3.out' })
      }}
      onPointerLeave={() => {
        if (!ref.current) return
        gsap.to(ref.current, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.35)' })
      }}
    >
      {children}
    </span>
  )
}
