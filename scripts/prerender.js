// Writes one HTML file per page into dist/, with the page's content in it, so
// every address works on GitHub Pages directly and search engines get real
// pages. Also writes the sitemap and price sheets. Runs after `vite build`.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createServer } from 'vite'
import { writePriceSheets } from './priceSheets.js'

const dist = path.join(import.meta.dirname, '../dist')
const template = await readFile(path.join(dist, 'index.html'), 'utf8')
const root = '<div id="root"></div>'
const head = '<!--head-->'
for (const slot of [root, head]) {
  if (!template.includes(slot)) throw new Error(`dist/index.html has no ${slot}`)
}

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
try {
  const { render } = await vite.ssrLoadModule('/src/entry-server.jsx')
  const { headHtml, SITE_URL } = await vite.ssrLoadModule('/src/head.js')
  const { PAGES } = await vite.ssrLoadModule('/src/routes.js')
  const routes = Object.keys(PAGES)

  // GitHub Pages serves 404.html for any address that doesn't exist.
  const pages = [...routes.map(route => [route, `${route}index.html`]), ['/404', '404.html']]
  for (const [route, file] of pages) {
    const out = path.join(dist, file)
    await mkdir(path.dirname(out), { recursive: true })
    await writeFile(out, template
      .replace(head, () => headHtml(route))
      .replace(root, () => `<div id="root">${render(route)}</div>`))
  }

  await writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(route => `  <url><loc>${SITE_URL}${route}</loc></url>`).join('\n')}
</urlset>
`)
  await writePriceSheets(await vite.ssrLoadModule('/src/data/products.js'), dist)
  console.log(`prerender: ${pages.map(([, file]) => file).join(', ')}, sitemap.xml, price sheets`)
} finally {
  await vite.close()
}
