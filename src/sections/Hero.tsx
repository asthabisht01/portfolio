import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, FileDown } from 'lucide-react'
import { hero, openTo, person } from '../data/content'
import { gsap, ScrollTrigger, isFinePointer, prefersReducedMotion } from '../lib/motion'
import { scrollToId } from '../lib/smooth'
import { SplitText } from '../components/SplitText'
import { Magnetic } from '../components/Magnetic'
import { Arrow, ScribbleCircle, ThoughtBubble } from '../components/Doodles'
import { Hamster, Hearts } from '../components/Hamster'

function RotatingRole() {
  const roles = hero.rotatingRoles
  const [i, setI] = useState(0)
  useEffect(() => {
    if (prefersReducedMotion()) return
    const t = setInterval(() => setI((n) => (n + 1) % roles.length), 2600)
    return () => clearInterval(t)
  }, [roles.length])
  return (
    <span className="relative inline-grid overflow-hidden align-bottom">
      {/* the longest role reserves the width so nothing jumps */}
      <span className="invisible col-start-1 row-start-1 whitespace-nowrap" aria-hidden="true">
        {roles.reduce((a, b) => (a.length > b.length ? a : b))}
      </span>
      {roles.map((r, k) => {
        const state = k === i ? 'translate-y-0 opacity-100 blur-0' : k === (i - 1 + roles.length) % roles.length ? '-translate-y-full opacity-0 blur-[3px]' : 'translate-y-full opacity-0 blur-[3px]'
        return (
          <span
            key={r}
            aria-hidden={k !== i}
            className={`col-start-1 row-start-1 whitespace-nowrap font-medium text-accent transition-[transform,opacity,filter] duration-700 ease-[var(--ease-out-expo)] ${state}`}
          >
            {r}
          </span>
        )
      })}
    </span>
  )
}

function Badge() {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
      <defs>
        <path id="badge-circle" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" />
      </defs>
      <circle cx="60" cy="60" r="58" fill="#f4ede0" />
      <text fill="#14213d" fontSize="8.6" fontWeight="600" letterSpacing="0.6" fontFamily="var(--font-sans)">
        <textPath href="#badge-circle" textLength="286" lengthAdjust="spacing">
          {hero.margins.badge}
        </textPath>
      </text>
      <path d="M60 42c1 9 4 15 17 17-12 2-16 7-17 17-1-10-5-15-17-17 12-2 16-8 17-17z" fill="#ff6b5b" />
    </svg>
  )
}

export function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null)
  const spot = useRef<HTMLDivElement>(null)

  // Intro choreography, after the loader lifts.
  useEffect(() => {
    if (!ready || !root.current) return
    const el = root.current
    el.querySelector('.split')?.classList.add('is-in')
    if (prefersReducedMotion() || document.documentElement.classList.contains('no-intro')) {
      el.querySelectorAll('[data-io]').forEach((n) => n.classList.add('is-in'))
      gsap.set(el.querySelectorAll('.hero-pop'), { opacity: 1 })
      return
    }
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
    tl.fromTo(el.querySelector('.hero-glow'), { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 2.4 }, 0)
      .fromTo(el.querySelector('.hero-photo'), { opacity: 1, clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' }, 0.1)
      .fromTo(el.querySelector('.hero-photo img'), { scale: 1.35 }, { scale: 1, duration: 2, ease: 'expo.out' }, 0.25)
      .add(() => el.querySelectorAll('[data-io]').forEach((n) => n.classList.add('is-in')), 0.7)
      .fromTo(el.querySelectorAll('.hero-fade'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.55)
      .fromTo(el.querySelectorAll('.hero-orbit'), { opacity: 0, scale: 0.4, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 1.2, stagger: 0.1, ease: 'back.out(1.8)' }, 1)
    return () => {
      tl.kill()
    }
  }, [ready])

  // Cursor-following glow + layered parallax (desktop only).
  useEffect(() => {
    if (!root.current || !isFinePointer() || prefersReducedMotion()) return
    const el = root.current
    const layers = Array.from(el.querySelectorAll<HTMLElement>('[data-depth]')).map((n) => ({
      depth: Number(n.dataset.depth),
      x: gsap.quickTo(n, 'x', { duration: 1.1, ease: 'power3' }),
      y: gsap.quickTo(n, 'y', { duration: 1.1, ease: 'power3' }),
    }))
    const sx = gsap.quickTo(spot.current, 'x', { duration: 1.4, ease: 'power3' })
    const sy = gsap.quickTo(spot.current, 'y', { duration: 1.4, ease: 'power3' })
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      if (e.clientY > r.bottom) return
      sx(e.clientX - r.left)
      sy(e.clientY - r.top)
      const nx = e.clientX / window.innerWidth - 0.5
      const ny = e.clientY / window.innerHeight - 0.5
      layers.forEach((l) => {
        l.x(nx * l.depth * 40)
        l.y(ny * l.depth * 40)
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    // Scroll away: copy lifts, the photo sinks, the glow swells.
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom top',
      scrub: 0.6,
      onUpdate: (self) => {
        const p = self.progress
        gsap.set(el.querySelector('.hero-copy'), { y: -p * 120, opacity: 1 - p * 0.9 })
        gsap.set(el.querySelector('.hero-visual'), { y: p * 90 })
        gsap.set(el.querySelector('.hero-glow'), { scale: 1 + p * 0.5 })
      },
    })
    return () => {
      window.removeEventListener('pointermove', onMove)
      st.kill()
    }
  }, [])

  return (
    <section id="top" ref={root} className="zone-a relative flex flex-col justify-center overflow-hidden bg-bg pb-16 pt-28 lg:min-h-[100svh] lg:pb-[clamp(2.5rem,7vh,4.5rem)] lg:pt-[clamp(5.5rem,12vh,7.5rem)]" aria-labelledby="hero-title">
      {/* glow field behind fluted glass */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="hero-glow absolute inset-0">
          <div className="anim-drift-a absolute -right-[10%] top-[-20%] h-[62rem] w-[62rem] rounded-full bg-[radial-gradient(closest-side,rgb(255_107_91/0.62),rgb(255_107_91/0.2)_55%,transparent)]" />
          <div className="anim-drift-b absolute -bottom-[45%] -left-[20%] h-[56rem] w-[56rem] rounded-full bg-[radial-gradient(closest-side,rgb(74_108_196/0.45),transparent)]" />
          <div className="anim-drift-b absolute right-[25%] top-[30%] h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(closest-side,rgb(255_170_140/0.35),transparent)] [animation-delay:-6s]" />
        </div>
        <div ref={spot} className="absolute left-0 top-0 -ml-[16rem] -mt-[16rem] hidden h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(closest-side,rgb(255_140_115/0.35),transparent)] md:block" />
        <div className="fluted absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-bg" />
        <Hearts count={5} />
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-5 md:px-8 lg:grid-cols-12 lg:gap-8">
        <div className="hero-copy relative lg:col-span-7">
          <p className="hero-pop hero-fade glass mb-[clamp(1.25rem,3.2vh,2rem)] inline-flex items-center gap-3 rounded-full py-2 pl-3 pr-4 text-[13px] font-medium">
            <span className="relative grid h-2.5 w-2.5 place-items-center">
              <span className="anim-pulse-ring absolute inset-0 rounded-full bg-[#6fdc8c]" />
              <span className="relative h-2.5 w-2.5 rounded-full bg-[#6fdc8c]" />
            </span>
            <span>
              {openTo.headline}
              <span className="hidden text-muted sm:inline"> · {openTo.roles.slice(0, 2).join(' · ')}</span>
            </span>
          </p>

          <SplitText
            as="h1"
            manual
            text={hero.headline}
            className="t-light text-[clamp(2.9rem,9vw,4.4rem)] lg:text-[clamp(3rem,min(5.8vw,9.8vh),6.6rem)]"
            renderEmphasis={(w) => (
              <span className="t-serif relative inline-block pr-[0.06em] text-accent">
                {w}
                <ScribbleCircle className="pointer-events-none absolute -left-[14%] -top-[16%] h-[136%] w-[128%] text-accent" delay={1} dur={1.1} />
              </span>
            )}
          />
          <span id="hero-title" className="sr-only">
            {person.fullName}, {person.title}
          </span>

          <p className="hero-pop hero-fade mt-[clamp(1.25rem,3.4vh,2.25rem)] text-lg lg:text-[clamp(1.05rem,2.2vh,1.25rem)]">
            <span className="text-muted">I’m {person.fullName}, </span>
            <RotatingRole />
          </p>
          <p className="hero-pop hero-fade mt-3 max-w-xl text-base leading-relaxed text-muted lg:text-[clamp(0.95rem,2vh,1.075rem)]">{hero.intro}</p>

          <div className="hero-pop hero-fade mt-[clamp(1.5rem,4vh,2.5rem)] flex flex-wrap items-center gap-3">
            <Magnetic>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault()
                  scrollToId('contact')
                }}
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-accent px-6 py-3.5 font-semibold text-on-accent shadow-[0_18px_40px_-14px_rgb(255_107_91/0.8)]"
              >
                <span className="absolute inset-0 -translate-x-full bg-cream transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-0" aria-hidden="true" />
                <span className="relative">{hero.ctaPrimary}</span>
                <ArrowUpRight size={18} className="relative transition-transform duration-300 group-hover:rotate-45" />
              </a>
            </Magnetic>
            <Magnetic>
              <a href={person.resume} download className="glass group inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-semibold transition-colors duration-300 hover:bg-cream hover:text-navy">
                <FileDown size={18} className="transition-transform duration-300 group-hover:translate-y-0.5" />
                {hero.ctaSecondary}
              </a>
            </Magnetic>
          </div>

          <dl className="hero-pop hero-fade mt-[clamp(1.75rem,4.6vh,3rem)] grid max-w-xl grid-cols-3 gap-4 border-t border-line pt-4 text-[13px]">
            <div>
              <dt className="label text-muted">Now</dt>
              <dd className="mt-1.5 leading-snug">Resume Coach, Hidani Tech</dd>
            </div>
            <div>
              <dt className="label text-muted">Studying</dt>
              <dd className="mt-1.5 leading-snug">Psychology, BML Munjal</dd>
            </div>
            <div>
              <dt className="label text-muted">Based</dt>
              <dd className="mt-1.5 leading-snug">India · remote-ready</dd>
            </div>
          </dl>
          {/* a chai-loving hamster keeps her company */}
          <div className="hero-pop hero-fade absolute -bottom-3 right-[2%] hidden lg:block">
            <div className="hamster-bob" style={{ ['--r' as string]: '6deg' }}>
              <Hamster pose="cup" className="hamster-pop w-[clamp(5.5rem,11vh,7.5rem)]" />
            </div>
            <p className="-mt-1 -rotate-6 text-center font-hand text-lg text-accent">chai break?</p>
          </div>
        </div>

        {/* ------- Photo composition ------- */}
        <div className="hero-visual relative lg:col-span-5">
          <div className="relative mx-auto aspect-[4/5] w-[min(76vw,410px)] lg:w-auto lg:h-[min(60vh,33rem,38vw)]">
            <div data-depth="0.35" aria-hidden="true" className="absolute -inset-16 rounded-full bg-[radial-gradient(closest-side,rgb(255_107_91/0.55),transparent)]" />

            {/* outline that draws itself, slightly offset */}
            <svg data-io data-depth="-0.25" viewBox="0 0 400 500" className="pointer-events-none absolute -inset-3 z-10 h-[calc(100%+24px)] w-[calc(100%+24px)] translate-x-3 translate-y-3 text-cream/70" aria-hidden="true">
              <path
                className="draw"
                pathLength={1}
                style={{ ['--draw-dur' as string]: '2.2s', ['--draw-delay' as string]: '0.3s' }}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.2}
                strokeLinecap="round"
                d="M8 492V200C8 92 94 8 200 8s192 84 192 192v292H12"
              />
            </svg>

            <div data-depth="0.15" className="hero-pop hero-photo relative h-full w-full overflow-hidden rounded-t-[999px] rounded-b-[28px] bg-[#1a2a4c] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)]">
              <picture>
                <source type="image/webp" srcSet={`${person.photo.heroSmall} 480w, ${person.photo.hero} 720w`} sizes="(max-width: 768px) 76vw, 410px" />
                <img
                  src={person.photo.heroFallback}
                  alt={person.photo.heroAlt}
                  width={720}
                  height={896}
                  {...{ fetchpriority: 'high' }}
                  decoding="async"
                  className="h-full w-full object-cover object-[50%_30%]"
                />
              </picture>
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy/35 via-transparent to-transparent" />
            </div>

            {/* spinning badge */}
            <div data-depth="0.8" className="hero-orbit hero-pop absolute -left-10 -top-6 z-20 h-24 w-24 md:-left-16 md:h-28 md:w-28">
              <div className="anim-spin-slow h-full w-full">
                <Badge />
              </div>
            </div>

            {/* thought bubble */}
            <div data-depth="1.1" className="hero-orbit hero-pop absolute -right-8 top-8 z-20 md:-right-16">
              <div className="anim-float relative" style={{ ['--r' as string]: '4deg' }}>
                <ThoughtBubble data-io fillColor="#f4ede0" className="h-[7.5rem] w-36 text-navy" delay={1.2} />
                <span className="absolute inset-x-6 top-[24%] text-center font-hand text-[17px] leading-[1.05] text-navy">how do they see you?</span>
              </div>
            </div>

            {/* notification chip */}
            <div data-depth="0.9" className="hero-orbit hero-pop absolute -left-6 bottom-16 z-20 md:-left-20">
              <div className="glass anim-float flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5" style={{ ['--r' as string]: '-3deg', animationDelay: '-2s' }}>
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#0a66c2] text-sm font-extrabold text-white">in</span>
                <span className="text-xs leading-tight">
                  <strong className="block font-semibold">A recruiter viewed</strong>
                  <span className="text-muted">your profile · just now</span>
                </span>
              </div>
            </div>

            <div data-depth="1.3" className="hero-orbit hero-pop absolute -right-5 bottom-10 z-20">
              <div className="glass anim-float rounded-2xl px-3.5 py-2.5 text-xs leading-tight" style={{ animationDelay: '-4s' }}>
                <span className="label block text-[9px] text-muted">Shortlisted</span>
                <strong className="mt-0.5 block text-lg font-semibold text-accent">+60%</strong>
              </div>
            </div>

            {/* margin note */}
            <div className="hero-orbit hero-pop absolute -bottom-6 -right-44 hidden items-center gap-1 2xl:flex" aria-hidden="true">
              <Arrow data-io className="h-14 w-16 -scale-y-100 rotate-[150deg] text-accent" delay={1.8} />
              <p className="-rotate-6 font-hand text-2xl text-accent">{hero.margins.note}</p>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={() => scrollToId('tldr')}
        className="hero-pop hero-fade absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-muted transition-colors hover:text-fg md:flex"
      >
        <span className="label">Scroll for the story</span>
        <ArrowDown size={14} className="animate-bounce" />
      </button>
    </section>
  )
}
