import type { CSSProperties, SVGProps } from 'react'

/* Hand-drawn SVG doodles. Every stroke has pathLength=1 so the `.draw`
 * utility can animate it from invisible to fully drawn. */

type D = SVGProps<SVGSVGElement> & { delay?: number; dur?: number }

const ink = (delay = 0, dur = 1.4) => ({ ['--draw-delay' as string]: `${delay}s`, ['--draw-dur' as string]: `${dur}s` }) as CSSProperties

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

export function ScribbleCircle({ delay = 0, dur = 1.2, ...p }: D) {
  return (
    <svg viewBox="0 0 220 90" preserveAspectRatio="none" aria-hidden="true" {...p} className={`ink ${p.className ?? ''}`}>
      <path
        className="draw"
        pathLength={1}
        style={ink(delay, dur)}
        {...base}
        strokeWidth={2.4}
        d="M150 10c-34-7-96-4-124 16C4 42 10 66 46 76c44 12 124 8 152-12 22-16 12-40-22-50-30-9-80-8-104-2"
      />
    </svg>
  )
}

export function Underline({ delay = 0, dur = 0.9, ...p }: D) {
  return (
    <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true" {...p} className={`ink ${p.className ?? ''}`}>
      <path className="draw" pathLength={1} style={ink(delay, dur)} {...base} strokeWidth={3} d="M4 13c40-6 92-9 148-7 50 2 96 1 144-4" />
    </svg>
  )
}

export function Arrow({ delay = 0, dur = 1, ...p }: D) {
  return (
    <svg viewBox="0 0 120 80" aria-hidden="true" {...p} className={`ink ${p.className ?? ''}`}>
      <path className="draw" pathLength={1} style={ink(delay, dur)} {...base} d="M6 10c30 2 64 14 80 40 4 7 6 14 8 20" />
      <path className="draw" pathLength={1} style={ink(delay + dur * 0.8, 0.4)} {...base} d="M80 60l15 12 8-18" />
    </svg>
  )
}

export function Sparkle({ delay = 0, dur = 0.8, ...p }: D) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" {...p} className={`ink ${p.className ?? ''}`}>
      <path className="draw" pathLength={1} style={ink(delay, dur)} {...base} d="M20 3c1 9 4 15 17 17-12 2-16 7-17 17-1-10-5-15-17-17 12-2 16-8 17-17z" />
    </svg>
  )
}

export function Squiggle({ delay = 0, dur = 1.2, ...p }: D) {
  return (
    <svg viewBox="0 0 160 30" aria-hidden="true" {...p} className={`ink ${p.className ?? ''}`}>
      <path className="draw" pathLength={1} style={ink(delay, dur)} {...base} d="M4 16c10-14 20-14 26 0s16 14 26 0 20-14 26 0 16 14 26 0 20-14 26 0 14 10 22 2" />
    </svg>
  )
}

export function Brain({ delay = 0, dur = 2, ...p }: D) {
  return (
    <svg viewBox="0 0 200 170" aria-hidden="true" {...p} className={`ink ${p.className ?? ''}`}>
      <path
        className="draw"
        pathLength={1}
        style={ink(delay, dur)}
        {...base}
        d="M98 22c-10-14-38-14-46 4-20-4-36 14-30 32-18 6-20 34-2 42-6 20 12 38 32 32 6 16 30 20 42 6V22z"
      />
      <path
        className="draw"
        pathLength={1}
        style={ink(delay + 0.3, dur)}
        {...base}
        d="M102 22c10-14 38-14 46 4 20-4 36 14 30 32 18 6 20 34 2 42 6 20-12 38-32 32-6 16-30 20-42 6V22z"
      />
      <path className="draw" pathLength={1} style={ink(delay + 0.8, 1)} {...base} d="M50 56c10 0 18 6 20 16M40 92c12-6 26-2 30 8M84 46c-6 8-6 18 2 26M120 50c8 0 14 6 14 14M148 84c-12-2-22 6-22 16M128 118c0-10 8-16 18-16" />
      <path className="draw" pathLength={1} style={ink(delay + 1.3, 0.8)} {...base} d="M100 140v20M90 156h20" />
    </svg>
  )
}

export function ThoughtBubble({ delay = 0, dur = 1.4, fillColor = 'none', ...p }: D & { fillColor?: string }) {
  return (
    <svg viewBox="0 0 120 100" aria-hidden="true" {...p} className={`ink ${p.className ?? ''}`}>
      <path
        className="draw"
        pathLength={1}
        style={ink(delay, dur)}
        {...base}
        fill={fillColor}
        d="M30 62c-16 0-22-18-10-26-6-16 14-28 26-18 6-14 30-14 34 0 16-6 30 8 22 22 12 8 4 26-12 24-6 12-28 12-34 2-10 6-26 4-26-4z"
      />
      <circle className="draw" pathLength={1} style={ink(delay + dur, 0.4)} {...base} fill={fillColor} cx="24" cy="80" r="6" />
      <circle className="draw" pathLength={1} style={ink(delay + dur + 0.2, 0.3)} {...base} fill={fillColor} cx="12" cy="94" r="3.5" />
    </svg>
  )
}

export function Heart({ delay = 0, dur = 1, ...p }: D) {
  return (
    <svg viewBox="0 0 48 44" aria-hidden="true" {...p} className={`ink ${p.className ?? ''}`}>
      <path className="draw" pathLength={1} style={ink(delay, dur)} {...base} d="M24 40C10 30 3 22 4 13c1-8 10-12 16-6 2 2 3 4 4 6 1-2 2-4 4-6 6-6 15-2 16 6 1 9-6 17-20 27z" />
    </svg>
  )
}

export function Pen({ delay = 0, dur = 1.4, ...p }: D) {
  return (
    <svg viewBox="0 0 200 170" aria-hidden="true" {...p} className={`ink ${p.className ?? ''}`}>
      <path className="draw" pathLength={1} style={ink(delay, dur)} {...base} d="M30 20h96c8 0 14 6 14 14v54c0 8-6 14-14 14H76l-26 22 4-22H30c-8 0-14-6-14-14V34c0-8 6-14 14-14z" />
      <path className="draw" pathLength={1} style={ink(delay + 0.6, 0.8)} {...base} d="M36 46h70M36 62h84M36 78h50" />
      <path className="draw" pathLength={1} style={ink(delay + 1, 1)} {...base} d="M186 70l-58 74-16 6 4-17 58-73c3-4 9-4 12-1s3 8 0 11zM168 72l12 10" />
    </svg>
  )
}

export function ProfileCard({ delay = 0, dur = 1.4, ...p }: D) {
  return (
    <svg viewBox="0 0 200 170" aria-hidden="true" {...p} className={`ink ${p.className ?? ''}`}>
      <rect className="draw" pathLength={1} style={ink(delay, dur)} {...base} x="18" y="16" width="164" height="128" rx="14" />
      <path className="draw" pathLength={1} style={ink(delay + 0.4, 0.8)} {...base} d="M18 50h164" />
      <circle className="draw" pathLength={1} style={ink(delay + 0.6, 0.8)} {...base} cx="54" cy="52" r="18" />
      <path className="draw" pathLength={1} style={ink(delay + 1, 0.8)} {...base} d="M34 86h92M34 102h120M34 118h70" />
      <path className="draw" pathLength={1} style={ink(delay + 1.3, 0.8)} {...base} d="M140 126c10-10 20-10 30 0-10 10-20 10-30 0z" />
      <circle className="draw" pathLength={1} style={ink(delay + 1.5, 0.4)} {...base} cx="155" cy="126" r="3" />
      <path className="draw" pathLength={1} style={ink(delay + 1.7, 0.6)} {...base} d="M160 16l6-10M176 26l10-6M146 12l-2-10" />
    </svg>
  )
}

export function Mountains({ delay = 0, dur = 1.6, ...p }: D) {
  return (
    <svg viewBox="0 0 160 80" aria-hidden="true" {...p} className={`ink ${p.className ?? ''}`}>
      <path className="draw" pathLength={1} style={ink(delay, dur)} {...base} d="M4 72l38-44 20 22 26-36 30 40 14-14 24 32z" />
      <path className="draw" pathLength={1} style={ink(delay + 0.8, 0.8)} {...base} d="M80 26l8-12 9 12-6-3-3 5-4-5z" />
      <circle className="draw" pathLength={1} style={ink(delay + 1, 0.6)} {...base} cx="132" cy="16" r="7" />
    </svg>
  )
}

export function Pin({ delay = 0, dur = 1, ...p }: D) {
  return (
    <svg viewBox="0 0 40 52" aria-hidden="true" {...p} className={`ink ${p.className ?? ''}`}>
      <path className="draw" pathLength={1} style={ink(delay, dur)} {...base} d="M20 48C10 34 5 26 5 19a15 15 0 0130 0c0 7-5 15-15 29z" />
      <circle className="draw" pathLength={1} style={ink(delay + 0.6, 0.4)} {...base} cx="20" cy="19" r="5" />
    </svg>
  )
}
