// Writes the downloadable retail and contractor price sheets from the prices
// in products.js, as real text that can be searched, copied and read aloud.
// Runs as part of the build (see prerender.js).
import { createWriteStream } from 'node:fs'
import path from 'node:path'
import { finished } from 'node:stream/promises'
import PDFDocument from 'pdfkit'

const INK = '#1f1f1f'
const RED = '#a51c1c'
const RULE = '#999999'
const MARGIN = 54

function sheets(data) {
  const retail = data.PRICING_TIERS.find(t => t.key === 'retail')
  const contractor = data.PRICING_TIERS.find(t => t.key === 'contractor')
  return [
    {
      file: data.RETAIL_PRICE_SHEET_PDF,
      tier: retail,
      unit: 'Everything per yard',
      groups: [
        ['Soil', data.RETAIL_SOIL],
        ['Mulch', data.RETAIL_MULCH],
        ['Crushed Stone', data.RETAIL_CRUSHED_STONE],
        ['Round Stone', data.RETAIL_ROUND_STONE],
        ['Sand & Gravel', data.RETAIL_SAND_GRAVEL],
        ['Specialty', data.RETAIL_SPECIALTY],
      ],
    },
    {
      file: data.CONTRACTOR_PRICE_SHEET_PDF,
      tier: contractor,
      unit: 'Everything per ton',
      groups: [
        ['Crushed Stone', data.CONTRACTOR_CRUSHED_STONE],
        ['Round Stone', data.CONTRACTOR_ROUND_STONE],
        ['Sand & Gravel', data.CONTRACTOR_SAND_GRAVEL],
        ['Specialty', data.CONTRACTOR_SPECIALTY],
      ],
    },
  ]
}

async function writeSheet({ file, tier, unit, groups }, data, dir) {
  const doc = new PDFDocument({
    size: 'LETTER',
    margin: MARGIN,
    lang: 'en-US',
    info: { Title: `Gridley Gravel ${tier.label.toLowerCase()} price list`, Author: 'Gridley Excavating, LLC' },
  })
  const out = createWriteStream(path.join(dir, file))
  doc.pipe(out)

  const width = doc.page.width - MARGIN * 2
  const line = (text, font, size, color = INK) =>
    doc.font(font).fontSize(size).fillColor(color).text(text, MARGIN, doc.y, { width, align: 'center' })

  line('GRIDLEY GRAVEL', 'Helvetica-Bold', 26)
  line(`${data.ADDRESS}  ·  ${data.PHONE}`, 'Helvetica', 11)
  doc.moveDown(0.5)
  line(`${tier.label} price list`, 'Helvetica-Bold', 18)
  line(`${unit}  ·  ${tier.minNote}`, 'Helvetica-Bold', 11, RED)
  line(`Prices from ${data.PRICE_SHEET_UPDATED}. Prices and availability subject to change.`, 'Helvetica', 10)

  for (const [title, items] of groups) {
    doc.moveDown(0.9)
    doc.font('Helvetica-Bold').fontSize(13).fillColor(INK).text(title, MARGIN)
    doc.moveTo(MARGIN, doc.y).lineTo(MARGIN + width, doc.y).lineWidth(0.7).stroke(RULE)
    doc.y += 4
    for (const { name, note, price } of items) {
      // The built-in PDF fonts have no ⅛.
      const label = (note ? `${name} (${note})` : name).replaceAll('⅛', '1/8')
      const y = doc.y
      doc.font('Helvetica').fontSize(10.5).text(label, MARGIN, y)
      doc.font('Helvetica-Bold').text(price.split('/')[0], MARGIN, y, { width, align: 'right' })
      doc.y = y + 15
    }
  }

  doc.end()
  await finished(out)
}

export async function writePriceSheets(data, dir) {
  for (const sheet of sheets(data)) await writeSheet(sheet, data, dir)
}
