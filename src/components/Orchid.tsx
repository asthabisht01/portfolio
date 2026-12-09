import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/motion'

type Props = {
  src: string
  blur: string
  width: number
  height: number
  className?: string
  /** where the bloom flies in from */
  from?: 'left' | 'right'
  /** parallax strength; positive drifts up faster than the page */
  speed?: number
  delay?: number
  sway?: boolean
  /** skip the built-in entrance (a parent timeline drives it) */
  manual?: boolean
}

/**
 * A glowing orchid. It arrives as a motion-blurred streak and resolves into
 * a sharp bloom, drifts with parallax, and smears again when you scroll fast.
 * Two stacked WebP images (sharp + blurred) keep every frame a cheap
 * opacity/transform change.
 */
export function Orchid({ src, blur, width, height, className = '', from = 'right', speed = 0.15, delay = 0, sway = true, manual }: Props) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    const inner = el.querySelector<HTMLElement>('.o-inner')!
    const smear = el.querySelector<HTMLElement>('.o-blur')!
    const sharp = el.querySelector<HTMLElement>('.o-sharp')!
    const triggers: ScrollTrigger[] = []
    let entered = manual

    if (!manual) {
      const dx = from === 'right' ? 160 : -160
      gsap.set(inner, { x: dx, rotate: from === 'right' ? 10 : -10, scale: 0.85 })
      gsap.set(sharp, { opacity: 0 })
      gsap.set(smear, { opacity: 1 })
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: 'top 88%',
          once: true,
          onEnter: () => {
            gsap
              .timeline({ delay, onComplete: () => void (entered = true) })
              .to(inner, { x: 0, rotate: 0, scale: 1, duration: 1.8, ease: 'expo.out' }, 0)
              .to(sharp, { opacity: 1, duration: 1.1, ease: 'power2.out' }, 0.15)
              .to(smear, { opacity: 0, duration: 1.3, ease: 'power2.out' }, 0.25)
          },
        }),
      )
    }

    // parallax
    if (speed) {
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.8,
          onUpdate: (self) => gsap.set(el, { yPercent: (0.5 - self.progress) * speed * 100 }),
        }),
      )
    }

    // fast scrolling smears the bloom again
    const setSmear = gsap.quickTo(smear, 'opacity', { duration: 0.35, ease: 'power2.out' })
    let calm: number | undefined
    triggers.push(
      ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          if (!entered) return
          const v = Math.min(0.85, Math.abs(self.getVelocity()) / 4500)
          setSmear(v)
          clearTimeout(calm)
          calm = window.setTimeout(() => setSmear(0), 140)
        },
      }),
    )

    return () => {
      clearTimeout(calm)
      triggers.forEach((t) => t.kill())
    }
  }, [from, speed, delay, manual])

  return (
    <div ref={root} aria-hidden="true" className={`orchid ${className}`}>
      <div className="o-inner relative">
        <div className={sway ? 'anim-sway origin-[30%_90%]' : ''}>
          <div className="relative">
            <img className="o-sharp" src={src} alt="" width={width} height={height} loading="lazy" decoding="async" draggable={false} />
            <img className="o-blur" src={blur} alt="" width={width} height={height} loading="lazy" decoding="async" draggable={false} />
          </div>
        </div>
      </div>
    </div>
  )
}
