import { useEffect, useRef, useState, type ReactNode } from 'react'
import { rasterize } from '../lib/rasterize'
import { isFinePointer, prefersReducedMotion } from '../lib/motion'

/* ============================================================================
   A silk sheet hung from a rod. The card is painted onto a cloth mesh
   (verlet particles + distance constraints, drawn with WebGL and a silky
   sheen). Brush it with the cursor and it ripples; grab it and it pulls
   like fabric. Once it settles, the real HTML card swaps back in, so text
   stays crisp and the links stay clickable.
   ========================================================================== */

const F = 1800 // camera focal length, px

const VS = `
attribute vec3 aP; attribute vec3 aN; attribute vec2 aUV;
uniform vec2 uRes;
varying vec2 vUV; varying vec3 vN;
void main(){
  vUV = aUV; vN = aN;
  vec2 c = aP.xy / uRes * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, -aP.z / 4000.0, 1.0);
}`
const FS = `
precision mediump float;
uniform sampler2D uTex; uniform vec3 uBack; uniform vec3 uL;
varying vec2 vUV; varying vec3 vN;
void main(){
  vec4 t = texture2D(uTex, vUV);
  vec3 n = normalize(vN);
  vec3 base = t.rgb;
  if (!gl_FrontFacing) { n = -n; base = uBack * t.a * 0.92; }
  float d = max(dot(n, uL), 0.0) / uL.z;
  float shade = mix(1.0, d, 0.9);
  vec3 h = normalize(uL + vec3(0.0, 0.0, 1.0));
  float s = max(pow(max(dot(n, h), 0.0), 28.0) - pow(h.z, 28.0), 0.0);
  float sheen = pow(1.0 - clamp(n.z, 0.0, 1.0), 1.5);
  vec3 col = base * shade + vec3(1.0, 0.97, 0.93) * (s * 0.55 + sheen * 0.22) * t.a;
  gl_FragColor = vec4(col, t.a);
}`

type Geo = { w: number; h: number; mx: number; mt: number; mb: number }

class Cloth {
  gl: WebGLRenderingContext
  prog: WebGLProgram
  buf: WebGLBuffer
  tex: WebGLTexture
  cols: number
  rows: number
  n: number
  x: Float32Array
  y: Float32Array
  z: Float32Array
  px: Float32Array
  py: Float32Array
  pz: Float32Array
  rx: Float32Array
  ry: Float32Array
  ca: Uint16Array
  cb: Uint16Array
  cr: Float32Array
  cs: Float32Array
  verts: Float32Array
  idx: number
  grab = -1
  extra: WebGLBuffer[] = []
  tx = 0
  ty = 0
  cw: number
  ch: number
  ox: number
  oy: number
  constructor(
    public canvas: HTMLCanvasElement,
    public g: Geo,
    dpr: number,
  ) {
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: true, depth: true })
    if (!gl) throw new Error('no webgl')
    this.gl = gl
    this.cw = Math.round(g.w) + 2 * g.mx
    this.ch = Math.round(g.h) + g.mt + g.mb
    canvas.style.width = `${this.cw}px`
    canvas.style.height = `${this.ch}px`
    canvas.width = Math.round(this.cw * dpr)
    canvas.height = Math.round(this.ch * dpr)
    this.ox = this.cw / 2
    this.oy = g.mt + g.h * 0.35

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader')
      return s
    }
    const p = gl.createProgram()!
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS))
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS))
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link')
    this.prog = p
    gl.useProgram(p)

    // particle grid
    const cols = (this.cols = Math.max(14, Math.min(30, Math.round(g.w / 32))))
    const rows = (this.rows = Math.max(10, Math.min(28, Math.round(g.h / 32))))
    const n = (this.n = cols * rows)
    const mk = () => new Float32Array(n)
    this.x = mk()
    this.y = mk()
    this.z = mk()
    this.px = mk()
    this.py = mk()
    this.pz = mk()
    this.rx = mk()
    this.ry = mk()
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i
        this.rx[k] = this.x[k] = this.px[k] = g.mx + (i / (cols - 1)) * g.w
        this.ry[k] = this.y[k] = this.py[k] = g.mt + (j / (rows - 1)) * g.h
      }

    // constraints: structural, shear, bend
    const A: number[] = []
    const B: number[] = []
    const S: number[] = []
    const add = (a: number, b: number, s: number) => (A.push(a), B.push(b), S.push(s))
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i
        if (i < cols - 1) add(k, k + 1, 1)
        if (j < rows - 1) add(k, k + cols, 1)
        if (i < cols - 1 && j < rows - 1) {
          add(k, k + cols + 1, 0.35)
          add(k + 1, k + cols, 0.35)
        }
        if (i < cols - 2) add(k, k + 2, 0.12)
        if (j < rows - 2) add(k, k + 2 * cols, 0.12)
      }
    this.ca = Uint16Array.from(A)
    this.cb = Uint16Array.from(B)
    this.cs = Float32Array.from(S)
    this.cr = new Float32Array(A.length)
    for (let c = 0; c < A.length; c++) this.cr[c] = Math.hypot(this.rx[A[c]] - this.rx[B[c]], this.ry[A[c]] - this.ry[B[c]])

    // buffers
    const uv = new Float32Array(n * 2)
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        uv[(j * cols + i) * 2] = i / (cols - 1)
        uv[(j * cols + i) * 2 + 1] = j / (rows - 1)
      }
    const ind: number[] = []
    for (let j = 0; j < rows - 1; j++)
      for (let i = 0; i < cols - 1; i++) {
        const a = j * cols + i
        ind.push(a, a + 1, a + cols, a + 1, a + cols + 1, a + cols)
      }
    this.idx = ind.length
    const ib = gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ind), gl.STATIC_DRAW)
    const ub = gl.createBuffer()
    this.extra = [ib!, ub!]
    gl.bindBuffer(gl.ARRAY_BUFFER, ub)
    gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW)
    const aUV = gl.getAttribLocation(p, 'aUV')
    gl.enableVertexAttribArray(aUV)
    gl.vertexAttribPointer(aUV, 2, gl.FLOAT, false, 0, 0)

    this.verts = new Float32Array(n * 6)
    this.buf = gl.createBuffer()!
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf)
    gl.bufferData(gl.ARRAY_BUFFER, this.verts, gl.DYNAMIC_DRAW)
    const aP = gl.getAttribLocation(p, 'aP')
    const aN = gl.getAttribLocation(p, 'aN')
    gl.enableVertexAttribArray(aP)
    gl.enableVertexAttribArray(aN)
    gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 24, 0)
    gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 24, 12)

    this.tex = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, this.tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

    gl.uniform2f(gl.getUniformLocation(p, 'uRes'), this.cw, this.ch)
    const L = [-0.38, -0.52, 0.76]
    const ll = Math.hypot(...L)
    gl.uniform3f(gl.getUniformLocation(p, 'uL'), L[0] / ll, L[1] / ll, L[2] / ll)
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LEQUAL)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.frontFace(gl.CW)
    gl.viewport(0, 0, canvas.width, canvas.height)
  }

  setTexture(src: HTMLCanvasElement, back: [number, number, number]) {
    const gl = this.gl
    gl.bindTexture(gl.TEXTURE_2D, this.tex)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src)
    gl.uniform3f(gl.getUniformLocation(this.prog, 'uBack'), back[0], back[1], back[2])
  }

  /** Lift the whole sheet toward the viewer, hinged on the rod. */
  tilt(deg: number) {
    const a = (deg * Math.PI) / 180
    for (let k = 0; k < this.n; k++) {
      const d = this.ry[k] - this.g.mt
      this.x[k] = this.px[k] = this.rx[k]
      this.y[k] = this.py[k] = this.g.mt + d * Math.cos(a)
      this.z[k] = this.pz[k] = d * Math.sin(a)
    }
  }

  step() {
    const { n, cols, x, y, z, px, py, pz, rx, ry } = this
    const damp = 0.972
    const k = 0.014
    for (let i = cols; i < n; i++) {
      if (i === this.grab) continue
      const vx = (x[i] - px[i]) * damp
      const vy = (y[i] - py[i]) * damp
      const vz = (z[i] - pz[i]) * damp
      px[i] = x[i]
      py[i] = y[i]
      pz[i] = z[i]
      x[i] += vx + (rx[i] - x[i]) * k
      y[i] += vy + (ry[i] - y[i]) * k
      z[i] += vz - z[i] * k * 1.4
    }
    if (this.grab >= 0) {
      const gi = this.grab
      x[gi] += (this.tx - x[gi]) * 0.45
      y[gi] += (this.ty - y[gi]) * 0.45
      z[gi] += (60 - z[gi]) * 0.2
    }
    const { ca, cb, cr, cs } = this
    const m = ca.length
    for (let it = 0; it < 7; it++) {
      for (let c = 0; c < m; c++) {
        const a = ca[c]
        const b = cb[c]
        const wa = a < cols || a === this.grab ? 0 : 1
        const wb = b < cols || b === this.grab ? 0 : 1
        const ws = wa + wb
        if (!ws) continue
        const dx = x[b] - x[a]
        const dy = y[b] - y[a]
        const dz = z[b] - z[a]
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6
        const f = ((d - cr[c]) / d) * cs[c] / ws
        x[a] += dx * f * wa
        y[a] += dy * f * wa
        z[a] += dz * f * wa
        x[b] -= dx * f * wb
        y[b] -= dy * f * wb
        z[b] -= dz * f * wb
      }
    }
  }

  /** How far the sheet is from rest (px), for sleeping. */
  energy() {
    let e = 0
    for (let i = 0; i < this.n; i++) {
      e = Math.max(e, Math.abs(this.x[i] - this.rx[i]) + Math.abs(this.y[i] - this.ry[i]) + Math.abs(this.z[i]) + Math.abs(this.x[i] - this.px[i]) * 4 + Math.abs(this.y[i] - this.py[i]) * 4)
    }
    return e
  }

  settle() {
    this.x.set(this.rx)
    this.px.set(this.rx)
    this.y.set(this.ry)
    this.py.set(this.ry)
    this.z.fill(0)
    this.pz.fill(0)
  }

  project(k: number) {
    const s = F / (F - this.z[k])
    return [this.ox + (this.x[k] - this.ox) * s, this.oy + (this.y[k] - this.oy) * s]
  }

  nearest(lx: number, ly: number) {
    let best = -1
    let bd = Infinity
    for (let k = this.cols; k < this.n; k++) {
      const [X, Y] = this.project(k)
      const d = (X - lx) ** 2 + (Y - ly) ** 2
      if (d < bd) {
        bd = d
        best = k
      }
    }
    return best
  }

  brush(lx: number, ly: number, vx: number, vy: number) {
    const R = 120
    const sp = Math.min(70, Math.hypot(vx, vy))
    for (let k = this.cols; k < this.n; k++) {
      const d = Math.hypot(this.x[k] - lx, this.y[k] - ly)
      if (d > R) continue
      const f = (1 - d / R) ** 2
      this.x[k] += vx * f * 0.3
      this.y[k] += vy * f * 0.3
      this.z[k] += sp * f * 0.55
    }
  }

  render() {
    const { gl, cols, rows, x, y, z, verts } = this
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i
        const s = F / (F - z[k])
        const o = k * 6
        verts[o] = this.ox + (x[k] - this.ox) * s
        verts[o + 1] = this.oy + (y[k] - this.oy) * s
        verts[o + 2] = z[k]
        const l = i > 0 ? k - 1 : k
        const r = i < cols - 1 ? k + 1 : k
        const u = j > 0 ? k - cols : k
        const d = j < rows - 1 ? k + cols : k
        const ax = x[r] - x[l]
        const ay = y[r] - y[l]
        const az = z[r] - z[l]
        const bx = x[d] - x[u]
        const by = y[d] - y[u]
        const bz = z[d] - z[u]
        // n = a × b, so a flat sheet faces +z (the viewer)
        let nx = ay * bz - az * by
        let ny = az * bx - ax * bz
        let nz = ax * by - ay * bx
        const nl = Math.hypot(nx, ny, nz) || 1
        nx /= nl
        ny /= nl
        nz /= nl
        verts[o + 3] = nx
        verts[o + 4] = ny
        verts[o + 5] = nz
      }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, verts)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.drawElements(gl.TRIANGLES, this.idx, gl.UNSIGNED_SHORT, 0)
  }

  /** Free GPU objects but keep the context (a rebuild reuses it). */
  dispose() {
    const gl = this.gl
    gl.deleteProgram(this.prog)
    gl.deleteBuffer(this.buf)
    gl.deleteTexture(this.tex)
    this.extra.forEach((b) => gl.deleteBuffer(b))
  }

  destroy() {
    this.dispose()
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}

const canSilk = () => typeof window !== 'undefined' && 'WebGLRenderingContext' in window && !prefersReducedMotion()

const parseRGB = (c: string): [number, number, number] => {
  const m = c.match(/[\d.]+/g)?.map(Number) ?? [244, 237, 224]
  return [m[0] / 255, m[1] / 255, m[2] / 255]
}

type Props = { children: ReactNode; className?: string }

export function SilkSheet({ children, className = '' }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const cvs = useRef<HTMLCanvasElement>(null)
  // wait: hidden until it drops in · cloth: canvas showing · rest: real HTML showing
  const [mode, setMode] = useState<'html' | 'wait' | 'cloth' | 'rest'>(() => (canSilk() ? 'wait' : 'html'))

  useEffect(() => {
    if (mode !== 'wait') return
    const w = wrap.current!
    const sh = sheet.current!
    const canvas = cvs.current!
    const card = sh.firstElementChild as HTMLElement
    let cloth: Cloth | null = null
    let raf = 0
    let last = 0
    let alive = true
    let entered = false
    let wantEnter = false
    let onScreen = true
    let showing: 'cloth' | 'rest' | 'wait' = 'wait'

    const show = (m: 'cloth' | 'rest') => {
      if (showing === m) return
      showing = m
      setMode(m)
    }

    const fail = () => {
      alive = false
      setMode('html')
    }

    const build = async () => {
      try {
        const r = card.getBoundingClientRect()
        const mobile = window.innerWidth < 768
        const g: Geo = { w: r.width, h: r.height, mx: mobile ? 40 : 170, mt: 30, mb: mobile ? 60 : 220 }
        const dpr = Math.min(window.devicePixelRatio || 1, 2)
        const img = await rasterize(card, dpr)
        if (!alive) return
        cloth?.dispose()
        cloth = new Cloth(canvas, g, dpr)
        canvas.style.left = `${-g.mx}px`
        canvas.style.top = `${-g.mt}px`
        cloth.setTexture(img, parseRGB(getComputedStyle(card).backgroundColor))
        cloth.render()
        if (wantEnter && !entered) enter()
      } catch (err) {
        console.warn('silk sheet off:', err)
        fail()
      }
    }

    const loop = (t: number) => {
      raf = 0
      if (!cloth || !alive) return
      const steps = last ? Math.min(3, Math.max(1, Math.round((t - last) / 16.7))) : 1
      last = t
      for (let s = 0; s < steps; s++) cloth.step()
      cloth.render()
      if (cloth.grab < 0 && cloth.energy() < 0.12) {
        cloth.settle()
        cloth.render()
        last = 0
        show('rest')
        return
      }
      if (onScreen) raf = requestAnimationFrame(loop)
    }
    const wake = () => {
      if (!cloth || !entered) return false
      show('cloth')
      if (!raf && onScreen) raf = requestAnimationFrame(loop)
      return true
    }

    const enter = () => {
      if (!cloth || entered) return
      entered = true
      cloth.tilt(52)
      // a little sideways twist so it doesn't fall perfectly straight
      for (let k = cloth.cols; k < cloth.n; k++) cloth.px[k] -= ((cloth.ry[k] - 30) / cloth.g.h) * 2.2
      cloth.render()
      wake()
    }

    const prep = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          prep.disconnect()
          const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
          if (w.requestIdleCallback) w.requestIdleCallback(build, { timeout: 600 })
          else setTimeout(build, 60)
        }
      },
      { rootMargin: '200px 0px' },
    )
    const trigger = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          trigger.disconnect()
          wantEnter = true
          enter()
        }
      },
      { threshold: 0.3 },
    )
    const visible = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      if (onScreen && showing === 'cloth' && !raf) raf = requestAnimationFrame(loop)
    })
    prep.observe(w)
    trigger.observe(w)
    visible.observe(w)

    // ----- pointer -----
    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      return [e.clientX - r.left, e.clientY - r.top]
    }
    let lx = 0
    let ly = 0
    let has = false
    const onMove = (e: PointerEvent) => {
      if (!cloth || !entered || e.pointerType !== 'mouse') return
      const [x, y] = local(e)
      if (cloth.grab >= 0) {
        cloth.tx = Math.max(10, Math.min(cloth.cw - 10, x))
        cloth.ty = Math.max(cloth.g.mt + 10, Math.min(cloth.ch - 10, y))
      } else if (has) {
        const vx = x - lx
        const vy = y - ly
        const onLink = (e.target as HTMLElement).closest?.('a, button')
        if (!onLink && Math.hypot(vx, vy) > 7) {
          cloth.brush(x, y, vx, vy)
          wake()
        }
      }
      lx = x
      ly = y
      has = true
    }
    const onLeave = () => (has = false)
    const onDown = (e: PointerEvent) => {
      if (!cloth || !entered) return
      if ((e.target as HTMLElement).closest('a, button')) return
      const [x, y] = local(e)
      if (e.pointerType !== 'mouse') {
        // touch: a tap sends a ripple through the silk
        cloth.brush(x, y, 0, 26)
        cloth.brush(x, y, 0, 26)
        wake()
        return
      }
      e.preventDefault()
      cloth.grab = cloth.nearest(x, y)
      cloth.tx = x
      cloth.ty = y
      w.classList.add('is-grabbing')
      wake()
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp, { once: true })
    }
    const onUp = () => {
      if (cloth) cloth.grab = -1
      w.classList.remove('is-grabbing')
      window.removeEventListener('pointermove', onMove)
    }
    w.addEventListener('pointermove', onMove)
    w.addEventListener('pointerleave', onLeave)
    w.addEventListener('pointerdown', onDown)

    // Keyboard users get the plain card while focus is inside it.
    const onFocus = () => {
      if (showing === 'cloth' && cloth) {
        cloth.grab = -1
        cloth.settle()
        cloth.render()
        show('rest')
      }
    }
    w.addEventListener('focusin', onFocus)

    // Re-paint the texture when the theme flips; rebuild on resize.
    const isDark = () => document.documentElement.classList.contains('dark')
    let dark = isDark()
    const retexture = async () => {
      try {
        const img = await rasterize(card, Math.min(window.devicePixelRatio || 1, 2))
        if (alive && cloth) cloth.setTexture(img, parseRGB(getComputedStyle(card).backgroundColor))
      } catch {
        /* keep the old texture */
      }
    }
    const mo = new MutationObserver(() => {
      if (isDark() === dark) return
      dark = isDark()
      if (cloth) retexture()
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    let size = card.getBoundingClientRect().width
    let rt = 0
    const ro = new ResizeObserver(() => {
      const nw = card.getBoundingClientRect().width
      if (Math.abs(nw - size) < 1 || !cloth) return
      size = nw
      clearTimeout(rt)
      rt = window.setTimeout(build, 200)
    })
    ro.observe(card)

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      prep.disconnect()
      trigger.disconnect()
      visible.disconnect()
      mo.disconnect()
      ro.disconnect()
      clearTimeout(rt)
      w.removeEventListener('pointermove', onMove)
      w.removeEventListener('pointerleave', onLeave)
      w.removeEventListener('pointerdown', onDown)
      w.removeEventListener('focusin', onFocus)
      window.removeEventListener('pointermove', onMove)
      cloth?.destroy()
    }
    // run once; mode changes are driven from inside
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const silk = mode !== 'html'
  return (
    <div ref={wrap} className={`silk relative ${className}`} data-cursor={silk && isFinePointer() ? 'pull' : undefined}>
      <div ref={sheet} className={`relative ${mode === 'cloth' || mode === 'wait' ? 'opacity-0' : 'opacity-100'}`}>
        {children}
      </div>
      {silk && (
        <canvas
          ref={cvs}
          aria-hidden="true"
          className={`pointer-events-none absolute z-10 [filter:drop-shadow(0_34px_34px_rgb(0_0_0/0.42))] ${mode === 'cloth' ? 'visible' : 'invisible'}`}
        />
      )}
    </div>
  )
}
