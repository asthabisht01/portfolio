import { ArrowUp } from 'lucide-react'
import { nav, person, orchids } from '../data/content'
import { scrollToId } from '../lib/smooth'
import { Orchid } from '../components/Orchid'
import { useInView } from '../hooks/useInView'

/** A little hand that waves when you hover it. */
function WavingHand() {
  return (
    <span className="group inline-block" data-cursor="hi!">
      <svg viewBox="0 0 64 64" className="h-14 w-14 origin-[70%_90%] text-orchid transition-transform group-hover:[animation:wave_1.6s_ease-in-out_infinite]" aria-hidden="true">
        <path
          d="M22 34V14a4 4 0 018 0v16-20a4 4 0 018 0v20-16a4 4 0 018 0v20-12a4 4 0 018 0v18c0 14-9 22-21 22-9 0-14-5-19-12l-8-11a4 4 0 016-5l6 6z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

const letters = 'Astha Bisht'.split('')

export function Footer() {
  const [word] = useInView<HTMLParagraphElement>()
  return (
    <footer className="zone-ink relative overflow-hidden bg-bg pb-8 pt-24">
      <div aria-hidden="true" className="pointer-events-none absolute bottom-[-30%] left-1/2 h-[46rem] w-[80rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(230_91_196/0.28),transparent)]" />
      <Orchid src={orchids.bloom} blur={orchids.bloomBlur} width={720} height={660} speed={0.2} className="-right-[14%] -top-[1%] w-[min(38vw,380px)] md:left-[34%] md:right-auto md:-top-[9%] md:w-[300px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="flex items-end gap-4">
            <WavingHand />
            <p className="max-w-[11rem] text-lg leading-snug text-muted sm:max-w-[16rem]">Thanks for scrolling all the way down.</p>
          </div>
          <nav aria-label="Footer" className="relative flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted">
            {nav.map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={(e) => (e.preventDefault(), scrollToId(n.id))} className="squiggle hover:text-fg">
                {n.label}
              </a>
            ))}
            <a href={person.linkedin} target="_blank" rel="noreferrer" className="squiggle hover:text-fg">
              LinkedIn
            </a>
          </nav>
        </div>

        <p ref={word} aria-hidden="true" className="t-heavy relative mt-16 select-none whitespace-nowrap text-[clamp(2.5rem,16.2vw,16rem)] !leading-[0.8]">
          {letters.map((c, i) => (
            <span key={i} className="inline-block overflow-hidden pb-[0.06em] align-bottom">
              <span
                className="inline-block translate-y-full transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] [.is-in_&]:translate-y-0"
                style={{ transitionDelay: `${i * 0.045}s` }}
              >
                {c === ' ' ? ' ' : c}
              </span>
            </span>
          ))}
          <span className="inline-block overflow-hidden pb-[0.06em] align-bottom">
            <span className="inline-block translate-y-full text-orchid transition-transform delay-500 duration-[1.2s] ease-[var(--ease-out-expo)] [.is-in_&]:translate-y-0">.</span>
          </span>
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-xs text-muted">
          <p>© {new Date().getFullYear()} {person.fullName} · Made with curiosity, care & a lot of chai.</p>
          <p className="font-hand text-base" title="an easter egg is hiding somewhere…">psst… try typing “ping”</p>
          <button onClick={() => scrollToId(null)} className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 font-semibold text-fg transition-colors hover:bg-fg hover:text-bg">
            <ArrowUp size={14} /> Back to top
          </button>
        </div>
      </div>
    </footer>
  )
}
