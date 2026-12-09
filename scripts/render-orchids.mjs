// Rasterises the procedural orchids (scripts/orchid-svg.mjs) to transparent
// WebP files in public/. Run: npm run render-orchids
import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'
import { svgDoc, palettes } from './orchid-svg.mjs'

const preview = process.argv[2] // optional folder for PNG previews on cream

const single = (pal, rot = 0) => ({ w: 720, h: 660, items: [{ x: 360, y: 330, s: 1.12, rot, pal }] })
const spray = {
  w: 1400,
  h: 1000,
  items: [
    { type: 'stem', d: 'M150 990C190 720 360 430 640 330C860 250 1080 250 1250 330C1310 360 1350 400 1370 440' },
    { type: 'stem', d: 'M520 392C500 430 470 470 440 520', width: 5 },
    { type: 'stem', d: 'M820 290C820 330 805 360 790 395', width: 5 },
    { type: 'stem', d: 'M1080 268C1095 300 1100 330 1090 370', width: 4.5 },
    { type: 'bud', x: 1250, y: 372, s: 0.9, rot: 120 },
    { type: 'bud', x: 1352, y: 462, s: 0.7, rot: 150 },
    { x: 1090, y: 420, s: 0.72, rot: 14, pal: palettes.blush },
    { x: 790, y: 440, s: 0.9, rot: 6, pal: palettes.orchid },
    { x: 430, y: 580, s: 1.05, rot: -10, pal: palettes.deep },
  ],
}

const jobs = [
  { name: 'orchid-bloom', doc: single(palettes.orchid), q: 0.86 },
  { name: 'orchid-bloom-blur', doc: { ...single(palettes.orchid), blur: [38, 2] }, q: 0.8 },
  { name: 'orchid-bloom-deep', doc: single(palettes.deep, -18), q: 0.86 },
  { name: 'orchid-spray', doc: spray, q: 0.86 },
  { name: 'orchid-spray-blur', doc: { ...spray, blur: [46, 2] }, q: 0.78 },
]

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
const page = await browser.newPage()
for (const j of jobs) {
  const svg = svgDoc(j.doc)
  const out = await page.evaluate(
    async ({ svg, w, h, q, bg }) => {
      const img = new Image()
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
      await img.decode()
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      const x = c.getContext('2d')
      const webp = (() => {
        x.drawImage(img, 0, 0)
        return c.toDataURL('image/webp', q)
      })()
      x.clearRect(0, 0, w, h)
      x.fillStyle = bg
      x.fillRect(0, 0, w, h)
      x.drawImage(img, 0, 0)
      return { webp, png: c.toDataURL('image/png') }
    },
    { svg, w: j.doc.w, h: j.doc.h, q: j.q, bg: '#ECE6DC' },
  )
  const buf = Buffer.from(out.webp.split(',')[1], 'base64')
  writeFileSync(`public/${j.name}.webp`, buf)
  if (preview) writeFileSync(`${preview}/${j.name}.png`, Buffer.from(out.png.split(',')[1], 'base64'))
  console.log(j.name, Math.round(buf.length / 1024) + 'KB')
}
await browser.close()
