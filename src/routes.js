import { ADDRESS, HOURS_SUMMARY } from './data/products'

// The site's pages, with what search results show for each. Every page gets
// its own HTML file and sitemap entry at build time.
export const PAGES = {
  '/': {
    title: 'Gridley Excavating | Gravel, Topsoil & Mulch in Corning, NY',
    description: 'Gravel, topsoil, and mulch in Corning, NY. We carry everything from driveway stone to screened topsoil. Pickup or delivery.',
  },
  '/products/': {
    title: 'Gravel, Topsoil & Mulch Prices | Gridley Excavating, Corning, NY',
    description: 'Prices for crushed stone, round stone, sand, gravel, topsoil and mulch, by the yard or by the ton, plus delivery charges. Gridley Excavating, Corning, NY.',
  },
  '/hours/': {
    title: 'Hours & Location | Gridley Excavating, Corning, NY',
    description: `Hours, address and map for Gridley Excavating, ${ADDRESS}. ${HOURS_SUMMARY}.`,
  },
}
