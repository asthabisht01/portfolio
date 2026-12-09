import { useId } from 'react'

/* ============================================================================
   Kawaii hamster stickers (original SVG art): a fat golden hamster with a
   white die-cut sticker edge and a soft shadow. Several poses.
   ========================================================================== */

type Pose = 'heart' | 'wave' | 'hang' | 'hammer' | 'peek' | 'sleep' | 'seed' | 'strawberry' | 'cup' | 'box'

const INK = '#4a2f1c'
const FUR = '#f2b36b'
const BELLY = '#ffeed9'
const PINK = '#f7a6a8'
const PAW = '#ffd9c2'
const ln = { stroke: INK, strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

function Face({ y = 0, asleep = false, happy = false }: { y?: number; asleep?: boolean; happy?: boolean }) {
  return (
    <g transform={`translate(0 ${y})`}>
      {/* forehead stripes */}
      <path d="M53.5 26q1.2 4 0 7.5M60 24.5v9M66.5 26q-1.2 4 0 7.5" stroke="#d98f45" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      {/* muzzle + cheeks */}
      <ellipse cx="60" cy="60" rx="15" ry="10" fill={BELLY} />
      <ellipse cx="39" cy="60" rx="6" ry="3.6" fill="#ff8f9b" opacity=".55" />
      <ellipse cx="81" cy="60" rx="6" ry="3.6" fill="#ff8f9b" opacity=".55" />
      {asleep ? (
        <>
          <path d="M42 50q5 4 10 0M68 50q5 4 10 0" fill="none" {...ln} />
        </>
      ) : happy ? (
        <path d="M42 52q5-6 10 0M68 52q5-6 10 0" fill="none" {...ln} />
      ) : (
        <>
          <circle cx="47" cy="50" r="4.8" fill="#2b1b12" />
          <circle cx="73" cy="50" r="4.8" fill="#2b1b12" />
          <circle cx="48.7" cy="48.2" r="1.6" fill="#fff" />
          <circle cx="74.7" cy="48.2" r="1.6" fill="#fff" />
        </>
      )}
      <ellipse cx="60" cy="56.5" rx="2.6" ry="1.9" fill="#e2777f" />
      {happy ? (
        <path d="M55.5 59.5q4.5 6 9 0z" fill="#c4505c" {...ln} strokeWidth={1.6} />
      ) : (
        <path d="M56 59.8q2 2.6 4 0q2 2.6 4 0" fill="none" {...ln} strokeWidth={1.8} />
      )}
      <path d="M30 56l-9-2M30 60l-9 1M90 56l9-2M90 60l9 1" {...ln} strokeWidth={1.2} opacity=".55" />
    </g>
  )
}

function Ears() {
  return (
    <>
      <circle cx="37" cy="30" r="9.5" fill={FUR} {...ln} />
      <circle cx="37" cy="30" r="5" fill={PINK} />
      <circle cx="83" cy="30" r="9.5" fill={FUR} {...ln} />
      <circle cx="83" cy="30" r="5" fill={PINK} />
    </>
  )
}

const BODY = 'M60 22C88 22 98 44 96 68C94 93 80 106 60 106C40 106 26 93 24 68C22 44 32 22 60 22Z'
const HEART = 'M0 4C0-1 7-3 9 2C11-3 18-1 18 4C18 10 9 15 9 15S0 10 0 4Z'

function Art({ pose }: { pose: Pose }) {
  if (pose === 'peek') {
    // just the head and two paws over an edge
    return (
      <g>
        <Ears />
        <path d="M24 72C22 44 32 22 60 22C88 22 98 44 96 72Z" fill={FUR} {...ln} />
        <path d="M44 72c0-8 7-13 16-13s16 5 16 13" fill={BELLY} />
        <Face />
        <ellipse cx="45" cy="71" rx="7" ry="5" fill={PAW} {...ln} />
        <ellipse cx="75" cy="71" rx="7" ry="5" fill={PAW} {...ln} />
      </g>
    )
  }
  if (pose === 'cup' || pose === 'box') {
    // peeking out of a chai cup, or a moving box
    const cup = pose === 'cup'
    return (
      <g transform="translate(5 2)">
        <Ears />
        <path d="M24 76C22 44 32 22 60 22C88 22 98 44 96 76Z" fill={FUR} {...ln} />
        <Face />
        {cup ? (
          <>
            <path d="M100 78c16-2 19 24 0 27" fill="none" stroke={INK} strokeWidth="10" strokeLinecap="round" />
            <path d="M100 78c16-2 19 24 0 27" fill="none" stroke="#4f9fe3" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M18 70h84l-7 42a9 9 0 01-9 7.5H34a9 9 0 01-9-7.5z" fill="#4f9fe3" {...ln} />
            <path d="M20.5 80h79l-1 6h-77z" fill="#ff7c8f" />
            {[34, 48, 62, 76, 90].map((x) => (
              <circle key={x} cx={x - 1} cy="76" r="1.8" fill="#ffd35a" />
            ))}
            <path d="M18 70h84" {...ln} />
          </>
        ) : (
          <>
            <path d="M14 72l-12-14 26-3 8 17z" fill="#e8b57c" {...ln} />
            <path d="M106 72l12-14-26-3-8 17z" fill="#e8b57c" {...ln} />
            <path d="M14 72h92v44H14z" fill="#d9a066" {...ln} />
            <path d="M48 72v12h24V72" fill="#c88d55" {...ln} strokeWidth={1.6} />
          </>
        )}
        <ellipse cx="45" cy="70" rx="7" ry="5" fill={PAW} {...ln} />
        <ellipse cx="75" cy="70" rx="7" ry="5" fill={PAW} {...ln} />
      </g>
    )
  }
  if (pose === 'hang') {
    return (
      <g>
        {/* arms up, holding on */}
        <path d="M40 40C36 26 36 14 40 6M80 40C84 26 84 14 80 6" stroke={INK} strokeWidth="13.5" strokeLinecap="round" fill="none" />
        <path d="M40 40C36 26 36 14 40 6M80 40C84 26 84 14 80 6" stroke={FUR} strokeWidth="9" strokeLinecap="round" fill="none" />
        <ellipse cx="40" cy="6" rx="6" ry="5" fill={PAW} {...ln} />
        <ellipse cx="80" cy="6" rx="6" ry="5" fill={PAW} {...ln} />
        <g transform="translate(0 12)">
          <Ears />
          <path d={BODY} fill={FUR} {...ln} />
          <ellipse cx="60" cy="84" rx="21" ry="18" fill={BELLY} />
          <Face />
          <ellipse cx="47" cy="106" rx="8" ry="4.5" fill={PAW} {...ln} />
          <ellipse cx="73" cy="106" rx="8" ry="4.5" fill={PAW} {...ln} />
        </g>
      </g>
    )
  }
  return (
    <g>
      <Ears />
      <path d={BODY} fill={FUR} {...ln} />
      <ellipse cx="60" cy="84" rx="21" ry="18" fill={BELLY} />
      <Face asleep={pose === 'sleep'} happy={pose === 'strawberry'} />
      <ellipse cx="45" cy="104" rx="9" ry="4.8" fill={PAW} {...ln} />
      <ellipse cx="75" cy="104" rx="9" ry="4.8" fill={PAW} {...ln} />
      {pose === 'heart' && (
        <>
          <path d={HEART} transform="translate(48 70) scale(1.3)" fill="#ff6b5b" {...ln} strokeWidth={1.8} />
          <ellipse cx="48" cy="80" rx="5.5" ry="4.4" fill={PAW} {...ln} />
          <ellipse cx="72" cy="80" rx="5.5" ry="4.4" fill={PAW} {...ln} />
        </>
      )}
      {pose === 'seed' && (
        <>
          <g transform="rotate(-10 60 80)">
            <ellipse cx="60" cy="80" rx="8.5" ry="17" fill="#3f3f47" {...ln} />
            <path d="M60 66v28M55.5 69v22M64.5 69v22" stroke="#d6d6dc" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          <ellipse cx="50" cy="82" rx="5.5" ry="4.6" fill={PAW} {...ln} />
          <ellipse cx="70" cy="80" rx="5.5" ry="4.6" fill={PAW} {...ln} />
        </>
      )}
      {pose === 'strawberry' && (
        <>
          <path d="M49 75c0-6 5-8.5 11-8.5s11 2.5 11 8.5c0 9-7 15-11 17-4-2-11-8-11-17z" fill="#e8434f" {...ln} />
          {[[55, 75], [64, 74], [60, 81], [54, 84], [66, 82], [60, 88]].map(([x, y]) => (
            <ellipse key={`${x}${y}`} cx={x} cy={y} rx=".9" ry="1.3" fill="#ffe08a" />
          ))}
          <path d="M51 68.5l4.5-5 4.5 4 4.5-4 4.5 5c-6 2-12 2-18 0z" fill="#5fae5f" {...ln} strokeWidth={1.6} />
          <ellipse cx="47" cy="82" rx="5.5" ry="4.6" fill={PAW} {...ln} />
          <ellipse cx="73" cy="82" rx="5.5" ry="4.6" fill={PAW} {...ln} />
        </>
      )}
      {pose === 'wave' && (
        <>
          <ellipse cx="52" cy="78" rx="5.5" ry="4.4" fill={PAW} {...ln} />
          <g className="hamster-wave" style={{ transformOrigin: '86px 70px' }}>
            <path d="M86 70C92 62 96 54 98 46" stroke={INK} strokeWidth="13.5" strokeLinecap="round" fill="none" />
            <path d="M86 70C92 62 96 54 98 46" stroke={FUR} strokeWidth="9" strokeLinecap="round" fill="none" />
            <ellipse cx="98" cy="44" rx="6" ry="5" fill={PAW} {...ln} />
          </g>
        </>
      )}
      {pose === 'hammer' && (
        <>
          <g transform="rotate(-28 78 70)">
            <rect x="76" y="48" width="5" height="34" rx="2.5" fill="#c98b4f" {...ln} strokeWidth={1.8} />
            <rect x="66" y="40" width="25" height="13" rx="4" fill="#ff6b5b" {...ln} strokeWidth={1.8} />
          </g>
          <ellipse cx="66" cy="78" rx="5.5" ry="4.4" fill={PAW} {...ln} />
          <ellipse cx="78" cy="74" rx="5.5" ry="4.4" fill={PAW} {...ln} />
        </>
      )}
      {pose === 'sleep' && (
        <>
          <ellipse cx="52" cy="80" rx="5.5" ry="4.4" fill={PAW} {...ln} />
          <ellipse cx="68" cy="80" rx="5.5" ry="4.4" fill={PAW} {...ln} />
          <text x="96" y="26" fontFamily="var(--font-hand)" fontSize="16" fill="#f4ede0">
            z
          </text>
          <text x="104" y="14" fontFamily="var(--font-hand)" fontSize="12" fill="#f4ede0">
            z
          </text>
        </>
      )}
    </g>
  )
}

export function Hamster({ pose = 'heart', className = '', title }: { pose?: Pose; className?: string; title?: string }) {
  const id = useId().replace(/:/g, '')
  const vb = pose === 'peek' ? '0 8 120 74' : pose === 'hang' ? '0 -4 120 132' : pose === 'cup' || pose === 'box' ? '0 6 130 118' : '0 0 120 116'
  return (
    <svg viewBox={vb} className={`overflow-visible ${className}`} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        {/* die-cut sticker edge + soft shadow */}
        <filter id={`st-${id}`} x="-20%" y="-20%" width="140%" height="150%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="4.5" result="grow" />
          <feFlood floodColor="#ffffff" />
          <feComposite in2="grow" operator="in" result="edge" />
          <feGaussianBlur in="grow" stdDeviation="3" result="blur" />
          <feOffset in="blur" dy="4" result="drop" />
          <feFlood floodColor="#000" floodOpacity=".35" />
          <feComposite in2="drop" operator="in" result="shadow" />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="edge" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#st-${id})`}>
        <Art pose={pose} />
      </g>
    </svg>
  )
}

/** Little floating hearts, sprinkled behind content. */
const spots = [
  { l: '6%', t: '18%', s: 24, d: 0, c: '#ff6b5b' },
  { l: '92%', t: '12%', s: 17, d: 1.2, c: '#ffb3ab' },
  { l: '84%', t: '72%', s: 28, d: 2.1, c: '#ff8f9b' },
  { l: '14%', t: '82%', s: 19, d: 0.6, c: '#ffb3ab' },
  { l: '48%', t: '6%', s: 15, d: 2.8, c: '#ff6b5b' },
]
export function Hearts({ className = '', count = 5, seed = 0 }: { className?: string; count?: number; seed?: number }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 hidden md:block ${className}`}>
      {Array.from({ length: count }, (_, i) => spots[(i + seed) % spots.length]).map((p, i) => (
        <svg key={i} viewBox="-1 -4 20 20" className="heart-float absolute" style={{ left: p.l, top: p.t, width: p.s, height: p.s, animationDelay: `${p.d + seed * 0.4}s` }}>
          <path d={HEART} fill={p.c} />
        </svg>
      ))}
    </div>
  )
}

export function HeartGlyph({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="-1 -4 20 20" className={className} aria-hidden="true">
      <path d={HEART} fill="currentColor" />
    </svg>
  )
}
