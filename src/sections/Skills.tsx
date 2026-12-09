import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Languages, Wrench } from 'lucide-react'
import { person, skills } from '../data/content'
import { SectionHeading } from '../components/SectionHeading'
import { isFinePointer, prefersReducedMotion } from '../lib/motion'
import { Arrow } from '../components/Doodles'

// Paper colours stay the same in light and dark mode, like real sticky notes.
const noteColors = ['bg-[#f4ede0]', 'bg-[#ffc3b9]', 'bg-[#ffdcae]', 'bg-[#cfdaf3]', 'bg-[#ffe8e2]', 'bg-[#e6dcc8]']
const darkText = 'text-[#14213d]'

/** Deterministic pseudo-random so notes look hand-placed but stay stable. */
const jitter = (i: number, range: number) => (((i * 9301 + 49297) % 233280) / 233280 - 0.5) * range

export function Skills() {
  const board = useRef<HTMLDivElement>(null)
  const [canDrag] = useState(() => isFinePointer() && !prefersReducedMotion())
  const [top, setTop] = useState<number | null>(null)

  return (
    <section id="skills" aria-labelledby="skills-title" className="zone-a relative bg-bg py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6" id="skills-title">
          <SectionHeading kicker={skills.kicker} title={skills.title} />
          {canDrag && (
            <div data-io className="mb-14 hidden items-end gap-1 text-accent md:flex md:mb-20" aria-hidden="true">
              <span className="-rotate-6 font-hand text-2xl">{skills.hint}</span>
              <Arrow className="h-12 w-16 rotate-[30deg]" />
            </div>
          )}
        </div>

        <div ref={board} className="dot-grid relative -mx-2 rounded-[32px] border border-line bg-card px-3 py-6 md:mx-0 md:p-10">
          <ul className="flex flex-wrap justify-center gap-x-2 gap-y-3 md:gap-4" aria-label="Core skills">
            {skills.core.map((s, i) => {
              const r = jitter(i, 9)
              return (
                <motion.li
                  key={s}
                  drag={canDrag}
                  dragConstraints={board}
                  dragElastic={0.15}
                  dragMomentum={false}
                  onDragStart={() => setTop(i)}
                  whileHover={canDrag ? { scale: 1.06, rotate: 0 } : undefined}
                  whileDrag={{ scale: 1.12, rotate: 0, boxShadow: '0 30px 50px -14px rgba(0,0,0,.7)' }}
                  initial={{ opacity: 0, y: 30, rotate: r * 2 }}
                  whileInView={{ opacity: 1, y: 0, rotate: r }}
                  viewport={{ once: true, margin: '-10% 0px' }}
                  transition={{ type: 'spring', stiffness: 160, damping: 14, delay: prefersReducedMotion() ? 0 : (i % 7) * 0.05 }}
                  style={{ zIndex: top === i ? 5 : 1 }}
                  className={`note-shadow relative select-none rounded-[3px] px-3 pb-2.5 pt-3.5 font-hand text-[18px] leading-5 md:px-4 md:pb-3 md:pt-4 md:text-[23px] md:leading-6 ${darkText} ${noteColors[i % noteColors.length]} ${canDrag ? 'cursor-grab active:cursor-grabbing' : ''}`}
                  data-cursor={canDrag ? 'drag' : undefined}
                >
                  <span aria-hidden="true" className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-accent shadow-[0_2px_2px_rgba(0,0,0,.3)]" />
                  {s}
                </motion.li>
              )
            })}
          </ul>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-[1.6fr_1fr]">
          <div data-reveal className="glass rounded-[28px] p-7">
            <h3 className="flex items-center gap-2 text-2xl tracking-[-0.03em]">
              <Wrench size={20} className="text-accent" /> Toolbox
            </h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {skills.tools.map((t) => (
                <li key={t} className="rounded-full border border-line px-4 py-2 text-sm font-medium transition-colors hover:border-accent hover:text-accent">
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal style={{ ['--d' as string]: '0.1s' }} className="glass rounded-[28px] p-7">
            <h3 className="flex items-center gap-2 text-2xl tracking-[-0.03em]">
              <Languages size={20} className="text-accent" /> Languages
            </h3>
            <p className="t-serif mt-4 text-4xl">
              {person.languages.join(' & ')}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
