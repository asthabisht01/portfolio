import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../lib/motion'

/** Ink bar across the top + a tiny pencil riding its tip. */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        gsap.set(bar.current, { scaleX: self.progress })
        gsap.set(tip.current, { x: self.progress * window.innerWidth, opacity: self.progress > 0.01 && self.progress < 0.995 ? 1 : 0 })
      },
    })
    return () => st.kill()
  }, [])
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
      <div ref={bar} className="h-full origin-left scale-x-0 bg-accent" />
      <div ref={tip} className="absolute -top-[5px] left-0 -ml-[7px] h-[13px] w-[13px] rounded-full border-2 border-accent bg-bg opacity-0" />
    </div>
  )
}
