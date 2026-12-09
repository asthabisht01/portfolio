import { person, sport, orchids } from '../data/content'
import { SectionHeading } from '../components/SectionHeading'
import { Orchid } from '../components/Orchid'

/** Side-view table tennis rally, pure CSS transforms. */
function Rally() {
  return (
    <div className="relative mx-auto aspect-[16/10] w-full max-w-lg" aria-hidden="true">
      <style>{`
        @keyframes tt-x { 0% { transform: translateX(0) } 100% { transform: translateX(var(--tt-w)) } }
        @keyframes tt-y {
          0% { transform: translateY(0); animation-timing-function: cubic-bezier(.3,.0,.6,1) }
          55% { transform: translateY(var(--tt-h)); animation-timing-function: cubic-bezier(.3,0,.6,1) }
          100% { transform: translateY(0) }
        }
        @keyframes tt-left { 0%, 80%, 100% { transform: rotate(-18deg) } 92% { transform: rotate(14deg) } }
        @keyframes tt-right { 0%, 30%, 50% { transform: rotate(18deg) } 42% { transform: rotate(-14deg) } }
      `}</style>
      <svg viewBox="0 0 400 250" className="absolute inset-0 h-full w-full">
        <ellipse cx="200" cy="232" rx="170" ry="10" fill="#e65bc4" opacity=".18" />
        <rect x="40" y="160" width="320" height="12" rx="3" fill="#e65bc4" />
        <path d="M40 160h320" stroke="#ece6dc" strokeWidth="2" />
        <path d="M200 160v-30" stroke="#ece6dc" strokeWidth="3" />
        <path d="M200 130v30" stroke="#ece6dc" strokeWidth="1" strokeDasharray="2 3" transform="translate(4 0)" />
        <path d="M70 172v54M330 172v54M200 172v54" stroke="#ece6dc" strokeWidth="3" strokeLinecap="round" opacity=".55" />
      </svg>
      <div className="absolute left-[2%] top-[38%] h-[26%] w-[11%] origin-bottom" style={{ animation: 'tt-left 1.6s ease-in-out infinite' }}>
        <div className="h-[68%] w-full rounded-full bg-[#d8343f] ring-2 ring-paper/80" />
        <div className="mx-auto h-[32%] w-[28%] rounded-b bg-[#b08d57]" />
      </div>
      <div className="absolute right-[2%] top-[38%] h-[26%] w-[11%] origin-bottom" style={{ animation: 'tt-right 1.6s ease-in-out infinite' }}>
        <div className="h-[68%] w-full rounded-full bg-[#1d1d1d] ring-2 ring-paper/80" />
        <div className="mx-auto h-[32%] w-[28%] rounded-b bg-[#b08d57]" />
      </div>
      <div className="absolute left-[14%] top-[30%] h-full w-[72%] [--tt-w:calc(100%_-_14px)]">
        <div className="h-full w-full" style={{ animation: 'tt-x 0.8s ease-in-out infinite alternate' }}>
          <div className="h-full w-3.5 [--tt-h:33%]" style={{ animation: 'tt-y 0.8s infinite' }}>
            <div className="h-3.5 w-3.5 rounded-full bg-[#fbf3e8] shadow-[0_0_16px_rgba(255,240,250,.8)]" />
          </div>
        </div>
      </div>
    </div>
  )
}

function Medal({ delay = 0 }: { delay?: number }) {
  return (
    <svg viewBox="0 0 60 90" className="h-20 w-14 shrink-0 origin-top transition-transform group-hover:[animation:swing_1.2s_ease-in-out_infinite] md:h-24 md:w-16" style={{ animationDelay: `${delay}s` }} aria-hidden="true">
      <path d="M14 0l12 34h8L46 0H34l-4 14-4-14z" fill="#e65bc4" />
      <path d="M26 0l4 14 4-14" fill="#f6b5e2" />
      <circle cx="30" cy="58" r="22" fill="#d9a63a" />
      <circle cx="30" cy="58" r="16" fill="none" stroke="#f3d27a" strokeWidth="2.5" />
      <path d="M30 48l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7-5.2-4.8 7-.8z" fill="#f3d27a" />
    </svg>
  )
}

export function Beyond() {
  return (
    <section id="beyond" aria-labelledby="beyond-title" className="zone-ink relative overflow-hidden bg-bg py-24 md:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-20 h-[42rem] w-[42rem] rounded-full bg-[radial-gradient(closest-side,rgb(230_91_196/0.22),transparent)]" />
      <Orchid src={orchids.bloomDeep} blur={orchids.bloomBlur} width={720} height={660} from="right" speed={0.3} className="hidden w-[min(62vw,460px)] md:-right-[2%] md:top-[3%] md:block" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading id="beyond-title" tone="b" kicker={sport.kicker} title="I also play to *win.*" />

        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <p data-reveal className="max-w-lg text-xl leading-relaxed text-muted">
              {sport.intro}
            </p>

            <div className="mt-10 grid grid-cols-2 gap-4">
              {sport.achievements.map((a, i) => (
                <div key={a.big} data-reveal style={{ ['--d' as string]: `${i * 0.1}s` }} className="group flex flex-col items-start gap-3 rounded-[24px] border border-line bg-card p-5 sm:flex-row sm:items-end md:p-6">
                  <Medal delay={i * 0.2} />
                  <div>
                    <p className="t-heavy text-3xl md:text-4xl">{a.big}</p>
                    <p className="mt-2 text-sm text-muted">{a.small}</p>
                  </div>
                </div>
              ))}
            </div>

            <ol className="mt-12 space-y-6">
              {sport.lessons.map((l, i) => (
                <li key={l.title} data-reveal style={{ ['--d' as string]: `${i * 0.08}s` }} className="grid grid-cols-[auto_1fr] gap-5 border-t border-line pt-6">
                  <span className="t-heavy text-2xl text-accent">0{i + 1}</span>
                  <div>
                    <h3 className="text-xl font-semibold tracking-[-0.02em] md:text-2xl">{l.title}</h3>
                    <p className="mt-1 text-muted">{l.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="relative">
            <div data-reveal>
              <Rally />
            </div>
            <figure data-reveal="scale" style={{ ['--r' as string]: '5deg' }} className="relative z-10 mx-auto -mt-2 w-52 bg-[#f5f1ea] p-3 pb-12 text-ink shadow-2xl md:-mt-6 md:mr-6 md:w-56">
              <span aria-hidden="true" className="absolute -top-3 left-1/2 h-7 w-24 -translate-x-1/2 -rotate-3 bg-orchid/60" />
              <img src={person.photo.candid} alt={person.photo.candidAlt} loading="lazy" decoding="async" width={420} height={390} className="aspect-[42/39] w-full object-cover" />
              <figcaption className="absolute bottom-3 left-0 right-0 text-center font-hand text-2xl">{sport.photoCaption}</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
}
