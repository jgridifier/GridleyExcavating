// Writes one HTML file per page into dist/, with the page's content in it, so
// every address works on GitHub Pages directly and search engines get real
// pages. Runs after `vite build`.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createServer } from 'vite'

const dist = path.join(import.meta.dirname, '../dist')
const template = await readFile(path.join(dist, 'index.html'), 'utf8')
const root = '<div id="root"></div>'
if (!template.includes(root)) throw new Error(`dist/index.html has no ${root}`)

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
try {
  const { render } = await vite.ssrLoadModule('/src/entry-server.jsx')
  const { ROUTES } = await vite.ssrLoadModule('/src/routes.js')

  // GitHub Pages serves 404.html for any address that doesn't exist.
  const pages = [...ROUTES.map(route => [route, `${route}index.html`]), ['/404', '404.html']]
  for (const [route, file] of pages) {
    const out = path.join(dist, file)
    await mkdir(path.dirname(out), { recursive: true })
    await writeFile(out, template.replace(root, () => `<div id="root">${render(route)}</div>`))
  }
  console.log(`prerender: ${pages.map(([, file]) => file).join(', ')}`)
} finally {
  await vite.close()
}
