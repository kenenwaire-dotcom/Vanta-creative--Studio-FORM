import React, { useRef, useState } from 'react'
import { models, total, selections, type CarConfig } from './data'
import { Vehicle } from './Vehicle'
import { Icon } from './ui'

const pdfNgn = (n: number): string => 'NGN ' + Math.round(n).toLocaleString('en-US')

// Approximate Helvetica width so right-aligned amounts stay flush with the 560pt margin.
const pdfWidth = (s: string, size: number): number =>
  [...s].reduce(
    (w, ch) =>
      w +
      (ch === ' ' || ch === ',' || ch === '.'
        ? 0.28
        : ch === 'N' || ch === 'G'
          ? 0.74
          : 0.56),
    0,
  ) * size

interface RenderedPhoto {
  jpeg: Blob
  w: number
  h: number
}

// Keep the photographs and selected material layers identical to the studio.
async function photograph(node: Element): Promise<RenderedPhoto> {
  const svg = node.cloneNode(true) as SVGSVGElement
  const [, , w, h] = (svg.getAttribute('viewBox') || '0 0 1254 418')
    .split(' ')
    .map(Number)
  svg.setAttribute('width', String(w))
  svg.setAttribute('height', String(h))
  const sources = new Map<string, string>()
  for (const image of svg.querySelectorAll('image')) {
    const href = image.getAttribute('href')
    if (!href || href.startsWith('data:')) continue
    if (!sources.has(href)) {
      const blob = await (await fetch(href)).blob()
      const file = new FileReader()
      sources.set(
        href,
        await new Promise<string>((resolve, reject) => {
          file.onload = () => resolve(String(file.result))
          file.onerror = reject
          file.readAsDataURL(blob)
        }),
      )
    }
    const resolved = sources.get(href)
    if (resolved) image.setAttribute('href', resolved)
  }
  const photo = new Image()
  photo.src =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(new XMLSerializer().serializeToString(svg))
  await photo.decode()
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d')?.drawImage(photo, 0, 0)
  const jpeg = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Blob failed'))),
      'image/jpeg',
      0.93,
    ),
  )
  return { jpeg, w, h }
}

// Two fixed-size pages. All offsets are byte offsets, including embedded JPEGs.
function booklet(c: CarConfig, ref: string, photos: RenderedPhoto[]): Blob {
  const objects: Blob[] = []
  function add(...parts: BlobPart[]) {
    objects.push(new Blob(parts))
    return objects.length
  }
  add('<< /Type /Catalog /Pages 2 0 R >>')
  add('<< /Type /Pages /Count 2 /Kids [7 0 R 10 0 R] >>')
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>')
  const model = models[c.model]
  photos.forEach(({ jpeg, w, h }, index) => {
    const image = add(
      `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.size} >>\nstream\n`,
      jpeg,
      '\nendstream',
    )
    const ink = '.06 .06 .07',
      sub = '.34 .34 .35',
      accent = '1 .31 .05'
    const text = (
      s: string,
      x: number,
      y: number,
      size = 12,
      color = ink,
      font = 'A',
    ) =>
      `BT ${color} rg /${font} ${size} Tf ${x} ${842 - y} Td (${s.replaceAll('″', '"')}) Tj ET\n`
    const rect = (
      x: number,
      y: number,
      rw: number,
      rh: number,
      color: string,
    ) => `${color} rg ${x} ${842 - y - rh} ${rw} ${rh} re f\n`
    let page =
      rect(0, 0, 595, 842, '.982 .981 .977') + rect(35, 39, 29, 2, accent)
    page +=
      text(
        'F O R M    /    ' +
          (index ? 'INTERIOR & PERFORMANCE' : 'YOUR BUILD'),
        75,
        43,
        10,
        ink,
        'M',
      ) + text(ref, 449, 43, 10, sub, 'M')
    page += text(
      index ? 'Interior & Performance' : 'FORM ' + model.name,
      33,
      121,
      52,
    )
    page += `q 595 0 0 ${(595 * h) / w} 0 ${842 - 155 - (595 * h) / w} cm /Photo Do Q\n`
    const rows: [string, string][] = index
      ? [
          ['Interior', selections(c)[3].name],
          ['Trim', selections(c)[4].name],
          ['Drivetrain', model.drive],
          ['Horsepower', model.power + ' hp'],
          ['0-60 mph', model.time + ' s'],
          ['Estimated range', model.range + ' mi'],
          ['Battery', '112 kWh'],
        ]
      : selections(c).map((o) => [o.name, o.price ? pdfNgn(o.price) : 'Standard'])
    const y = index ? 530 : 397
    rows.forEach(([label, val], i) => {
      const Y = y + i * 32
      page +=
        rect(35, Y - 20, 525, 0.48, '.72 .72 .71') +
        text(label, 35, Y) +
        text(val, index ? 380 : 560 - pdfWidth(val, 12), Y, 12)
    })
    if (!index) {
      const grand = pdfNgn(total(c))
      page +=
        rect(35, 681, 525, 1, ink) +
        text('Total price', 35, 714, 20) +
        text(grand, 560 - pdfWidth(grand, 21), 714, 21) +
        text(
          'Estimated price before taxes, fees, and delivery.',
          35,
          737,
          10,
          sub,
        )
    }
    page +=
      text(
        'Concept vehicle and illustrative pricing only. Preview document; no order or charge.',
        35,
        799,
        9,
        sub,
      ) + text('0' + (index + 1) + ' / 02', 510, 799, 10, ink, 'M')
    const content = add(
      '<< /Length ' + new Blob([page]).size + ' >>\nstream\n',
      page,
      'endstream',
    )
    add(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /A 3 0 R /M 4 0 R >> /XObject << /Photo ${image} 0 R >> >> /Contents ${content} 0 R >>`,
    )
  })
  const chunks: BlobPart[] = [new Blob(['%PDF-1.4\n'])]
  let at = (chunks[0] as Blob).size,
    table = 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n'
  objects.forEach((body, i) => {
    table += String(at).padStart(10, '0') + ' 00000 n \n'
    const obj = new Blob([i + 1 + ' 0 obj\n', body, '\nendobj\n'])
    chunks.push(obj)
    at += obj.size
  })
  chunks.push(
    table +
      'trailer\n<< /Size ' +
      (objects.length + 1) +
      ' /Root 1 0 R >>\nstartxref\n' +
      at +
      '\n%%EOF\n',
  )
  return new Blob(chunks, { type: 'application/pdf' })
}

export function Booklet({
  config,
  number = 'FORM 01',
}: {
  config: CarConfig
  number?: string
}) {
  const source = useRef<HTMLDivElement | null>(null)
  const [status, set] = useState('')
  async function download() {
    if (!source.current) return
    set('Creating PDF…')
    try {
      const photos = await Promise.all(
        [...source.current.children].map(photograph),
      )
      const a = document.createElement('a')
      a.href = URL.createObjectURL(booklet(config, number, photos))
      a.download = number.replace(' ', '-') + '-build.pdf'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
      set('')
    } catch {
      set('Try PDF download again')
    }
  }
  return (
    <>
      <button
        type="button"
        className="book"
        onClick={download}
        disabled={status.startsWith('Creating')}
      >
        <Icon rotate={90} size={17} />
        {status || 'Download summary (PDF)'}
      </button>
      <div ref={source} hidden>
        <Vehicle config={config} />
        <Vehicle config={config} view={3} />
      </div>
    </>
  )
}
