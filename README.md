# Gridley Excavating

Website for Gridley Excavating, LLC — a gravel pit and material supplier based in Corning, NY. Sells gravel, topsoil, and mulch with pickup and delivery throughout Steuben, Chemung, and Schuyler Counties.

Live site: https://jgridifier.github.io/GridleyExcavating/

## Stack

- **React 19** with Vite 8
- **Framer Motion** for scroll animations and page transitions
- **Tailwind CSS v4** with `@theme` directive
- **React Router** with real URLs, prerendered to one HTML file per page
- **Bun** as package manager (installed via Homebrew)

## Pages

| Route | Page |
|---|---|
| `/` | Home — hero, stats, product category cards, delivery section, gallery, contact strip |
| `/products/` | Products & Pricing — gravel, topsoil, mulch, delivery charges |
| `/hours/` | Hours & Location — hours, address, map embed |

To add a page, add its route in `src/App.jsx` and its address, title and description in `src/routes.js`. The build then writes an HTML file and a sitemap entry for it. Old `/#/products` style links redirect to the matching page (see `index.html`).

## Search

`src/head.js` writes each page's title, description, canonical address, link preview tags and schema.org business data. The phone, address and hours in it come from `src/data/products.js`. `robots.txt` is in `public/`.

## Dev

```bash
bun install
bun run dev
```

> Note: Vite and gh-pages CLIs are invoked directly (e.g. `bun node_modules/vite/bin/vite.js`) to work around a Node shebang issue when Node is not installed system-wide.

## Build & Deploy

```bash
bun run build
bun run deploy
```

The built HTML holds the prices and hours as of the build date. Browsers always show the current ones, but redeploy after a dated switch in `products.js`, because the downloadable price sheets and what search engines see are made at build time.

Deploys to the `gh-pages` branch. GitHub Pages serves from that branch at the live URL above.

## Images

Original photos live in `photos/` and are never deployed. `scripts/photos.js` makes WebP copies at five widths in `public/photos/`, and `<Photo file="IMG_1382.jpg" />` lets the browser pick the smallest one that looks sharp.

To add a photo:

1. Put the original (JPEG, any size) in `photos/`.
2. Use its filename in `src/`, for example in `GALLERY_IMAGES` or a product's `img`.

`bun run dev` and `bun run build` make the web copies of any new or changed photo. Run `bun run photos` to do it while the dev server is already running. The build stops with an error if `src/` names a photo that isn't in `photos/`.

The logo, favicon and link-preview image are in `public/images/`.

## Data

All products, pricing, hours, and gallery images are defined in `src/data/products.js`. Update prices there — no need to touch the page components.
