// Procedural Phalaenopsis orchid, drawn as SVG and rasterised to WebP by
// scripts/render-orchids.mjs. Tweak palettes / layout here and re-run
// `npm run render-orchids`.

export const palettes = {
  orchid: ['#6e0752', '#b0128a', '#e046bf', '#ee7fd2', '#f9bde8'],
  deep: ['#5e0647', '#9c0f78', '#cc2fa8', '#e870c8', '#f7b5e2'],
  blush: ['#9a1a74', '#d03da6', '#ec79cc', '#f6aee0', '#fde0f3'],
}

const f = (n) => Math.round(n * 10) / 10

/** Broad, rounded petal pointing "up" from the flower centre (0,0). */
function petal(len, wid) {
  const w = wid / 2
  return `M0 0C${f(w * 0.2)} ${f(-len * 0.05)} ${f(w * 1.12)} ${f(-len * 0.34)} ${f(w * 1.0)} ${f(-len * 0.66)}C${f(w * 0.9)} ${f(-len * 0.97)} ${f(w * 0.36)} ${f(-len)} 0 ${f(-len)}C${f(-w * 0.36)} ${f(-len)} ${f(-w * 0.9)} ${f(-len * 0.97)} ${f(-w * 1.0)} ${f(-len * 0.66)}C${f(-w * 1.12)} ${f(-len * 0.34)} ${f(-w * 0.2)} ${f(-len * 0.05)} 0 0Z`
}

/** Narrower, slightly pointed sepal. */
function sepal(len, wid) {
  const w = wid / 2
  return `M0 0C${f(w * 0.35)} ${f(-len * 0.08)} ${f(w * 1.08)} ${f(-len * 0.36)} ${f(w * 0.92)} ${f(-len * 0.68)}C${f(w * 0.74)} ${f(-len * 0.93)} ${f(w * 0.22)} ${f(-len * 1.01)} 0 ${f(-len)}C${f(-w * 0.22)} ${f(-len * 1.01)} ${f(-w * 0.74)} ${f(-len * 0.93)} ${f(-w * 0.92)} ${f(-len * 0.68)}C${f(-w * 1.08)} ${f(-len * 0.36)} ${f(-w * 0.35)} ${f(-len * 0.08)} 0 0Z`
}

function veins(len, wid, n, id) {
  let d = ''
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1) - 0.5 // -0.5..0.5
    const x = t * wid * 0.95
    const y = -len * (0.92 - Math.abs(t) * 0.5)
    d += `M0 ${f(-len * 0.04)}Q${f(x * 0.35)} ${f(y * 0.55)} ${f(x)} ${f(y)}`
  }
  return `<path d="${d}" clip-path="url(#${id})" fill="none" stroke="#6d0650" stroke-opacity=".16" stroke-width="1.3" stroke-linecap="round"/>`
}

let uid = 0
/** One bloom centred on (0,0), roughly 400px across at scale 1. */
export function bloom(pal = palettes.orchid, opts = {}) {
  const k = `o${uid++}`
  const [c0, c1, c2, c3, c4] = pal
  const parts = [
    { kind: 'sepal', rot: 146, len: 168, wid: 96 },
    { kind: 'sepal', rot: -146, len: 168, wid: 96 },
    { kind: 'sepal', rot: 0, len: 176, wid: 104 },
    { kind: 'petal', rot: 80, len: 182, wid: 214 },
    { kind: 'petal', rot: -80, len: 182, wid: 214 },
  ]
  const defs = `
    <radialGradient id="${k}g" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="185">
      <stop offset="0" stop-color="${c0}"/><stop offset=".17" stop-color="${c1}"/>
      <stop offset=".45" stop-color="${c2}"/><stop offset=".78" stop-color="${c3}"/>
      <stop offset="1" stop-color="${c4}"/>
    </radialGradient>
    <radialGradient id="${k}sheen" gradientUnits="userSpaceOnUse" cx="-30" cy="-120" r="120">
      <stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${k}lip" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c0}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
    </linearGradient>
    <radialGradient id="${k}side" cx=".5" cy=".75" r=".8">
      <stop offset="0" stop-color="#f6b13c"/><stop offset=".35" stop-color="#fbe3f2"/><stop offset="1" stop-color="${c3}"/>
    </radialGradient>
    <linearGradient id="${k}col" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#f3cfe5"/><stop offset=".45" stop-color="#fffafd"/><stop offset="1" stop-color="#ecc0dc"/>
    </linearGradient>
    <filter id="${k}sh" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="3" stdDeviation="7" flood-color="${c0}" flood-opacity=".45"/>
    </filter>
    ${parts.map((p, i) => `<clipPath id="${k}c${i}"><path d="${p.kind === 'petal' ? petal(p.len, p.wid) : sepal(p.len, p.wid)}"/></clipPath>`).join('')}`

  const body = parts
    .map((p, i) => {
      const d = p.kind === 'petal' ? petal(p.len, p.wid) : sepal(p.len, p.wid)
      return `<g transform="rotate(${p.rot})" filter="url(#${k}sh)">
        <path d="${d}" fill="url(#${k}g)"/>
        <path d="${d}" fill="url(#${k}sheen)" opacity="${p.kind === 'petal' ? 0.8 : 0.5}"/>
        ${veins(p.len, p.wid, p.kind === 'petal' ? 11 : 7, `${k}c${i}`)}
        <path d="${d}" fill="none" stroke="#ffe6f7" stroke-opacity=".35" stroke-width="1.2"/>
      </g>`
    })
    .join('')

  // lip: two erect side lobes, a yellow callus, the mid-lobe with tendrils
  const lip = `
    <g filter="url(#${k}sh)">
      <ellipse cx="-30" cy="30" rx="20" ry="32" transform="rotate(-28 -30 30)" fill="url(#${k}side)"/>
      <ellipse cx="30" cy="30" rx="20" ry="32" transform="rotate(28 30 30)" fill="url(#${k}side)"/>
      <path d="M-30 22l10 18M-24 14l8 20M30 22l-10 18M24 14l-8 20" stroke="#c8243a" stroke-width="2" stroke-linecap="round" opacity=".55"/>
      <path d="M-3 100C-9 113-18 121-31 124M3 100C9 113 18 121 31 124" stroke="${c1}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M-13 40C-35 52-33 84-5 101L0 106L5 101C33 84 35 52 13 40Z" fill="url(#${k}lip)"/>
      <path d="M0 50V96M-8 58Q-14 76-4 94M8 58Q14 76 4 94" stroke="#fbc8ec" stroke-opacity=".35" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <path d="M-15 36C-10 26 10 26 15 36C12 48 -12 48 -15 36Z" fill="#f4b23d"/>
      <path d="M-9 34v8M-3 32v11M3 32v11M9 34v8" stroke="#c4262f" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>
    </g>
    <path d="M0 -16C15 -14 16 14 7 34C4 39-4 39-7 34C-16 14-15 -14 0 -16Z" fill="url(#${k}col)"/>
    <ellipse cx="0" cy="30" rx="6.5" ry="5" fill="#f4e19b"/>`

  const flower = `<g>${body}${lip}</g>`
  return { defs, flower, glow: opts.glow ?? true, k }
}

/** Wrap blooms into a full SVG document, each with a soft pink halo. */
export function svgDoc({ w, h, items, blur = null, halo = 0.55 }) {
  let defs = ''
  let content = ''
  defs += `
    <filter id="halo" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="a"/>
      <feGaussianBlur in="SourceGraphic" stdDeviation="48" result="b"/>
      <feComponentTransfer in="a" result="a2"><feFuncA type="linear" slope="${halo}"/></feComponentTransfer>
      <feComponentTransfer in="b" result="b2"><feFuncA type="linear" slope="${halo * 1.4}"/></feComponentTransfer>
      <feMerge><feMergeNode in="b2"/><feMergeNode in="a2"/></feMerge>
    </filter>
    <filter id="smear" x="-40%" y="-20%" width="180%" height="140%">
      <feGaussianBlur stdDeviation="${blur ? blur.join(' ') : '0'}"/>
    </filter>`
  for (const it of items) {
    if (it.type === 'stem') {
      content += `<path d="${it.d}" fill="none" stroke="#56632c" stroke-width="${it.width ?? 7}" stroke-linecap="round"/>
                  <path d="${it.d}" fill="none" stroke="#8fa152" stroke-opacity=".55" stroke-width="2" stroke-linecap="round" transform="translate(-1.5 -1.5)"/>`
      continue
    }
    if (it.type === 'bud') {
      const id = `bud${uid++}`
      defs += `<radialGradient id="${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fbd2ee"/><stop offset=".55" stop-color="#e477c8"/><stop offset="1" stop-color="#8f5a6a"/></radialGradient>`
      content += `<g transform="translate(${it.x} ${it.y}) rotate(${it.rot ?? 0}) scale(${it.s ?? 1})">
        <path d="M0 -40C22 -30 26 10 0 32C-26 10-22 -30 0 -40Z" fill="url(#${id})"/>
        <path d="M0 -38C6 -20 6 10 0 30" stroke="#b2479a" stroke-opacity=".4" stroke-width="1.5" fill="none"/>
      </g>`
      continue
    }
    const b = bloom(it.pal, it)
    defs += b.defs
    const t = `translate(${it.x} ${it.y}) rotate(${it.rot ?? 0}) scale(${it.sx ?? it.s ?? 1} ${it.s ?? 1})`
    content += `<g transform="${t}" filter="url(#halo)">${b.flower}</g><g transform="${t}">${b.flower}</g>`
  }
  const body = blur ? `<g filter="url(#smear)">${content}</g>` : content
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${body}</svg>`
}
