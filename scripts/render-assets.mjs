// Renders public/og-image.png and public/apple-touch-icon.png with local Chrome.
import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
const chrome = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const browser = await chromium.launch({ executablePath: chrome })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.goto(pathToFileURL(path.resolve('scripts/og.html')).href)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: 'public/og-image.png' })
await page.setViewportSize({ width: 180, height: 180 })
await page.goto(pathToFileURL(path.resolve('scripts/icon.html')).href)
await page.screenshot({ path: 'public/apple-touch-icon.png' })
await browser.close()
console.log('rendered')
