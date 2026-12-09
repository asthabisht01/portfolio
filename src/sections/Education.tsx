import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowRight, GraduationCap } from 'lucide-react'
import { education, orchids, type Lesson } from '../data/content'
import { SectionHeading } from '../components/SectionHeading'
import { Orchid } from '../components/Orchid'
import { Mountains } from '../components/Doodles'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/motion'

/** Soft orchid spotlight that follows the pointer inside a card. */
const spotlight = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

function LessonCard({ l, horiz }: { l: Lesson; horiz: boolean }) {
  return (
    <article
      onPointerMove={spotlight}
      data-reveal={horiz ? undefined : ''}
      className={`lesson group relative flex shrink-0 flex-col overflow-hidden rounded-[28px] border p-7 transition-[transform,box-shadow] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-2 hover:shadow-[var(--shadow)] md:p-9 ${
        horiz ? 'h-[min(74vh,36rem)] w-[27rem]' : 'w-full'
      } ${l.feature ? 'zone-ink border-transparent bg-bg' : 'border-line bg-card'}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: 'radial-gradient(320px circle at var(--mx,50%) var(--my,50%), rgb(230 91 196 / 0.18), transparent 65%)' }}
      />
      {l.feature && (
        <>
          <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgb(230_91_196/0.45),transparent)]" />
          <div data-io aria-hidden="true" className="absolute right-6 top-8 h-16 text-orchid/80">
            <Mountains className="h-full w-36" />
          </div>
        </>
      )}
      <div className="relative flex items-start justify-between gap-4">
        <span className="t-heavy text-6xl text-accent md:text-7xl">{l.n}</span>
        {l.feature && <span className="label mt-2 rounded-full border border-current px-2.5 py-1 text-[10px] text-accent">Field work</span>}
      </div>
      <h3 className="t-heavy relative mt-6 text-[2.1rem] !leading-[0.95] md:text-[2.5rem]">{l.title}</h3>

      <p className="label relative mt-7 text-muted">What I learned</p>
      <p className="relative mt-2 leading-relaxed">{l.learned}</p>
      <p className="label relative mt-5 text-muted">How it shows up at work</p>
      <p className="relative mt-2 font-semibold leading-snug">{l.atWork}</p>

      <ul className="relative mt-auto flex flex-wrap gap-1.5 pt-7" aria-label="Courses and projects behind this">
        {l.from.map((f) => (
          <li key={f} className="rounded-full border border-line px-2.5 py-1 text-xs text-muted">
            {f}
          </li>
        ))}
      </ul>
    </article>
  )
}

export function Education() {
  const wrap = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const [horiz, setHoriz] = useState(false)

  // Desktop: the lessons scroll sideways while the page scrolls down.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const update = () => setHoriz(mq.matches && !prefersReducedMotion())
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!horiz || !wrap.current || !track.current) return
    const w = wrap.current
    const t = track.current
    const distance = () => Math.max(0, t.scrollWidth - window.innerWidth)
    const size = () => {
      w.style.height = `${window.innerHeight + distance()}px`
    }
    size()
    const st = ScrollTrigger.create({
      trigger: w,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.8,
      invalidateOnRefresh: true,
      onRefreshInit: size,
      onUpdate: (self) => {
        gsap.set(t, { x: -self.progress * distance() })
        gsap.set(bar.current, { scaleX: self.progress })
      },
    })
    // cards rise in as the track enters
    const cards = t.querySelectorAll('.lesson')
    const intro = gsap.fromTo(cards, { y: 80, opacity: 0, rotate: 2 }, { y: 0, opacity: 1, rotate: 0, stagger: 0.08, duration: 1.2, ease: 'expo.out', paused: true })
    const st2 = ScrollTrigger.create({ trigger: w, start: 'top 75%', once: true, onEnter: () => intro.play() })
    ScrollTrigger.refresh()
    return () => {
      st.kill()
      st2.kill()
      intro.kill()
      w.style.height = ''
      gsap.set(t, { clearProps: 'x' })
    }
  }, [horiz])

  // Stacked layout (phones, or after a resize): reveal cards as they arrive.
  useEffect(() => {
    if (horiz) return
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('is-in'), io.unobserve(e.target))),
      { rootMargin: '0px 0px -10% 0px' },
    )
    document.querySelectorAll('#education .lesson[data-reveal]:not(.is-in)').forEach((c) => io.observe(c))
    return () => io.disconnect()
  }, [horiz])

  const done = education.semester - 1

  return (
    <section id="education" aria-labelledby="edu-title" className="zone-b relative bg-bg">
      <div aria-hidden="true" className="col-rules pointer-events-none absolute inset-0 mx-auto max-w-7xl opacity-60" />

      <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-24 md:px-8 md:pt-32">
        {/* masthead, like a programme cover */}
        <div className="mb-16 flex flex-wrap items-start justify-between gap-6 border-b border-line pb-5 md:mb-24">
          <p className="label flex items-center gap-2 leading-relaxed">
            <GraduationCap size={16} aria-hidden="true" />
            <span>
              {education.school}
              <span className="block text-muted">{education.degree}</span>
            </span>
          </p>
          <div className="text-right">
            <p className="label">{education.status}</p>
            <div className="mt-3 flex justify-end gap-1" aria-hidden="true">
              {Array.from({ length: education.totalSemesters }).map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 w-7 rounded-full ${i < done ? 'bg-fg' : i === done ? 'animate-pulse bg-orchid' : 'bg-line'}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="relative">
          <Orchid
            src={orchids.bloom}
            blur={orchids.bloomBlur}
            width={720}
            height={660}
            className="z-0 hidden w-[min(80vw,620px)] md:-right-[6%] md:-top-[45%] md:block"
          />
          <SectionHeading id="edu-title" tone="b" kicker={education.kicker} title="What BML *taught* me." className="relative z-10 !mb-8" />
          <p data-reveal className="relative z-10 max-w-md text-lg leading-relaxed text-muted md:text-xl">
            {education.intro}
          </p>
        </div>
      </div>

      {horiz ? (
        <div ref={wrap} className="relative">
          <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
            <div ref={track} className="flex w-max items-stretch gap-6 pl-[max(2rem,calc((100vw-80rem)/2+2rem))] pr-[10vw]">
              <div className="flex w-[22rem] shrink-0 flex-col justify-end pb-4">
                <p className="t-heavy text-5xl !leading-[0.95]">
                  Six things
                  <br />
                  <span className="text-accent">I can do</span>
                  <br />
                  because of it.
                </p>
                <p className="label mt-8 flex items-center gap-2 text-muted">
                  Keep scrolling <ArrowRight size={14} className="animate-pulse" aria-hidden="true" />
                </p>
              </div>
              {education.lessons.map((l) => (
                <LessonCard key={l.n} l={l} horiz />
              ))}
            </div>
            <div className="mx-auto mt-10 flex w-full max-w-7xl items-center gap-4 px-8" aria-hidden="true">
              <span className="label text-muted">01</span>
              <div className="h-px flex-1 bg-line">
                <div ref={bar} className="h-full origin-left scale-x-0 bg-fg" />
              </div>
              <span className="label text-muted">06</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative mx-auto grid max-w-7xl gap-4 px-5 pb-24 md:grid-cols-2 md:px-8 lg:grid-cols-3">
          {education.lessons.map((l) => (
            <LessonCard key={l.n} l={l} horiz={false} />
          ))}
        </div>
      )}
    </section>
  )
}
