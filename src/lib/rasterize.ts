/**
 * A small DOM → canvas painter, just enough for our own cards: background
 * colours, rounded corners, borders, the .paper-lines and .marker styles,
 * inline SVG icons and text (measured word by word with Ranges, so the canvas
 * copy lines up with the live DOM to the pixel).
 *
 * Elements with `data-rot="14"` are measured un-rotated and painted rotated.
 * Elements with `data-raster="skip"` are left out.
 */
type Op = (ctx: CanvasRenderingContext2D) => void

const transparent = (c: string) => !c || c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c)

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  r = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

const hasLetterSpacing = typeof CanvasRenderingContext2D !== 'undefined' && 'letterSpacing' in CanvasRenderingContext2D.prototype

export async function rasterize(root: HTMLElement, scale: number): Promise<HTMLCanvasElement> {
  await document.fonts?.ready
  const origin = root.getBoundingClientRect()
  const ox = origin.left
  const oy = origin.top
  const W = origin.width
  const H = origin.height

  const ops: Op[] = []
  const pending: Promise<unknown>[] = []

  // Measure rotated bits in their own frame.
  const restore: (() => void)[] = []
  root.querySelectorAll<HTMLElement>('[data-rot]').forEach((el) => {
    const prev = el.getAttribute('style')
    el.style.transition = 'none'
    el.style.transform = 'none'
    el.style.rotate = 'none'
    el.style.scale = 'none'
    restore.push(() => (prev === null ? el.removeAttribute('style') : el.setAttribute('style', prev)))
  })

  const range = document.createRange()

  const text = (node: Text, cs: CSSStyleDeclaration) => {
    const data = node.data
    if (!data.trim()) return
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
    const color = cs.color
    const ls = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing
    const upper = cs.textTransform === 'uppercase'
    const re = /\S+/g
    let m: RegExpExecArray | null
    const draw = (str: string, r: DOMRect) => {
      const s = upper ? str.toUpperCase() : str
      const x = r.left - ox
      const y = r.top - oy
      const h = r.height
      ops.push((ctx) => {
        ctx.font = font
        ctx.fillStyle = color
        if (hasLetterSpacing) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = ls
        ctx.textBaseline = 'alphabetic'
        const mt = ctx.measureText(s)
        const asc = mt.fontBoundingBoxAscent ?? h * 0.8
        const desc = mt.fontBoundingBoxDescent ?? h * 0.2
        // centre the font box in the range box (they match, but be safe)
        ctx.fillText(s, x, y + (h - (asc + desc)) / 2 + asc)
      })
    }
    while ((m = re.exec(data))) {
      range.setStart(node, m.index)
      range.setEnd(node, m.index + m[0].length)
      const rects = range.getClientRects()
      if (!rects.length) continue
      if (rects.length === 1) {
        draw(m[0], rects[0])
        continue
      }
      // a word broken across lines: go letter by letter
      for (let k = 0; k < m[0].length; k++) {
        range.setStart(node, m.index + k)
        range.setEnd(node, m.index + k + 1)
        const r = range.getClientRects()[0]
        if (r) draw(m[0][k], r)
      }
    }
  }

  const svg = (el: SVGSVGElement, cs: CSSStyleDeclaration, r: DOMRect) => {
    const clone = el.cloneNode(true) as SVGSVGElement
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    clone.setAttribute('width', String(r.width))
    clone.setAttribute('height', String(r.height))
    clone.removeAttribute('class')
    clone.setAttribute('style', `color:${cs.color}`)
    const img = new Image()
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone))
    pending.push(img.decode().catch(() => undefined))
    const x = r.left - ox
    const y = r.top - oy
    ops.push((ctx) => {
      try {
        ctx.drawImage(img, x, y, r.width, r.height)
      } catch {
        /* image failed: skip the icon */
      }
    })
  }

  const walk = (el: Element) => {
    const cs = getComputedStyle(el)
    if (cs.display === 'none' || cs.visibility === 'hidden') return
    if (el instanceof HTMLElement && el.dataset.raster === 'skip') return
    const r = el.getBoundingClientRect()
    const x = r.left - ox
    const y = r.top - oy
    const w = r.width
    const h = r.height
    const rot = el instanceof HTMLElement && el.dataset.rot ? (parseFloat(el.dataset.rot) * Math.PI) / 180 : 0
    if (rot) {
      ops.push((ctx) => {
        ctx.save()
        ctx.translate(x + w / 2, y + h / 2)
        ctx.rotate(rot)
        ctx.translate(-(x + w / 2), -(y + h / 2))
      })
    }

    const radius = parseFloat(cs.borderTopLeftRadius) || 0
    if (!transparent(cs.backgroundColor)) {
      const bg = cs.backgroundColor
      ops.push((ctx) => {
        ctx.fillStyle = bg
        rr(ctx, x, y, w, h, radius)
        ctx.fill()
      })
    }
    if (el.classList.contains('paper-lines')) {
      const line = getComputedStyle(el).getPropertyValue('--line').trim() || 'rgba(0,0,0,.1)'
      const step = 2.15 * parseFloat(getComputedStyle(document.documentElement).fontSize)
      ops.push((ctx) => {
        ctx.save()
        ctx.globalAlpha = 0.55
        ctx.fillStyle = line
        for (let yy = step; yy < h; yy += step) ctx.fillRect(x, y + yy, w, 1)
        ctx.restore()
      })
    }
    if (el.classList.contains('marker')) {
      const c = getComputedStyle(el).getPropertyValue('--accent-2').trim() || '#ff6b5b'
      Array.from(el.getClientRects()).forEach((q) => {
        const mx = q.left - ox
        const my = q.top - oy + q.height * 0.334
        ops.push((ctx) => {
          ctx.save()
          ctx.globalAlpha = 0.28
          ctx.fillStyle = c
          rr(ctx, mx, my, q.width, q.height * 0.62, 3)
          ctx.fill()
          ctx.restore()
        })
      })
    }
    const bw = parseFloat(cs.borderTopWidth) || 0
    if (bw > 0 && cs.borderTopStyle !== 'none' && !transparent(cs.borderTopColor)) {
      const bc = cs.borderTopColor
      const double = cs.borderTopStyle === 'double'
      ops.push((ctx) => {
        ctx.strokeStyle = bc
        if (double) {
          const t = bw / 3
          ctx.lineWidth = t
          rr(ctx, x + t / 2, y + t / 2, w - t, h - t, radius - t / 2)
          ctx.stroke()
          rr(ctx, x + bw - t / 2, y + bw - t / 2, w - 2 * bw + t, h - 2 * bw + t, radius - bw)
          ctx.stroke()
        } else {
          ctx.lineWidth = bw
          rr(ctx, x + bw / 2, y + bw / 2, w - bw, h - bw, radius - bw / 2)
          ctx.stroke()
        }
      })
    }

    if (el instanceof SVGSVGElement) {
      svg(el, cs, r)
    } else {
      el.childNodes.forEach((n) => {
        if (n.nodeType === Node.TEXT_NODE) text(n as Text, cs)
        else if (n.nodeType === Node.ELEMENT_NODE) walk(n as Element)
      })
    }
    if (rot) ops.push((ctx) => ctx.restore())
  }

  const rootRadius = parseFloat(getComputedStyle(root).borderTopLeftRadius) || 0
  walk(root)
  restore.forEach((f) => f())
  await Promise.all(pending)

  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(W * scale))
  canvas.height = Math.max(1, Math.round(H * scale))
  const ctx = canvas.getContext('2d')!
  ctx.scale(canvas.width / W, canvas.height / H)
  rr(ctx, 0, 0, W, H, rootRadius)
  ctx.clip()
  ops.forEach((op) => op(ctx))
  return canvas
}
