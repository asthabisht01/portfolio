// Injects a static snapshot of the first screen into dist/index.html, so the
// page paints before any JavaScript runs. React then takes over the container.
import { readFileSync, writeFileSync, rmSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const { render } = await import(pathToFileURL(path.resolve('dist-ssr/entry-static.js')).href)
const file = path.resolve('dist/index.html')
const html = readFileSync(file, 'utf8')
if (!html.includes('<!--app-->')) throw new Error('placeholder <!--app--> not found in dist/index.html')
let out = html.replace('<!--app-->', render())

// Start the app bundle right after the first frame is painted: the static
// snapshot is already on screen, so the hero never waits on JavaScript.
const tag = out.match(/<script type="module" crossorigin src="([^"]+)"><\/script>/)
if (!tag) throw new Error('module script tag not found')
out = out.replace(
  tag[0],
  `<script>(function(){function go(){var s=document.createElement('script');s.type='module';s.crossOrigin='';s.src='${tag[1]}';document.head.appendChild(s)}requestAnimationFrame(function(){setTimeout(go,0)})})()</script>`,
)
writeFileSync(file, out)
rmSync('dist-ssr', { recursive: true, force: true })
console.log('prerendered first screen into dist/index.html')
