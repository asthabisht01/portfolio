// Dev-only: screenshots the running preview for visual review.
import { chromium } from 'playwright-core'
const [, , outDir, mode = 'desktop', theme = 'light', url = 'http://localhost:4173/'] = process.argv
const vp = mode === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 900 }
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, colorScheme: theme, hasTouch: mode === 'mobile', isMobile: mode === 'mobile' })
const page = await ctx.newPage()
const errors = []
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('pageerror', (e) => errors.push(String(e)))
await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(3200)
const H = await page.evaluate(() => document.documentElement.scrollHeight)
let y = 0, i = 0
while (y < H) {
  await page.evaluate((yy) => window.scrollTo(0, yy), y)
  await page.waitForTimeout(1400)
  await page.screenshot({ path: `${outDir}/${mode}-${theme}-${String(i).padStart(2, '0')}.png` })
  y += Math.round(vp.height * 0.9); i++
}
console.log('height', H, 'shots', i, 'errors', JSON.stringify(errors))
await browser.close()
