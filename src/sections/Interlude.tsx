import { useEffect, useRef } from 'react'
import { interlude, orchids } from '../data/content'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/motion'

/** Flip the fixed UI (nav, cursor, progress bar) to the zone on screen. */
const setZone = (z: 'a' | 'b') => {
  if (document.documentElement.dataset.zone !== z) document.documentElement.dataset.zone = z
}

/**
 * The hand-over between the two halves. A cream circle opens out of the
 * navy page while the headline slides in line by line and an orchid spray
 * sweeps in, arriving as a motion-blurred streak and resolving into focus.
 */
export function Interlude() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const triggers: ScrollTrigger[] = []

    // Whatever happens, past this point the page is in zone B.
    triggers.push(
      ScrollTrigger.create({
        trigger: el,
        start: () => `top+=${window.innerHeight * 0.55} top`,
        endTrigger: document.documentElement,
        end: 'bottom bottom',
        onToggle: (self) => setZone(self.isActive ? 'b' : 'a'),
      }),
    )

    if (prefersReducedMotion()) {
      el.classList.add('is-static')
      return () => triggers.forEach((t) => t.kill())
    }

    const sheet = el.querySelector('.il-sheet')
    const lines = el.querySelectorAll('.il-line')
    const spray = el.querySelector('.il-spray')
    const sharp = el.querySelector('.il-spray .o-sharp')
    const smear = el.querySelector('.il-spray .o-blur')
    const ghost = el.querySelector('.il-ghost')
    const dot = el.querySelector('.il-dot')

    const tl = gsap.timeline({ defaults: { ease: 'none' } })
    tl.fromTo(dot, { scale: 1, opacity: 1 }, { scale: 3, opacity: 0, duration: 0.08 }, 0)
      .fromTo(sheet, { clipPath: 'circle(0% at 50% 55%)' }, { clipPath: 'circle(150% at 50% 55%)', duration: 0.5, ease: 'power2.in' }, 0)
      .fromTo(lines, { xPercent: (i) => (i % 2 ? 40 : -40), opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.32, stagger: 0.07, ease: 'power3.out' }, 0.16)
      .fromTo(spray, { xPercent: 45, yPercent: 10, rotate: 14, scale: 0.75 }, { xPercent: 0, yPercent: 0, rotate: 0, scale: 1, duration: 0.55, ease: 'power3.out' }, 0.22)
      .fromTo(smear, { opacity: 1 }, { opacity: 0, duration: 0.4, ease: 'power2.out' }, 0.38)
      .fromTo(sharp, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.3)
      .fromTo(ghost, { opacity: 0.9, x: 60 }, { opacity: 0, x: 0, duration: 0.35 }, 0.5)
      .to({}, { duration: 0.15 })

    triggers.push(
      ScrollTrigger.create({
        trigger: el,
        start: 'top 65%',
        end: 'bottom bottom',
        scrub: 0.7,
        animation: tl,
      }),
    )
    return () => {
      triggers.forEach((t) => t.kill())
      tl.kill()
    }
  }, [])

  return (
    <section ref={root} id="interlude" aria-labelledby="interlude-title" className="interlude relative h-[260vh] bg-navy dark:bg-[#0a1226] [&.is-static]:h-auto">
      <div className="sticky top-0 h-screen overflow-hidden [.is-static_&]:relative [.is-static_&]:h-auto [.is-static_&]:min-h-screen">
        {/* navy side: the last of the coral glow, and the seed of the circle */}
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_55%,rgb(255_107_91/0.22),transparent_70%)]" />
        <div aria-hidden="true" className="il-dot absolute left-1/2 top-[55%] h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orchid shadow-[0_0_40px_10px_rgb(230_91_196/0.6)]" />
        <p aria-hidden="true" className="label absolute left-1/2 top-[calc(55%+2.5rem)] -translate-x-1/2 text-cream/60">keep scrolling</p>

        {/* cream side */}
        <div className="il-sheet zone-b absolute inset-0 bg-bg [.is-static_&]:relative [.is-static_&]:min-h-screen">
          <div aria-hidden="true" className="col-rules absolute inset-0 mx-auto max-w-7xl opacity-70" />
          <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-5 py-24 md:px-8">
            <p className="label mb-6 flex items-center gap-3 text-muted">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-orchid" /> {interlude.label}
            </p>
            <h2 id="interlude-title" className="t-heavy relative z-10 text-[clamp(2.4rem,10.8vw,10.5rem)]">
              {interlude.lines.map((l, i) => (
                <span key={i} className="il-line block whitespace-nowrap">
                  {l.split(/(\*[^*]+\*)/).map((part, k) =>
                    part.startsWith('*') ? (
                      <span key={k} className="relative inline-block text-accent">
                        <span aria-hidden="true" className="il-ghost absolute inset-0 text-orchid opacity-0 blur-[10px]">
                          {part.slice(1, -1)}
                        </span>
                        <span className="relative">{part.slice(1, -1)}</span>
                      </span>
                    ) : (
                      part
                    ),
                  )}
                </span>
              ))}
            </h2>
          </div>

          <div aria-hidden="true" className="il-spray pointer-events-none absolute -right-[12%] bottom-[-6%] w-[min(92vw,880px)] md:right-[-6%] md:bottom-[2%]">
            <div className="anim-sway origin-[10%_95%]">
              <div className="relative">
                <img className="o-sharp block h-auto w-full" src={orchids.spray} alt="" width={1400} height={1000} loading="lazy" decoding="async" />
                <img className="o-blur absolute inset-0 block h-auto w-full opacity-0" src={orchids.sprayBlur} alt="" width={1400} height={1000} loading="lazy" decoding="async" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
