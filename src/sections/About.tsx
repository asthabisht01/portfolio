import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BookOpen, Briefcase, Hammer } from 'lucide-react'
import { about } from '../data/content'
import { prefersReducedMotion } from '../lib/motion'
import { Hamster, HeartGlyph, Hearts } from '../components/Hamster'

/** Splits "*word*" emphasis out of the paragraph. */
const words = about.paragraph.split(/\s+/).map((w) => ({ text: w.replace(/\*/g, ''), em: /^\*.+\*[.,!?]*$/.test(w) }))

/* ============================================================================
   The ice: a pane of fluted glass over the whole section. Click it (or press
   the button) and it cracks from that point and shatters toward you,
   revealing the About section that was waiting behind it.
   ========================================================================== */

type Pt = [number, number]
type Shard = { pts: Pt[]; bx: number; by: number; bw: number; bh: number; cx: number; cy: number; glint: number; tilt: number }

const rnd = (a: number, b: number) => a + Math.random() * (b - a)

/** Sutherland–Hodgman: clip a polygon to the pane rectangle. */
function clipRect(poly: Pt[], W: number, H: number): Pt[] {
  const edges: [(p: Pt) => boolean, (a: Pt, b: Pt) => Pt][] = [
    [(p) => p[0] >= 0, (a, b) => [0, a[1] + ((b[1] - a[1]) * (0 - a[0])) / (b[0] - a[0])]],
    [(p) => p[0] <= W, (a, b) => [W, a[1] + ((b[1] - a[1]) * (W - a[0])) / (b[0] - a[0])]],
    [(p) => p[1] >= 0, (a, b) => [a[0] + ((b[0] - a[0]) * (0 - a[1])) / (b[1] - a[1]), 0]],
    [(p) => p[1] <= H, (a, b) => [a[0] + ((b[0] - a[0]) * (H - a[1])) / (b[1] - a[1]), H]],
  ]
  let out = poly
  for (const [inside, cut] of edges) {
    const src = out
    out = []
    for (let i = 0; i < src.length; i++) {
      const a = src[i]
      const b = src[(i + 1) % src.length]
      const ia = inside(a)
      const ib = inside(b)
      if (ia) out.push(a)
      if (ia !== ib) out.push(cut(a, b))
    }
    if (!out.length) break
  }
  return out
}

const area = (p: Pt[]) => Math.abs(p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0)) / 2

function shatter(W: number, H: number, ix: number, iy: number, small: boolean) {
  const N = small ? 9 : 12
  const base = Math.random() * Math.PI * 2
  const angles = Array.from({ length: N }, (_, i) => base + ((i + rnd(-0.32, 0.32)) * Math.PI * 2) / N)
  const maxR = Math.hypot(Math.max(ix, W - ix), Math.max(iy, H - iy))
  const rings = [0]
  for (let r = small ? 50 : 46; r < maxR; r *= small ? 2.2 : 1.9) rings.push(r)
  rings.push(maxR * 1.3)
  // shared, jittered vertices so neighbouring shards fit together
  const P: Pt[][] = angles.map((a) => rings.map((r, k) => (k === 0 ? [ix, iy] : [ix + Math.cos(a) * r * rnd(0.86, 1.14), iy + Math.sin(a) * r * rnd(0.86, 1.14)])))
  const polys: Pt[][] = []
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N
    for (let k = 0; k < rings.length - 1; k++) {
      const cell: Pt[] = k === 0 ? [P[i][0], P[i][1], P[j][1]] : [P[i][k], P[j][k], P[j][k + 1], P[i][k + 1]]
      // big outer cells break into two triangles
      if (cell.length === 4 && area(cell) > (small ? 60000 : 110000)) {
        if (Math.random() > 0.5) polys.push([cell[0], cell[1], cell[2]], [cell[0], cell[2], cell[3]])
        else polys.push([cell[0], cell[1], cell[3]], [cell[1], cell[2], cell[3]])
      } else polys.push(cell)
    }
  }
  const shards: Shard[] = []
  for (const poly of polys) {
    const c = clipRect(poly, W, H)
    if (c.length < 3 || area(c) < 6) continue
    const xs = c.map((p) => p[0])
    const ys = c.map((p) => p[1])
    const bx = Math.floor(Math.min(...xs))
    const by = Math.floor(Math.min(...ys))
    const bw = Math.ceil(Math.max(...xs)) - bx
    const bh = Math.ceil(Math.max(...ys)) - by
    const cx = xs.reduce((a, b) => a + b, 0) / xs.length
    const cy = ys.reduce((a, b) => a + b, 0) / ys.length
    shards.push({ pts: c, bx, by, bw, bh, cx, cy, glint: rnd(0.06, 0.32), tilt: rnd(0, 180) })
  }
  // crack lines: the spokes, then the rings
  const cracks: { d: string; delay: number }[] = []
  angles.forEach((_, i) => cracks.push({ d: 'M' + P[i].map((p) => p.join(',')).join('L'), delay: 0 }))
  for (let k = 1; k < rings.length - 1; k++) {
    cracks.push({ d: 'M' + [...P.map((row) => row[k]), P[0][k]].map((p) => p.join(',')).join('L'), delay: 0.03 + k * 0.025 })
  }
  return { shards, cracks, maxR }
}

/* ---------- the glass itself (also painted into every shard) ---------- */
function Prompt({ live, onBreak }: { live?: boolean; onBreak?: (e: React.MouseEvent<HTMLButtonElement>) => void }) {
  return (
    <div className="ice-prompt relative w-[min(100%,27rem)] rounded-[26px] border border-cream/20 bg-[linear-gradient(150deg,rgb(244_237_224/0.13),rgb(244_237_224/0.04))] p-6 text-cream shadow-[0_30px_60px_-30px_rgb(0_0_0/0.8),inset_0_1px_0_rgb(255_255_255/0.15)] md:p-7">
      <Hamster pose="hammer" className={`absolute -right-5 -top-12 w-[5.5rem] rotate-6 md:-right-8 md:w-24 ${live ? 'hamster-bob' : ''}`} />
      <p className="label flex items-center gap-2 text-cream/70">
        <span className="h-1.5 w-1.5 rounded-full bg-coral" /> About me · behind the glass
      </p>
      <p className="t-light mt-4 text-[clamp(2rem,3.6vw,3.1rem)]">Wanna know about me?</p>
      <p className="mt-2 text-xl md:text-2xl">
        Come on, <span className="t-serif text-coral">break the ice.</span>
      </p>
      {live ? (
        <button
          type="button"
          onClick={onBreak}
          className="group mt-6 inline-flex items-center gap-3 rounded-full bg-coral py-2 pl-2 pr-5 font-semibold text-navy shadow-[0_14px_30px_-12px_rgb(255_107_91/0.9)] transition-transform hover:-translate-y-0.5"
        >
          <span className="grid h-9 w-9 place-items-center rounded-full bg-navy text-coral">
            <Hammer size={17} className="anim-knock" />
          </span>
          Tap the glass
        </button>
      ) : (
        <span className="mt-6 inline-flex items-center gap-3 rounded-full bg-coral py-2 pl-2 pr-5 font-semibold text-navy">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-navy text-coral">
            <Hammer size={17} />
          </span>
          Tap the glass
        </span>
      )}
    </div>
  )
}

function Face({ W, H, prompt }: { W: number; H: number; prompt?: { x: number; y: number; w: number } }) {
  return (
    <div aria-hidden="true" className="absolute left-0 top-0 overflow-hidden" style={{ width: W, height: H }}>
      <div className="absolute inset-0 bg-[linear-gradient(162deg,#253a66,#16254a_42%,#0f1a31)]" />
      <div className="absolute inset-0 bg-[radial-gradient(48%_40%_at_82%_18%,rgb(255_107_91/0.42),transparent),radial-gradient(42%_38%_at_10%_88%,rgb(74_108_196/0.42),transparent)]" />
      <div className="fluted absolute inset-0 opacity-90" />
      <div className="absolute inset-0 bg-[linear-gradient(118deg,transparent_22%,rgb(255_255_255/0.07)_26%,transparent_31%,transparent_58%,rgb(255_255_255/0.05)_61%,transparent_64%)]" />
      <div className="absolute inset-0 shadow-[inset_0_1px_0_rgb(255_255_255/0.25),inset_0_0_0_1px_rgb(255_255_255/0.08),inset_0_-40px_80px_-40px_rgb(0_0_0/0.5)]" />
      {/* etched lettering */}
      <p
        className="t-light absolute left-0 right-0 top-[12%] select-none text-center text-transparent [-webkit-text-stroke:1px_rgb(244_237_224/0.16)]"
        style={{ fontSize: Math.min(W * 0.2, H * 0.32) }}
      >
        about me
      </p>
      <p className="label absolute right-6 top-6 rounded-full border border-cream/25 px-3 py-1.5 text-[10px] text-cream/60 md:right-10 md:top-10">Fragile · handle with care</p>
      {prompt && (
        <div className="absolute" style={{ left: prompt.x, top: prompt.y, width: prompt.w }}>
          <Prompt />
        </div>
      )}
    </div>
  )
}

function IcePane({ onSmash, onBroken }: { onSmash: () => void; onBroken: () => void }) {
  const pane = useRef<HTMLDivElement>(null)
  const promptRef = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ W: 0, H: 0 })
  const [burst, setBurst] = useState<null | ReturnType<typeof shatter> & { ix: number; iy: number; prompt: { x: number; y: number; w: number } }>(null)

  useLayoutEffect(() => {
    const el = pane.current!
    const ro = new ResizeObserver(() => el.isConnected && el.offsetWidth > 0 && setSize({ W: el.offsetWidth, H: el.offsetHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // a glint that follows the cursor across the glass
  const onMove = (e: React.PointerEvent) => {
    const r = pane.current!.getBoundingClientRect()
    pane.current!.style.setProperty('--gx', `${e.clientX - r.left}px`)
    pane.current!.style.setProperty('--gy', `${e.clientY - r.top}px`)
  }

  const smash = useCallback(
    (cx: number, cy: number) => {
      if (burst) return
      const el = pane.current!
      const r = el.getBoundingClientRect()
      const ix = cx - r.left
      const iy = cy - r.top
      if (prefersReducedMotion()) {
        el.style.transition = 'opacity .4s'
        el.style.opacity = '0'
        onSmash()
        setTimeout(onBroken, 400)
        return
      }
      const pr = promptRef.current!.getBoundingClientRect()
      navigator.vibrate?.(25)
      onSmash()
      setBurst({ ...shatter(r.width, r.height, ix, iy, window.innerWidth < 768), ix, iy, prompt: { x: pr.left - r.left, y: pr.top - r.top, w: pr.width } })
    },
    [burst, onBroken, onSmash],
  )

  // the shatter itself: cracks race out, then the shards fly toward you and fall
  useEffect(() => {
    if (!burst || !layer.current) return
    const els = Array.from(layer.current.querySelectorAll<HTMLElement>('.shard'))
    const { ix, iy, maxR } = burst
    const phys = burst.shards.map((s) => {
      const dx = s.cx - ix
      const dy = s.cy - iy
      const d = Math.hypot(dx, dy) || 1
      const near = 1 - Math.min(1, d / maxR)
      const sp = rnd(380, 900) * (0.45 + near)
      return {
        delay: 0.16 + (d / maxR) * 0.22,
        vx: (dx / d) * sp,
        vy: (dy / d) * sp - rnd(80, 320),
        vz: rnd(150, 900) * (0.4 + near),
        wx: rnd(-420, 420),
        wy: rnd(-420, 420),
        wz: rnd(-260, 260),
      }
    })
    const G = 2600
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const t = (now - t0) / 1000
      // a short, sharp shake on impact
      if (t < 0.16) layer.current!.style.transform = `translate(${rnd(-3, 3)}px, ${rnd(-3, 3)}px)`
      else layer.current!.style.transform = ''
      let alive = false
      els.forEach((el, i) => {
        const p = phys[i]
        const tt = t - p.delay
        if (tt <= 0) {
          alive = true
          return
        }
        const op = Math.max(0, 1 - Math.max(0, tt - 0.55) / 0.65)
        if (op > 0) alive = true
        el.style.transform = `translate3d(${p.vx * tt}px, ${p.vy * tt + 0.5 * G * tt * tt}px, ${p.vz * tt}px) rotateX(${p.wx * tt}deg) rotateY(${p.wy * tt}deg) rotateZ(${p.wz * tt}deg)`
        el.style.opacity = String(op)
      })
      if (t > 0.12) layer.current!.classList.add('cracks-out')
      if (alive && t < 3) raf = requestAnimationFrame(tick)
      else onBroken()
    }
    // let the shard layers paint once, then go
    raf = requestAnimationFrame(() => {
      layer.current!.classList.add('cracks-in')
      raf = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(raf)
  }, [burst, onBroken])

  const { W, H } = size
  return (
    <div className="absolute inset-0 z-30">
      {!burst && (
        <div
          ref={pane}
          data-cursor="break"
          onPointerMove={onMove}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('button')) return
            smash(e.clientX, e.clientY)
          }}
          className="ice-pane group absolute inset-0 cursor-pointer [overflow:clip]"
        >
          {W > 0 && <Face W={W} H={H} />}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 [background:radial-gradient(220px_circle_at_var(--gx)_var(--gy),rgb(255_255_255/0.12),transparent_70%)] group-hover:opacity-100" />
          <div className="absolute inset-0 flex flex-col justify-end px-5 pb-8 md:px-10 md:pb-12">
            <div ref={promptRef} className="sticky bottom-6 md:bottom-10">
              <Prompt
                live
                onBreak={(e) => {
                  const b = e.currentTarget.getBoundingClientRect()
                  smash(b.left + b.width / 2, b.top + b.height / 2)
                }}
              />
            </div>
          </div>
        </div>
      )}
      {burst && (
        <div ref={layer} aria-hidden="true" className="ice-burst absolute inset-0" style={{ perspective: '1400px', perspectiveOrigin: `${burst.ix}px ${burst.iy}px` }}>
          {burst.shards.map((s, i) => {
            const local = s.pts.map(([x, y]) => [x - s.bx, y - s.by] as Pt)
            const poly = local.map(([x, y]) => `${x}px ${y}px`).join(',')
            return (
              <div
                key={i}
                className="shard absolute overflow-hidden will-change-transform"
                style={{ left: s.bx, top: s.by, width: s.bw, height: s.bh, clipPath: `polygon(${poly})`, transformOrigin: `${s.cx - s.bx}px ${s.cy - s.by}px` }}
              >
                <div className="absolute" style={{ left: -s.bx, top: -s.by }}>
                  <Face W={W} H={H} prompt={burst.prompt} />
                </div>
                <div className="absolute inset-0" style={{ background: `linear-gradient(${s.tilt}deg, rgb(255 255 255 / ${s.glint}), rgb(255 255 255 / 0.04) 55%, transparent 80%)` }} />
                <svg className="absolute inset-0 h-full w-full overflow-visible">
                  <polygon points={local.map((p) => p.join(',')).join(' ')} fill="none" stroke="rgb(255 255 255 / .75)" strokeWidth="2" />
                </svg>
              </div>
            )
          })}
          <svg className="ice-cracks pointer-events-none absolute inset-0 h-full w-full overflow-visible">
            {burst.cracks.map((c, i) => (
              <path key={i} d={c.d} pathLength={1} style={{ transitionDelay: `${c.delay}s` }} fill="none" stroke="rgb(255 255 255 / .85)" strokeWidth="1.4" />
            ))}
          </svg>
          <span className="ice-flash pointer-events-none absolute h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: burst.ix, top: burst.iy }} />
        </div>
      )}
    </div>
  )
}

/**
 * About: hidden behind a pane of glass until you break the ice. Then one
 * short paragraph lights up word by word, followed by the two tracks of her
 * life side by side: class and work.
 */
export function About() {
  const para = useRef<HTMLParagraphElement>(null)
  const [state, setState] = useState<'ice' | 'breaking' | 'open'>('ice')

  const breaking = useCallback(() => setState('breaking'), [])
  const open = useCallback(() => setState('open'), [])

  useEffect(() => {
    if (state !== 'breaking' || !para.current) return
    const spans = Array.from(para.current.querySelectorAll<HTMLElement>('.scrub-word'))
    if (prefersReducedMotion()) {
      spans.forEach((s) => s.classList.add('on'))
      return
    }
    const ids = spans.map((s, i) => window.setTimeout(() => s.classList.add('on'), 450 + i * 38))
    return () => ids.forEach(clearTimeout)
  }, [state])

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="zone-a relative z-[3] flex flex-col justify-center bg-bg py-24 [overflow-x:clip] lg:min-h-[100svh] lg:pb-[clamp(2.5rem,6vh,4.5rem)] lg:pt-[clamp(5.5rem,12vh,7.5rem)]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/3 h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(closest-side,rgb(255_107_91/0.16),transparent)]" />
      <Hearts seed={1} />
      <div className={`relative mx-auto w-full max-w-6xl px-5 transition-[transform,opacity,filter] duration-[1.4s] ease-[var(--ease-out-expo)] md:px-8 ${state === 'ice' ? 'scale-[0.96] opacity-60 blur-[2px]' : ''}`}>
        <div className="mb-[clamp(1.25rem,3.5vh,2.25rem)] flex items-center gap-3 text-muted">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
          <h2 id="about-title" className="label">
            {about.kicker}
          </h2>
        </div>

        <p ref={para} className="t-light text-[clamp(1.6rem,4.4vw,2.4rem)] !leading-[1.14] lg:text-[clamp(1.5rem,min(2.35vw,4.1vh),2.6rem)]">
          {words.map((w, i) => (
            <span key={i}>
              <span className={`scrub-word ${w.em ? 't-serif text-accent' : ''}`}>{w.text}</span>{' '}
            </span>
          ))}
        </p>

        <div className="relative mt-[clamp(2rem,5vh,3.25rem)] grid gap-4 md:grid-cols-2 md:gap-5">
          {about.tracks.map((t, i) => {
            const Icon = i === 0 ? BookOpen : Briefcase
            return (
              <article key={t.label} data-reveal style={{ ['--d' as string]: `${i * 0.12}s` }} className="glass group relative rounded-[24px] p-5 md:p-6">
                <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[24px]">
                  <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgb(255_107_91/0.25),transparent)] opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
                </div>
                {i === 1 && <Hamster pose="peek" className="hamster-pop absolute -top-[2.35rem] right-8 w-16 md:w-[4.5rem]" />}
                <div className="relative flex items-center justify-between">
                  <span className="label text-accent">{t.label}</span>
                  <Icon size={18} className="text-muted" aria-hidden="true" />
                </div>
                <h3 className="relative mt-3 text-2xl font-normal tracking-[-0.03em] md:text-[1.75rem] md:leading-[1.1]">{t.title}</h3>
                <p className="relative mt-1 text-sm text-muted">{t.place}</p>
                <ul className="relative mt-4 space-y-1.5 border-t border-line pt-4 text-[14px]">
                  {t.points.map((p) => (
                    <li key={p} className="flex gap-2.5 leading-snug">
                      <span aria-hidden="true" className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
          {/* the joint between the two tracks */}
          <span aria-hidden="true" className="absolute left-1/2 top-1/2 z-10 hidden h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent text-on-accent shadow-[0_0_0_7px_var(--bg)] md:grid">
            <HeartGlyph className="h-4 w-4" />
          </span>
        </div>

        <p data-reveal className="mx-auto mt-[clamp(1.25rem,3.5vh,2.25rem)] max-w-2xl text-center text-lg leading-snug md:text-xl">
          <span className="t-serif text-accent">{about.bridge.split(':')[0]}:</span>
          {about.bridge.split(':').slice(1).join(':')}
        </p>
      </div>

      {state !== 'open' && <IcePane onSmash={breaking} onBroken={open} />}
    </section>
  )
}
