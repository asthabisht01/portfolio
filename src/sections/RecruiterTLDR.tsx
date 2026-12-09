import { FileDown, Mail } from 'lucide-react'
import { LinkedinIcon } from '../components/Icons'
import { openTo, person, tldr } from '../data/content'
import { highlightNumbers } from '../lib/text'
import { SilkSheet } from '../components/SilkSheet'
import { Hamster, Hearts } from '../components/Hamster'

function Check({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 24 24" className="mt-1 h-5 w-5 shrink-0 text-accent" aria-hidden="true">
      <path
        className="draw"
        pathLength={1}
        style={{ ['--draw-delay' as string]: `${0.5 + i * 0.14}s`, ['--draw-dur' as string]: '0.5s' }}
        d="M4 13c2 2 4 4 5 6 3-6 7-11 11-14"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** The 30-second version: a silk sheet hung from a rod on the navy wall. */
export function RecruiterTLDR() {
  return (
    <section id="tldr" aria-labelledby="tldr-title" className="zone-a relative z-[4] bg-bg px-4 pb-24 [overflow-x:clip] pt-20 md:pb-32 md:pt-24">
      <Hearts seed={2} />
      <div className="relative mx-auto max-w-4xl">
        <div aria-hidden="true" className="hamster-swing absolute -right-[4.6rem] -top-[1.15rem] z-30 hidden w-[4.5rem] md:block">
          <Hamster pose="hang" />
        </div>
        {/* the cords, the nail and the rod it hangs from */}
        <svg aria-hidden="true" viewBox="0 0 100 10" preserveAspectRatio="none" className="pointer-events-none absolute -top-14 left-[3%] h-14 w-[94%] text-cream/35 md:-top-16 md:h-16">
          <path d="M0 10L50 0L100 10" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
        <span aria-hidden="true" className="absolute -top-[3.9rem] left-1/2 z-20 h-3 w-3 -translate-x-1/2 rounded-full bg-cream/80 shadow-[0_2px_4px_rgb(0_0_0/0.6)] md:-top-[4.4rem]" />
        <span aria-hidden="true" className="absolute -left-4 -right-4 -top-2.5 z-20 h-3.5 rounded-full bg-[linear-gradient(180deg,#f7e2c8,#c9a77e_55%,#8a6a46)] shadow-[0_6px_12px_-4px_rgb(0_0_0/0.7)]">
          <span className="absolute -left-1.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fff3df,#c9a77e_60%,#7a5b3a)]" />
          <span className="absolute -right-1.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fff3df,#c9a77e_60%,#7a5b3a)]" />
        </span>

        <SilkSheet>
          <article data-io className="surface-cream paper-lines relative overflow-hidden rounded-b-[10px] bg-card py-10 pl-14 pr-6 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)] md:py-12 md:pl-24 md:pr-14">
            <span aria-hidden="true" className="absolute inset-y-0 left-8 w-px bg-coral/60 md:left-16" />
            <span aria-hidden="true" className="absolute inset-y-0 left-9 w-px bg-coral/30 md:left-[4.1rem]" />

            <div
              aria-hidden="true"
              data-rot="14"
              className="stamp absolute right-4 top-5 hidden rotate-[14deg] rounded-full border-[3px] border-double border-accent/80 px-4 py-2 text-center text-sm font-bold uppercase leading-tight tracking-wider text-accent/80 sm:block md:right-10 md:top-8"
            >
              Open to
              <br />
              work
            </div>

            <p className="label text-accent">{tldr.kicker}</p>
            <h2 id="tldr-title" className="t-light mt-2 text-4xl md:text-6xl">
              {tldr.title}
            </h2>

            <dl className="mt-8 space-y-4 md:space-y-3">
              {tldr.rows.map((r, i) => (
                <div key={r.label} className="grid gap-1 md:grid-cols-[8.5rem_1fr] md:gap-4">
                  <dt className="font-hand text-[22px] leading-7 text-muted">{r.label}</dt>
                  <dd className="flex gap-2.5 text-[15px] leading-7 md:text-base">
                    <Check i={i} />
                    <span>{r.label === 'Proof' ? highlightNumbers(r.value) : r.value}</span>
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-9 flex flex-wrap gap-2.5 text-sm font-semibold">
              <a href={person.resume} download className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-3 text-bg transition-colors hover:bg-accent hover:text-on-accent">
                <FileDown size={16} /> Download résumé (PDF)
              </a>
              <a href={`mailto:${person.email}`} className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 transition-colors hover:border-fg">
                <Mail size={16} /> {person.email}
              </a>
              <a href={person.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 transition-colors hover:border-fg">
                <LinkedinIcon size={16} /> LinkedIn
              </a>
            </div>
            <p className="mt-5 text-xs text-muted">{openTo.workMode}</p>
          </article>
        </SilkSheet>

        <p aria-hidden="true" className="pointer-events-none absolute -bottom-12 right-2 hidden -rotate-3 font-hand text-xl text-cream/60 md:block">
          it’s silk · grab a corner and pull ↖
        </p>
      </div>
    </section>
  )
}
