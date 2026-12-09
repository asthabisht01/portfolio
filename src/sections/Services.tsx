import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, FileDown, Sparkles } from 'lucide-react'
import { person, services, type Service } from '../data/content'
import { SectionHeading } from '../components/SectionHeading'
import { Hamster, Hearts } from '../components/Hamster'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/motion'
import { scrollToId } from '../lib/smooth'
import { highlightNumbers } from '../lib/text'

/* ---------- tiny looping 2D animations (transform/opacity only) ---------- */
const st = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

function Mini({ id }: { id: Service['id'] }) {
  switch (id) {
    case 'linkedin':
      return (
        <svg viewBox="0 0 160 110" className="svc-anim h-full w-full" aria-hidden="true">
          <rect {...st} x="22" y="14" width="116" height="82" rx="10" />
          <rect x="22" y="14" width="116" height="22" rx="10" fill="rgb(255 107 91 / .45)" />
          <circle {...st} cx="48" cy="38" r="12" fill="#1a2a4c" />
          <path {...st} d="M38 62h70M38 74h52M38 86h30" />
          <g style={{ animation: 'sweep 4.5s ease-in-out infinite' }}>
            <circle {...st} cx="96" cy="56" r="13" fill="rgb(26 42 76 / .7)" />
            <path {...st} d="M105 65l12 12" strokeWidth={4} />
          </g>
        </svg>
      )
    case 'brand':
      return (
        <svg viewBox="0 0 160 110" className="svc-anim h-full w-full" aria-hidden="true">
          <g style={{ animation: 'spin 12s linear infinite', transformBox: 'view-box', transformOrigin: '80px 57px' }}>
            <path {...st} d="M80 14l9 22 23-6-12 20 18 14-23 4 2 24-17-16-17 16 2-24-23-4 18-14-12-20 23 6z" fill="rgb(255 107 91 / .45)" />
          </g>
          <text x="80" y="61" textAnchor="middle" fontFamily="var(--font-serif)" fontStyle="italic" fontSize="18" fill="currentColor">
            you
          </text>
          <g style={{ animation: 'pop 2s ease-in-out infinite' }}>
            <path {...st} d="M22 26l6 2M26 18l3 5M136 84l-6-2M134 92l-3-5" />
          </g>
        </svg>
      )
    case 'ats':
      return (
        <svg viewBox="0 0 160 110" className="svc-anim h-full w-full" aria-hidden="true">
          <rect {...st} x="44" y="8" width="72" height="94" rx="6" fill="#1a2a4c" />
          {[30, 52, 74].map((y, i) => (
            <g key={y}>
              <path {...st} d={`M74 ${y}h30`} />
              <path {...st} d={`M74 ${y + 8}h20`} strokeWidth={1.6} opacity={0.5} />
              <g style={{ animation: `tick 3s ${i * 0.5}s ease-out infinite`, opacity: 0 }}>
                <circle cx="62" cy={y + 3} r="7" fill="#6fdc8c" />
                <path d={`M58.5 ${y + 3}l2.5 2.5 4.5-5`} stroke="#1a2a4c" strokeWidth={2} fill="none" strokeLinecap="round" />
              </g>
            </g>
          ))}
          <text x="128" y="26" fontFamily="var(--font-hand)" fontSize="15" fill="var(--accent)">ATS ✓</text>
        </svg>
      )
    case 'letter':
      return (
        <svg viewBox="0 0 160 110" className="svc-anim h-full w-full" aria-hidden="true">
          <g style={{ animation: 'slide-letter 3.2s ease-in-out infinite' }}>
            <rect {...st} x="52" y="30" width="56" height="50" rx="3" fill="#1a2a4c" />
            <path {...st} d="M60 42h30M60 52h40M60 62h24" strokeWidth={1.6} />
          </g>
          <path d="M40 50h80v46H40z" fill="rgb(255 107 91 / .45)" />
          <path {...st} d="M40 50h80v46H40zM40 50l40 28 40-28" />
          <path d="M120 30c3-8 12-8 12 0 0 6-12 12-12 12s-12-6-12-12c0-8 9-8 12 0z" fill="var(--accent)" style={{ animation: 'pop 1.6s ease-in-out infinite' }} transform="translate(0 -14) scale(.6) translate(70 22)" />
        </svg>
      )
    case 'coach':
      return (
        <svg viewBox="0 0 160 110" className="svc-anim h-full w-full" aria-hidden="true">
          <g style={{ animation: 'bubble-a 4s ease-in-out infinite' }}>
            <path {...st} d="M18 20h64a8 8 0 018 8v26a8 8 0 01-8 8H44l-14 12 2-12H18a8 8 0 01-8-8V28a8 8 0 018-8z" fill="rgb(255 107 91 / .45)" />
            <path {...st} d="M24 36h48M24 46h32" strokeWidth={1.8} />
          </g>
          <g style={{ animation: 'bubble-b 4s ease-in-out infinite' }}>
            <path {...st} d="M142 46H82a8 8 0 00-8 8v24a8 8 0 008 8h34l14 12-2-12h14a8 8 0 008-8V54a8 8 0 00-8-8z" fill="rgb(244 237 224 / .14)" />
            <path {...st} d="M86 62h44M86 72h26" strokeWidth={1.8} />
          </g>
        </svg>
      )
  }
}

/* ============================================================================
   The book. Pages are 3D leaves hinged on the spine; scrolling turns them.
   Desktop: two-page spreads (illustration left, words right).
   Phones: one page at a time.
   ========================================================================== */
const N_LEAVES = 6
const FLIP = 1 // scroll units per page turn
const GAP = 0.4 // resting time between turns
const ease = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2
const ord = ['one', 'two', 'three', 'four', 'five']

function Paper({ side, children, className = '' }: { side: 'l' | 'r' | 's'; children?: React.ReactNode; className?: string }) {
  return (
    <div className={`book-paper absolute inset-0 bg-[#f6efe2] text-fg ${className}`}>
      {/* the curve into the spine */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 w-[14%] ${side === 'r' || side === 's' ? 'left-0 bg-[linear-gradient(90deg,rgb(20_33_61/0.16),transparent)]' : 'right-0 bg-[linear-gradient(270deg,rgb(20_33_61/0.16),transparent)]'}`}
      />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,rgb(255_255_255/0.5),transparent_60%)]" />
      <div className="relative h-full p-[8cqw]">{children}</div>
    </div>
  )
}

function Folio({ left, right }: { left: string; right: string }) {
  return (
    <div className="label flex justify-between text-[max(9px,2.2cqw)] text-muted">
      <span>{left}</span>
      <span>{right}</span>
    </div>
  )
}

function Cover() {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-r-[6px] bg-[linear-gradient(160deg,#22355f,#14213d_55%,#0f1a31)] text-cream">
      <div className="fluted absolute inset-0 opacity-60" />
      <div className="absolute inset-0 bg-[radial-gradient(70%_50%_at_80%_10%,rgb(255_107_91/0.45),transparent)]" />
      <div className="absolute inset-[6%] rounded-[3px] border border-coral/45" />
      <div className="absolute inset-[7.4%] rounded-[2px] border border-coral/20" />
      <div className="relative flex h-full flex-col p-[13cqw]">
        <p className="label text-[max(9px,2.4cqw)] text-coral">Astha Bisht · Vol. 1</p>
        <p className="t-light mt-auto text-[10.5cqw] !leading-[1]">
          Five ways I help people get <span className="t-serif text-coral">noticed.</span>
        </p>
        <p className="label mt-[5cqw] text-[max(9px,2.3cqw)] text-cream/70">{services.bookSub}</p>
        <span className="mt-[9cqw] grid h-[13cqw] w-[13cqw] place-items-center rounded-full border border-coral/60 font-serif text-[5cqw] italic text-coral">AB</span>
      </div>
      <Hamster pose="seed" className="absolute right-[9%] top-[13%] w-[24cqw] rotate-[8deg]" />
      {/* a soft sheen across the cloth */}
      <div className="absolute inset-0 bg-[linear-gradient(115deg,transparent_35%,rgb(255_255_255/0.08)_45%,transparent_55%)]" />
    </div>
  )
}

function Visual({ s, i }: { s: Service; i: number }) {
  return (
    <Paper side="l">
      <div className="flex h-full flex-col">
        <Folio left={`Chapter ${ord[i]}`} right="" />
        <p className="t-light mt-[5cqw] text-[30cqw] !leading-[0.8] text-accent">0{i + 1}</p>
        <div className="mt-auto rounded-[4cqw] border border-line bg-[#efe6d6] p-[4cqw] text-navy">
          <div className="aspect-[16/11]">
            <Mini id={s.id} />
          </div>
        </div>
        <div className="mt-[5cqw] flex items-end justify-between">
          <span className="label text-[max(9px,2.2cqw)] text-muted">{(i + 1) * 2}</span>
          <div className="flex flex-wrap justify-end gap-[1.6cqw]">
            {s.tags.map((t) => (
              <span key={t} className="rounded-full border border-fg/25 px-[2.4cqw] py-[0.8cqw] text-[max(10px,2.6cqw)] font-semibold">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Paper>
  )
}

function Words({ s, i }: { s: Service; i: number }) {
  return (
    <Paper side="r">
      <div className="flex h-full flex-col">
        <Folio left="" right="Astha Bisht · Services" />
        <p className="label mt-[9cqw] text-[max(9px,2.4cqw)] text-accent">Chapter {ord[i]}</p>
        <h3 className="t-light mt-[2.5cqw] text-[9.4cqw] !leading-[1]">{s.name}</h3>
        <p className="mt-[5cqw] text-[max(13px,4.2cqw)] leading-[1.45] text-fg/85">{s.text}</p>
        <div className="mt-auto border-t border-line pt-[5cqw]">
          <p className="font-hand text-[max(18px,6.4cqw)] leading-none text-accent">Proof:</p>
          <p className="mt-[1.6cqw] text-[max(13px,4cqw)] leading-snug">{highlightNumbers(s.proof)}</p>
        </div>
        <span className="label mt-[5cqw] self-end text-[max(9px,2.2cqw)] text-muted">{(i + 1) * 2 + 1}</span>
      </div>
    </Paper>
  )
}

/** Phones: one page per service. */
function Single({ s, i }: { s: Service; i: number }) {
  return (
    <Paper side="s">
      <div className="flex h-full flex-col">
        <Folio left={`Chapter ${ord[i]}`} right={`${i + 1} / 5`} />
        <div className="mt-[5cqw] flex items-end justify-between gap-[4cqw]">
          <p className="t-light text-[24cqw] !leading-[0.8] text-accent">0{i + 1}</p>
          <div className="w-[46%] rounded-[3cqw] border border-line bg-[#efe6d6] p-[2.4cqw] text-navy">
            <div className="aspect-[16/11]">
              <Mini id={s.id} />
            </div>
          </div>
        </div>
        <h3 className="t-light mt-[7cqw] text-[10cqw] !leading-[1]">{s.name}</h3>
        <p className="mt-[4cqw] text-[4.6cqw] leading-[1.45] text-fg/85">{s.text}</p>
        <div className="mt-auto border-t border-line pt-[4cqw]">
          <p className="font-hand text-[7cqw] leading-none text-accent">Proof:</p>
          <p className="mt-[1.5cqw] text-[4.4cqw] leading-snug">{highlightNumbers(s.proof)}</p>
        </div>
      </div>
    </Paper>
  )
}

function TheEnd({ side, cta = true }: { side: 'l' | 'r' | 's'; cta?: boolean }) {
  return (
    <Paper side={side}>
      <div className="flex h-full flex-col">
        <Folio left={side === 'r' ? '' : 'Epilogue'} right={side === 'r' ? 'Astha Bisht · Services' : ''} />
        {cta ? (
          <>
            <p className="t-light mt-[12cqw] text-[11cqw] !leading-[1]">{services.end.title}</p>
            <p className="mt-[5cqw] text-[max(13px,4.3cqw)] leading-[1.45] text-fg/85">{services.end.text}</p>
            <div className="mt-[8cqw] flex flex-wrap gap-[2.5cqw]">
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault()
                  scrollToId('contact')
                }}
                className="inline-flex items-center gap-2 rounded-full bg-navy px-[5cqw] py-[2.6cqw] text-[max(12px,3.6cqw)] font-semibold text-cream transition-colors hover:bg-coral hover:text-navy"
              >
                Let’s talk <ArrowUpRight size={15} />
              </a>
              <a href={person.resume} download className="inline-flex items-center gap-2 rounded-full border border-fg/25 px-[5cqw] py-[2.6cqw] text-[max(12px,3.6cqw)] font-semibold">
                Résumé <FileDown size={15} />
              </a>
            </div>
          </>
        ) : null}
        {side !== 'l' && (
          <div className={`${cta ? 'mt-auto' : 'my-auto text-center'}`}>
            <Hamster pose="strawberry" className={`mb-[2cqw] w-[24cqw] -rotate-6 ${cta ? '' : 'mx-auto'}`} />
            <p className="t-serif text-[16cqw] leading-none text-accent">The end.</p>
            <p className="mt-[3cqw] font-hand text-[max(18px,6.5cqw)] text-fg/80">— Astha</p>
            <p className="mt-[6cqw] text-[max(11px,3.2cqw)] text-muted">PS: a real-looking before → after is just below ↓</p>
          </div>
        )}
      </div>
    </Paper>
  )
}

const Blank = () => <Paper side="l" />

function Book() {
  const root = useRef<HTMLDivElement>(null)
  const book = useRef<HTMLDivElement>(null)
  const shifter = useRef<HTMLDivElement>(null)
  const counter = useRef<HTMLSpanElement>(null)
  const [single, setSingle] = useState(() => window.innerWidth < 768)

  // page size: as big as the screen allows, A5-ish proportions
  useLayoutEffect(() => {
    const size = () => {
      const s = window.innerWidth < 768
      setSingle(s)
      const avail = window.innerHeight - (s ? 190 : 210)
      let ph = Math.min(avail, 660)
      let pw = ph * 0.72
      const maxW = window.innerWidth * (s ? 0.86 : 0.44)
      if (pw > maxW) {
        pw = maxW
        ph = pw / 0.72
      }
      book.current!.style.setProperty('--pw', `${Math.round(pw)}px`)
      book.current!.style.setProperty('--ph', `${Math.round(ph)}px`)
    }
    size()
    window.addEventListener('resize', size)
    return () => window.removeEventListener('resize', size)
  }, [])

  useEffect(() => {
    const el = root.current!
    const bk = book.current!
    const leaves = Array.from(bk.querySelectorAll<HTMLElement>('.leaf'))
    const shades = leaves.map((l) => [l.querySelector<HTMLElement>('.shade-f')!, l.querySelector<HTMLElement>('.shade-b')!])
    const leftBase = bk.querySelector<HTMLElement>('.base-l')
    if (single) shifter.current!.style.transform = ''
    const T = N_LEAVES * (FLIP + GAP) + GAP
    const state = { u: 0 }
    let shown = -1

    const render = () => {
      const pw = parseFloat(getComputedStyle(bk).getPropertyValue('--pw')) || 400
      let turned = 0
      leaves.forEach((leaf, i) => {
        const t = Math.min(1, Math.max(0, (state.u - GAP - i * (FLIP + GAP)) / FLIP))
        const e = ease(t)
        const a = e * 180
        if (a > 90) turned++
        const lift = Math.sin(Math.PI * e) * 40
        leaf.style.transform = `rotateY(${-a}deg) translateZ(${(N_LEAVES - i) * 0.8 + lift}px)`
        const [f, b] = shades[i]
        f.style.opacity = String(Math.min(1, a / 90) * 0.5)
        b.style.opacity = String(a > 90 ? (1 - (a - 90) / 90) * 0.5 : 0.5)
        if (single) b.parentElement!.style.opacity = String(a > 100 ? Math.max(0, 1 - (a - 100) / 60) : 1)
        if (i === 0 && !single) {
          shifter.current!.style.transform = `translateX(${(-pw / 2) * (1 - e)}px)`
          if (leftBase) leftBase.style.opacity = a > 90 ? '1' : '0'
        }
      })
      if (turned !== shown && counter.current) {
        shown = turned
        counter.current.textContent = turned === 0 ? 'The cover' : turned > 5 ? 'The end' : `Chapter ${turned} of 5`
      }
    }
    render()

    const tw = gsap.to(state, {
      u: T,
      ease: 'none',
      onUpdate: render,
      scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
    })
    // the card on the table stands up into a book as it arrives
    const intro = gsap.fromTo(
      bk,
      { rotateX: 62, y: 120, scale: 0.82 },
      { rotateX: 0, y: 0, scale: 1, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', end: 'top top', scrub: 0.8 } },
    )
    return () => {
      tw.scrollTrigger?.kill()
      tw.kill()
      intro.scrollTrigger?.kill()
      intro.kill()
    }
  }, [single])

  const leaves: { front: React.ReactNode; back: React.ReactNode }[] = single
    ? [{ front: <Cover />, back: <Blank /> }, ...services.items.map((s, i) => ({ front: <Single s={s} i={i} />, back: <Blank /> }))]
    : [
        { front: <Cover />, back: <Visual s={services.items[0]} i={0} /> },
        ...services.items.map((s, i) => ({ front: <Words s={s} i={i} />, back: i < 4 ? <Visual s={services.items[i + 1]} i={i + 1} /> : <TheEnd side="l" /> })),
      ]

  return (
    <div ref={root} className="relative" style={{ height: `${100 + N_LEAVES * 62}vh` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-[clamp(5.5rem,11vh,7rem)]">
        <Hearts seed={4} />
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[55%] h-[60rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_107_91/0.16),transparent)]" />
        <div className="relative mx-auto flex w-full max-w-7xl items-end justify-between gap-6 px-5 md:px-8">
          <div>
            <div data-io className="mb-3 flex items-center gap-3 text-muted">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent-2" />
              <span className="label">{services.kicker}</span>
            </div>
            <h2 id="svc-title" className="t-light text-[clamp(1.9rem,3.6vw,3.4rem)]">
              Five ways I help people get <span className="t-serif text-accent">noticed.</span>
            </h2>
          </div>
          <div className="hidden shrink-0 text-right md:block">
            <span ref={counter} className="label block text-accent">
              The cover
            </span>
            <span className="mt-2 inline-flex items-center gap-2 font-hand text-lg text-muted">
              scroll to turn the page <span className="anim-nudge inline-block">↓</span>
            </span>
          </div>
        </div>

        <div className="relative grid flex-1 place-items-center [perspective:2400px]">
          <div ref={shifter} className="[transform-style:preserve-3d]">
          <div
            ref={book}
            className="book relative [transform-style:preserve-3d]"
            style={{ width: single ? 'var(--pw)' : 'calc(var(--pw) * 2)', height: 'var(--ph)' }}
          >
            {/* soft shadow on the table */}
            <div aria-hidden="true" className="absolute inset-x-[4%] -bottom-[6%] h-[12%] rounded-[50%] bg-black/40 blur-2xl [transform:translateZ(-40px)]" />
            {/* page edges, then the last page under everything */}
            {!single && (
              <div className="base-l absolute left-0 top-0 h-full w-1/2 opacity-0 [container-type:inline-size] [transform:translateZ(-20px)]" aria-hidden="true">
                <div className="absolute -left-[6px] top-[3px] h-[calc(100%-6px)] w-[6px] rounded-l-sm bg-[repeating-linear-gradient(90deg,#e6dccb_0_1px,#f6efe2_1px_2px)]" />
                <Paper side="l" />
              </div>
            )}
            <div className={`absolute top-0 h-full [container-type:inline-size] ${single ? 'left-0 w-full' : 'left-1/2 w-1/2'}`}>
              <div aria-hidden="true" className="absolute -right-[6px] top-[3px] h-[calc(100%-6px)] w-[6px] rounded-r-sm bg-[repeating-linear-gradient(90deg,#e6dccb_0_1px,#f6efe2_1px_2px)]" />
              <TheEnd side={single ? 's' : 'r'} cta={single} />
              {/* the ribbon bookmark */}
              <span aria-hidden="true" className="absolute -bottom-[9%] right-[16%] h-[14%] w-[5%] bg-coral [clip-path:polygon(0_0,100%_0,100%_100%,50%_82%,0_100%)]" />
            </div>
            {leaves.map((l, i) => (
              <div
                key={i}
                className={`leaf absolute top-0 h-full origin-left [transform-style:preserve-3d] ${single ? 'left-0 w-full' : 'left-1/2 w-1/2'}`}
                style={{ zIndex: N_LEAVES - i }}
              >
                <div className="face absolute inset-0 overflow-hidden rounded-r-[6px] [backface-visibility:hidden] [container-type:inline-size]">
                  {l.front}
                  <span className="shade-f pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(10_18_36/0.9),rgb(10_18_36/0.45))] opacity-0" />
                </div>
                <div className="face absolute inset-0 overflow-hidden rounded-l-[6px] [backface-visibility:hidden] [container-type:inline-size] [transform:rotateY(180deg)]">
                  {l.back}
                  <span className="shade-b pointer-events-none absolute inset-0 bg-[linear-gradient(270deg,rgb(10_18_36/0.9),rgb(10_18_36/0.45))] opacity-50" />
                </div>
              </div>
            ))}
          </div>
          </div>
        </div>
        <p className="pb-5 pt-3 text-center font-hand text-lg text-muted md:hidden">scroll to turn the page ↓</p>
      </div>
    </div>
  )
}

/** Reduced motion: the same pages, laid out flat. */
function FlatBook() {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-24 md:px-8 md:pt-32">
      <SectionHeading kicker={services.kicker} title={services.title} id="svc-title" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.items.map((s, i) => (
          <div key={s.id} className="relative aspect-[0.72] overflow-hidden rounded-[6px] [container-type:inline-size]">
            <Single s={s} i={i} />
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Before → After demo ---------- */
function BeforeAfter() {
  const d = services.demo
  const [after, setAfter] = useState(false)
  const [touched, setTouched] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Auto-play the transformation once when it scrolls into view.
  useEffect(() => {
    if (!ref.current) return
    let t: number
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          t = window.setTimeout(() => !touched && setAfter(true), prefersReducedMotion() ? 0 : 1400)
          io.disconnect()
        }
      },
      { threshold: 0.5 },
    )
    io.observe(ref.current)
    return () => {
      io.disconnect()
      clearTimeout(t)
    }
  }, [touched])

  const v = after ? d.after : d.before
  const fade = { initial: { opacity: 0, y: 10, filter: 'blur(4px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' }, exit: { opacity: 0, y: -10 }, transition: { duration: 0.5 } }

  return (
    <div ref={ref} className="mt-24 grid items-center gap-10 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
      <div>
        <p data-reveal className="label text-accent">
          {d.kicker}
        </p>
        <h3 data-reveal className="t-light mt-3 text-[clamp(2.2rem,4.4vw,4rem)]">
          {d.title}
        </h3>
        <p data-reveal className="mt-4 max-w-md text-muted">
          The same person, positioned with intent. Flip the switch to see what changes.
        </p>

        <div role="radiogroup" aria-label="Profile version" className="glass relative mt-8 inline-flex rounded-full p-1.5 font-semibold">
          {(['Before', 'After'] as const).map((label) => {
            const on = (label === 'After') === after
            return (
              <button
                key={label}
                role="radio"
                aria-checked={on}
                onClick={() => {
                  setTouched(true)
                  setAfter(label === 'After')
                }}
                className={`relative rounded-full px-6 py-2.5 text-sm transition-colors ${on ? 'text-bg' : 'text-fg'}`}
              >
                {on && <motion.span layoutId="ba-pill" className="absolute inset-0 rounded-full bg-fg" transition={{ type: 'spring', stiffness: 300, damping: 26 }} />}
                <span className="relative">{label}</span>
              </button>
            )
          })}
        </div>
        <p className="mt-5 text-xs text-muted">{d.disclaimer}</p>
      </div>

      {/* mock profile */}
      <div className="surface-cream relative" data-reveal>
        <div className="overflow-hidden rounded-[22px] border border-line bg-card shadow-[var(--shadow)]">
          <div className="relative h-24 md:h-28">
            <div className="absolute inset-0 bg-bg-2" />
            <motion.div
              className="absolute inset-0 bg-[linear-gradient(120deg,#14213d,#ff6b5b_72%,#ffb199)]"
              animate={{ opacity: after ? 1 : 0 }}
              transition={{ duration: 0.8 }}
            />
            <AnimatePresence>
              {after && (
                <motion.p {...fade} className="t-serif absolute right-5 top-4 text-xl text-white/90 md:text-2xl">
                  Insight → Impact
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          <div className="px-5 pb-6 md:px-7">
            <div className="relative -mt-11 mb-3 h-[88px] w-[88px]">
              <div className="grid h-full w-full place-items-center rounded-full border-4 border-card bg-bg-2 text-3xl font-light text-muted">YN</div>
              <motion.svg viewBox="0 0 100 100" className="absolute -inset-1 h-[calc(100%+8px)] w-[calc(100%+8px)]" animate={{ opacity: after ? 1 : 0, rotate: after ? 0 : -90 }} transition={{ duration: 0.8 }}>
                <circle cx="50" cy="50" r="47" fill="none" stroke="#4f8a4b" strokeWidth="5" strokeDasharray="190 300" strokeLinecap="round" transform="rotate(130 50 50)" />
              </motion.svg>
            </div>
            <p className="text-lg font-bold">Your Name</p>
            <div className="min-h-[3.25rem]">
              <AnimatePresence mode="wait">
                <motion.p key={v.headline} {...fade} className={`text-[15px] leading-snug ${after ? 'font-semibold' : 'text-muted'}`}>
                  {v.headline}
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="mt-5 rounded-xl border border-line p-4">
              <p className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">About</p>
              <div className="min-h-[4.5rem]">
                <AnimatePresence mode="wait">
                  <motion.p key={v.about} {...fade} className="text-sm leading-relaxed">
                    {v.about}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Skills</p>
              <div className="flex min-h-[2rem] flex-wrap gap-2">
                <AnimatePresence mode="popLayout">
                  {v.skills.map((sk, i) => (
                    <motion.span
                      key={sk}
                      layout
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1, transition: { delay: 0.1 + i * 0.07 } }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${after ? 'bg-accent text-on-accent' : 'bg-bg-2 text-muted'}`}
                    >
                      {sk}
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* handwritten annotations */}
        <AnimatePresence>
          {after &&
            d.after.notes.map((n, i) => (
              <motion.span
                key={n}
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
                animate={{ opacity: 1, scale: 1, rotate: [-4, 3, -2][i], transition: { delay: 0.5 + i * 0.25, type: 'spring' } }}
                exit={{ opacity: 0, scale: 0.6 }}
                className={`absolute hidden items-center gap-1 rounded-full bg-navy px-3 py-1 font-hand text-lg text-cream shadow-lg md:flex ${
                  ['-right-6 top-[38%]', '-left-10 top-[60%]', '-right-4 bottom-6'][i]
                }`}
              >
                <Sparkles size={14} /> {n}
              </motion.span>
            ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

export function Services() {
  const [flat] = useState(() => prefersReducedMotion())
  // The book is heavy (3D leaves, a dozen pages): build it only as you get close.
  const [near, setNear] = useState(false)
  const holder = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (flat) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: '120% 0px' })
    io.observe(holder.current!)
    return () => io.disconnect()
  }, [flat])
  useEffect(() => {
    if (near) ScrollTrigger.refresh()
  }, [near])
  return (
    <section id="services" aria-labelledby="svc-title" className="zone-a relative bg-bg-2 [overflow-x:clip]">
      {flat ? (
        <FlatBook />
      ) : near ? (
        <Book />
      ) : (
        <div ref={holder} style={{ height: `${100 + N_LEAVES * 62}vh` }}>
          <h2 id="svc-title" className="sr-only">
            {services.bookTitle}
          </h2>
        </div>
      )}
      <div className="mx-auto max-w-7xl px-5 pb-24 md:px-8 md:pb-32">
        <BeforeAfter />
      </div>
    </section>
  )
}
