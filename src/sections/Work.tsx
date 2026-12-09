import { useEffect, useRef, useState } from 'react'
import { FileDown } from 'lucide-react'
import { person, work, type Job } from '../data/content'
import { SectionHeading } from '../components/SectionHeading'
import { Hamster, Hearts } from '../components/Hamster'
import { prefersReducedMotion } from '../lib/motion'

const DWELL = 7000 // ms each role stays up while it auto-plays

/* ---------- numbers that count up when a role comes in ---------- */
function CountUp({ text }: { text: string }) {
  const [out, setOut] = useState(() => (prefersReducedMotion() ? text : text.replace(/\d+/g, '0')))
  const el = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (prefersReducedMotion()) return setOut(text)
    const parts = text.split(/(\d+)/)
    let raf = 0
    const run = () => {
      const t0 = performance.now()
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / 1100)
        const e = 1 - Math.pow(2, -10 * p)
        setOut(parts.map((s, i) => (i % 2 ? String(Math.round(Number(s) * e)) : s)).join(''))
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    // only count once it can actually be seen
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      run()
    })
    io.observe(el.current!)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [text])
  return (
    <>
      <span ref={el} aria-hidden="true">{out}</span>
      <span className="sr-only">{text}</span>
    </>
  )
}

/* ---------- timeline maths ---------- */
const now = new Date()
const mi = (y: number, m: number) => y * 12 + (m - 1)
const first = Math.min(...work.jobs.map((j) => mi(...j.start)))
const last = mi(now.getFullYear(), now.getMonth() + 1) + 1
const span = last - first
const pos = (j: Job) => {
  const s = mi(...j.start)
  const e = j.end ? mi(...j.end) + 1 : last
  return { left: ((s - first) / span) * 100, width: ((e - s) / span) * 100 }
}
const years = Array.from({ length: now.getFullYear() - Math.floor(first / 12) }, (_, k) => Math.floor(first / 12) + k + 1).map((y) => ({ y, left: ((mi(y, 1) - first) / span) * 100 }))

function Stage({ job }: { job: Job }) {
  const st = (i: number) => ({ style: { ['--i' as string]: i } })
  return (
    <div>
      <div {...st(0)} className="st-in flex flex-wrap items-center gap-x-4 gap-y-3">
        <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-xl font-semibold text-on-accent">
          {job.company[0]}
        </span>
        <div className="min-w-0">
          <h3 className="text-xl font-semibold leading-tight tracking-[-0.02em] md:text-2xl">{job.company}</h3>
          <p className="text-sm text-muted">
            {job.role} · {job.place}
          </p>
        </div>
        <span className="ml-auto flex items-center gap-3 text-sm text-muted">
          {job.period}
          {!job.end && (
            <span className="inline-flex items-center gap-2 rounded-full border border-[#6fdc8c]/40 px-3 py-1 text-xs font-semibold text-[#8fe6a6]">
              <span className="relative grid h-2 w-2 place-items-center">
                <span className="anim-pulse-ring absolute inset-0 rounded-full bg-[#6fdc8c]" />
                <span className="relative h-2 w-2 rounded-full bg-[#6fdc8c]" />
              </span>
              Current
            </span>
          )}
        </span>
      </div>

      <p {...st(1)} className="st-in t-light relative mt-8 max-w-4xl pl-6 text-[clamp(1.5rem,2.6vw,2.45rem)] !leading-[1.12] md:mt-10 md:pl-0">
        <span aria-hidden="true" className="t-serif absolute -top-2 left-0 text-5xl leading-none text-accent/60 md:-left-8 md:text-6xl">
          “
        </span>
        {job.oneLiner}
      </p>

      <dl className="mt-8 grid gap-6 border-y border-line py-6 sm:grid-cols-3 sm:gap-0 md:mt-10 md:py-8">
        {job.stats.map((s, i) => (
          <div key={s.what} {...st(i + 2)} className="st-in sm:border-l sm:border-line sm:px-6 sm:first:border-l-0 sm:first:pl-0 md:px-8">
            <dt className="t-light whitespace-nowrap text-[clamp(2.75rem,5vw,4.75rem)] !leading-[0.9] text-accent tabular-nums">
              <CountUp text={s.n} />
            </dt>
            <dd className="mt-3 max-w-[15rem] text-[15px] leading-snug">{s.what}</dd>
          </div>
        ))}
      </dl>

      <div {...st(5)} className="st-in mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <ul className="flex flex-wrap gap-2" aria-label="What the job involved">
          {job.did.map((d) => (
            <li key={d} className="rounded-full border border-line px-3 py-1 text-xs font-medium">
              {d}
            </li>
          ))}
        </ul>
        <p className="text-sm leading-relaxed text-muted lg:max-w-[46%] lg:text-right">
          <span className="t-serif mr-1 text-base text-accent">Also:</span>
          {job.also}
        </p>
      </div>
    </div>
  )
}

/** Experience + résumé, merged: a clickable timeline and one role at a time. */
export function Work() {
  const order = work.playOrder.map((id) => work.jobs.findIndex((j) => j.id === id))
  const [active, setActive] = useState(order[0])
  const [auto, setAuto] = useState(true)
  const [seen, setSeen] = useState(false)
  const root = useRef<HTMLElement>(null)

  // auto-play while it's on screen and nobody has touched it
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 })
    io.observe(root.current!)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!auto || !seen || prefersReducedMotion()) return
    const t = window.setTimeout(() => setActive((a) => order[(order.indexOf(a) + 1) % order.length]), DWELL)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, auto, seen])

  const pick = (i: number) => {
    setAuto(false)
    setActive(i)
  }
  const onKey = (e: React.KeyboardEvent) => {
    const k = order.indexOf(active)
    const n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!n) return
    e.preventDefault()
    const next = order[(k + n + order.length) % order.length]
    pick(next)
    document.getElementById(`job-tab-${work.jobs[next].id}`)?.focus()
  }
  const job = work.jobs[active]
  const playing = auto && seen

  return (
    <section ref={root} id="experience" aria-labelledby="work-title" className="zone-a relative overflow-hidden bg-bg py-24 md:py-32">
      <Hearts seed={3} />
      <div aria-hidden="true" className="pointer-events-none absolute -right-48 top-24 h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(closest-side,rgb(255_107_91/0.14),transparent)]" />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <div className="mb-10 grid gap-6 md:mb-14 lg:grid-cols-12 lg:items-end">
          <SectionHeading className="!mb-0 lg:col-span-8" kicker={work.kicker} title={work.title} id="work-title" />
          <div data-reveal className="lg:col-span-4 lg:pb-3">
            <p className="text-lg leading-snug text-muted">{work.intro}</p>
            <a href={person.resume} download className="squiggle mt-4 inline-flex items-center gap-2 text-sm font-semibold">
              <FileDown size={15} /> The full résumé (PDF)
            </a>
          </div>
        </div>

        {/* ---- the timeline is the tab bar ---- */}
        <div data-reveal className="relative">
          <div role="tablist" aria-label="Jobs" onKeyDown={onKey} onPointerEnter={() => setAuto(false)} className="tl relative flex gap-2 overflow-x-auto pb-2 md:block md:h-[9.25rem] md:overflow-visible md:pb-0">
            {/* rails + year marks */}
            <div aria-hidden="true" className="absolute inset-0 hidden md:block">
              {[4.35, 5.55].map((t) => (
                <span key={t} className="absolute inset-x-0 border-t border-dashed border-cream/10" style={{ top: `calc(${t}rem + 4px)` }} />
              ))}
              {[{ y: Math.floor(first / 12), left: 0 }, ...years].map((y) => (
                <span key={y.y} className="absolute bottom-[3.4rem] top-[2.95rem] border-l border-dashed border-cream/15" style={{ left: `${y.left}%` }}>
                  <span className="label absolute left-1.5 top-0 text-[10px] text-muted">{y.y}</span>
                </span>
              ))}
              <span className="label absolute -right-1 top-[5.35rem] text-[10px] text-accent">Now</span>
            </div>

            {work.jobs.map((j, i) => {
              const p = pos(j)
              const on = i === active
              const alignRight = p.left > 60
              const chipPos = alignRight ? { right: `${100 - p.left - p.width}%` } : { left: `${p.left}%` }
              const barTop = j.lane === 0 ? '4.35rem' : '5.55rem'
              return (
                <div key={j.id} className="contents">
                  {/* the bar */}
                  <div
                    aria-hidden="true"
                    onClick={() => pick(i)}
                    className={`tl-bar absolute hidden h-2.5 cursor-pointer rounded-full transition-[background,box-shadow,transform] duration-500 hover:scale-y-125 md:block ${
                      on ? 'bg-[linear-gradient(90deg,#ff6b5b,#ffb199)] shadow-[0_0_22px_rgb(255_107_91/0.75)]' : 'bg-cream/20 hover:bg-cream/35'
                    }`}
                    style={{ left: `${p.left}%`, width: `calc(${p.width}% - 4px)`, top: barTop }}
                  >
                    <span className={`absolute -left-1 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 ${on ? 'border-cream bg-coral' : 'border-cream/40 bg-bg'}`} />
                    {j.end ? (
                      <span className={`absolute -right-1 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 ${on ? 'border-cream bg-coral' : 'border-cream/40 bg-bg'}`} />
                    ) : (
                      <span className="absolute -right-1.5 top-1/2 grid h-4 w-4 -translate-y-1/2 place-items-center">
                        <span className="anim-pulse-ring absolute inset-0 rounded-full bg-coral" />
                        <span className="relative h-3 w-3 rounded-full bg-coral ring-2 ring-cream" />
                      </span>
                    )}
                    {on && playing && <span key={active} className="tl-fill absolute inset-0 origin-left rounded-full bg-white/45" style={{ animationDuration: `${DWELL}ms` }} />}
                  </div>
                  {/* the label is the button */}
                  <button
                    id={`job-tab-${j.id}`}
                    role="tab"
                    aria-selected={on}
                    aria-controls="job-panel"
                    tabIndex={on ? 0 : -1}
                    onClick={() => pick(i)}
                    style={chipPos}
                    className={`group relative flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full border py-1.5 pl-1.5 pr-4 text-left transition-[background-color,border-color,color,box-shadow,transform] duration-500 hover:-translate-y-0.5 md:absolute ${
                      j.lane === 0 ? 'md:top-0' : 'md:top-[6.75rem]'
                    } ${on ? 'border-accent bg-accent text-on-accent shadow-[0_14px_30px_-12px_rgb(255_107_91/0.95)]' : 'border-line bg-card hover:border-accent/60'}`}
                  >
                    <span className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${on ? 'bg-navy text-coral' : 'bg-accent/15 text-accent'}`}>{j.company[0]}</span>
                    <span className="leading-tight">
                      <strong className="block text-[13px] font-semibold">{j.company}</strong>
                      <span className={`block text-[11px] ${on ? 'text-on-accent/75' : 'text-muted'}`}>{j.end ? j.period : 'Aug 2026 – now'}</span>
                    </span>
                    {/* the little stem down (or up) to its bar */}
                    <span
                      aria-hidden="true"
                      className={`absolute hidden w-px md:block ${alignRight ? 'right-6' : 'left-[1.15rem]'} ${j.lane === 0 ? 'top-full h-[1.05rem]' : 'bottom-full h-[0.75rem]'} ${on ? 'bg-accent' : 'bg-cream/25'}`}
                    />
                  </button>
                </div>
              )
            })}
          </div>
          <p aria-hidden="true" className="mt-2 hidden font-hand text-lg text-muted md:block">♡ {work.timelineNote}</p>
        </div>

        {/* ---- the role ---- */}
        <div className="relative mt-8 md:mt-0">
        <div aria-hidden="true" className="absolute -top-[1.8rem] right-6 z-10 w-[4.25rem] md:-top-[4.1rem] md:right-12 md:w-24">
          <Hamster pose="box" className="hamster-pop" />
        </div>
        <div
          id="job-panel"
          role="tabpanel"
          aria-labelledby={`job-tab-${job.id}`}
          data-reveal
          onPointerEnter={() => setAuto(false)}
          className="glass relative mt-6 overflow-hidden rounded-[32px] p-6 md:mt-8 md:p-10"
        >
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgb(255_107_91/0.22),transparent)]" />
          <div key={job.id} className="relative">
            <Stage job={job} />
          </div>
        </div>
        </div>
        <p className="mt-4 text-xs text-muted">{work.source}</p>
      </div>
    </section>
  )
}
