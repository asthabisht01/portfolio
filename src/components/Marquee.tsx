import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/motion'

/** A tilted ink strip whose speed and direction react to scroll velocity. */
export function Marquee({ items, tilt = -2, tone = 'ink' }: { items: string[]; tilt?: number; tone?: 'ink' | 'accent' }) {
  const track = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (prefersReducedMotion() || !track.current) return
    const tween = gsap.to(track.current, { xPercent: -50, repeat: -1, duration: 38, ease: 'none', paused: true })
    const st = ScrollTrigger.create({
      trigger: track.current,
      start: 'top bottom',
      end: 'bottom top',
      // only animate while visible
      onToggle: (self) => (self.isActive ? tween.play() : tween.pause()),
      onUpdate: (self) => {
        const v = self.getVelocity() / 300
        gsap.to(tween, { timeScale: (self.direction < 0 ? -1 : 1) * Math.min(5, 1 + Math.abs(v)), duration: 0.3, overwrite: true })
        gsap.to(tween, { timeScale: self.direction < 0 ? -1 : 1, duration: 1.2, delay: 0.3 })
      },
    })
    return () => {
      tween.kill()
      st.kill()
    }
  }, [])

  const row = (
    <div className="flex shrink-0 items-center">
      {items.map((t) => (
        <span key={t} className="flex items-center gap-5 px-5 text-xl font-light tracking-[-0.03em] md:gap-6 md:px-6 md:text-[2.1rem]">
          {t}
          {tone === 'accent' ? (
            <svg viewBox="-1 -4 20 20" className="h-3.5 w-3.5 shrink-0 md:h-5 md:w-5" aria-hidden="true">
              <path d="M0 4C0-1 7-3 9 2C11-3 18-1 18 4C18 10 9 15 9 15S0 10 0 4Z" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 md:h-6 md:w-6" aria-hidden="true">
              <path d="M12 2c.6 5.4 2.4 8.4 10 10-7.6 1.6-9.4 4.6-10 10-.6-5.4-2.4-8.4-10-10 7.6-1.6 9.4-4.6 10-10z" fill="currentColor" />
            </svg>
          )}
        </span>
      ))}
    </div>
  )
  const colors = tone === 'ink' ? 'bg-ink text-paper' : 'bg-coral text-navy'
  return (
    <div aria-hidden="true" data-loop className={`relative z-10 -mx-4 overflow-hidden py-2.5 md:py-3.5 ${colors}`} style={{ transform: `rotate(${tilt}deg)` }}>
      <div ref={track} className="flex w-max will-change-transform">
        {row}
        {row}
      </div>
    </div>
  )
}
