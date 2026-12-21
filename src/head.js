import { useEffect } from 'react'
import { ADDRESS, HOURS, PHONE_HREF } from './data/products'
import { PAGES } from './routes'

export const SITE_URL = 'https://gridleyexcavatingllc.com'
const IMAGE = `${SITE_URL}/images/og-preview.jpg`

const DAYS = {
  'Monday – Friday': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  Saturday: 'Saturday',
  Sunday: 'Sunday',
}

// '3:00 PM' -> '15:00'
function to24Hour(time) {
  const [, hour, minute, half] = time.match(/^(\d+):(\d\d) (AM|PM)$/)
  return `${String(hour % 12 + (half === 'PM' ? 12 : 0)).padStart(2, '0')}:${minute}`
}

function openingHours({ day, time, closed }) {
  // Opening and closing at midnight is how Google expects "closed all day".
  if (closed) return { '@type': 'OpeningHoursSpecification', dayOfWeek: DAYS[day], opens: '00:00', closes: '00:00' }
  const range = time.match(/^(\d+:\d\d [AP]M) – (\d+:\d\d [AP]M)$/)
  // Leave out a time written some other way rather than guess at it.
  if (!range) return null
  return { '@type': 'OpeningHoursSpecification', dayOfWeek: DAYS[day], opens: to24Hour(range[1]), closes: to24Hour(range[2]) }
}

// schema.org data built from products.js, so it follows the dated switches.
function localBusiness() {
  const [streetAddress, addressLocality, region] = ADDRESS.split(', ')
  const [addressRegion, postalCode] = region.split(' ')
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${SITE_URL}/#business`,
    name: 'Gridley Excavating, LLC',
    url: `${SITE_URL}/`,
    image: IMAGE,
    logo: `${SITE_URL}/images/Logo1.png`,
    telephone: PHONE_HREF.replace('tel:', ''),
    address: { '@type': 'PostalAddress', streetAddress, addressLocality, addressRegion, postalCode, addressCountry: 'US' },
    areaServed: ['Steuben County, NY', 'Chemung County, NY', 'Schuyler County, NY'],
    openingHoursSpecification: HOURS.map(openingHours).filter(Boolean),
  }
}

const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

// The <head> tags that differ per page, as HTML. Used by the build and, as
// visitors move between pages, by useHead.
export function headHtml(path) {
  const page = PAGES[path]
  if (!page) {
    return '<title data-page>Page not found | Gridley Excavating</title><meta data-page name="robots" content="noindex" />'
  }
  const title = escape(page.title)
  const description = escape(page.description)
  const url = SITE_URL + path
  return [
    `<title data-page>${title}</title>`,
    `<meta data-page name="description" content="${description}" />`,
    `<link data-page rel="canonical" href="${url}" />`,
    `<meta data-page property="og:title" content="${title}" />`,
    `<meta data-page property="og:description" content="${description}" />`,
    `<meta data-page property="og:url" content="${url}" />`,
    `<meta data-page property="og:image" content="${IMAGE}" />`,
    '<meta data-page property="og:type" content="website" />',
    `<script data-page type="application/ld+json">${JSON.stringify(localBusiness()).replaceAll('<', '\\u003c')}</script>`,
  ].join('\n    ')
}

export function useHead(pathname) {
  const path = pathname.replace(/\/?$/, '/')
  useEffect(() => {
    document.head.querySelectorAll('[data-page]').forEach(el => el.remove())
    document.head.insertAdjacentHTML('beforeend', headHtml(path))
  }, [path])
}
