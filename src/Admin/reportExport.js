function plainText(value) {
  if (value === null || value === undefined || value === '') return '—'
  return String(value)
}

function escapeHtml(value) {
  return plainText(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function printReport({ title, columns, rows }) {
  const printWindow = window.open('', '_blank')
  if (!printWindow) throw new Error('Allow pop-ups to open the print-ready report.')

  const headers = columns.map((column) => `<th>${escapeHtml(column.label)}</th>`).join('')
  const body = rows.map((row) => (
    `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`
  )).join('')
  const html = `<!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>${escapeHtml(title)}</title>
        <style>
          * { box-sizing: border-box; }
          body { margin: 0; padding: 32px; color: #242824; font: 12px Arial, sans-serif; }
          h1 { margin: 0 0 6px; color: #075321; font-size: 24px; }
          p { margin: 0 0 20px; color: #687067; font-size: 10px; }
          table { width: 100%; border-collapse: collapse; table-layout: fixed; }
          th { padding: 9px 7px; background: #075321; color: white; text-align: left; }
          td { padding: 8px 7px; border-bottom: 1px solid #dfe5dc; vertical-align: top; overflow-wrap: anywhere; white-space: pre-wrap; }
          tbody tr:nth-child(even) { background: #f4f7f1; }
          tr { break-inside: avoid; }
          @page { size: landscape; margin: 14mm; }
          @media print { body { padding: 0; } thead { display: table-header-group; } }
        </style>
      </head>
      <body>
        <h1>${escapeHtml(title)}</h1>
        <p>Generated ${escapeHtml(new Date().toLocaleString())} · ${rows.length} records</p>
        <table><thead><tr>${headers}</tr></thead><tbody>${body}</tbody></table>
        <script>window.addEventListener('load', function () { window.focus(); window.print(); });</script>
      </body>
    </html>`

  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()
}

function wrapText(context, value, maxWidth) {
  const text = plainText(value).replace(/\s+/g, ' ').trim()
  const words = text.split(' ')
  const lines = []
  let line = ''

  words.forEach((word) => {
    if (context.measureText(word).width > maxWidth) {
      if (line) {
        lines.push(line)
        line = ''
      }
      let segment = ''
      for (const character of word) {
        if (segment && context.measureText(segment + character).width > maxWidth) {
          lines.push(segment)
          segment = character
        } else {
          segment += character
        }
      }
      line = segment
      return
    }

    const nextLine = line ? `${line} ${word}` : word
    if (context.measureText(nextLine).width > maxWidth) {
      lines.push(line)
      line = word
    } else {
      line = nextLine
    }
  })

  if (line || lines.length === 0) lines.push(line)
  return lines
}

function buildImagePages(report, context, columnWidths, layout) {
  const pages = [[]]
  let currentPage = pages[0]
  let y = layout.bodyTop
  const maxLines = Math.floor((layout.bottom - layout.bodyTop - layout.rowPadding * 2) / layout.lineHeight)
  const usableLines = Math.max(1, maxLines)

  const nextPage = () => {
    currentPage = []
    pages.push(currentPage)
    y = layout.bodyTop
  }

  report.rows.forEach((row, rowIndex) => {
    const lines = row.map((cell, index) => wrapText(
      context,
      cell,
      columnWidths[index] - layout.cellPadding * 2,
    ))
    const lineCount = Math.max(1, ...lines.map((cellLines) => cellLines.length))
    const totalHeight = lineCount * layout.lineHeight + layout.rowPadding * 2

    if (lineCount <= usableLines) {
      if (y + totalHeight > layout.bottom) nextPage()
      currentPage.push({ rowIndex, lines, height: totalHeight, continued: false })
      y += totalHeight
      return
    }

    if (y > layout.bodyTop) nextPage()
    let offset = 0
    while (offset < lineCount) {
      const availableLines = Math.floor((layout.bottom - y - layout.rowPadding * 2) / layout.lineHeight)
      if (availableLines < 1) {
        nextPage()
        continue
      }
      const count = Math.min(availableLines, lineCount - offset)
      const fragment = lines.map((cellLines) => cellLines.slice(offset, offset + count))
      const height = count * layout.lineHeight + layout.rowPadding * 2
      currentPage.push({ rowIndex, lines: fragment, height, continued: offset > 0 })
      y += height
      offset += count
      if (offset < lineCount) nextPage()
    }
  })

  return pages
}

function downloadCanvas(canvas, filename) {
  const link = document.createElement('a')
  link.download = filename
  link.href = canvas.toDataURL('image/png')
  document.body.appendChild(link)
  link.click()
  link.remove()
}

export function downloadReportImages({ title, filename, columns, rows }) {
  const canvas = document.createElement('canvas')
  canvas.width = 1600
  canvas.height = 2000
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Image export is not supported in this browser.')

  const layout = {
    margin: 64,
    headerHeight: 145,
    tableHeaderHeight: 54,
    bodyTop: 64 + 145 + 54,
    bottom: 2000 - 70,
    lineHeight: 27,
    rowPadding: 13,
    cellPadding: 14,
  }
  context.font = '15px Arial'
  const totalWeight = columns.reduce((total, column) => total + (column.weight || 1), 0)
  const contentWidth = canvas.width - layout.margin * 2
  const columnWidths = columns.map((column) => contentWidth * (column.weight || 1) / totalWeight)
  const pages = buildImagePages({ title, columns, rows }, context, columnWidths, layout)

  pages.forEach((pageRows, pageIndex) => {
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.fillStyle = '#075321'
    context.font = 'bold 34px Arial'
    context.fillText(title, layout.margin, 70, contentWidth)
    context.fillStyle = '#687067'
    context.font = '16px Arial'
    context.fillText(`Generated ${new Date().toLocaleString()} · ${rows.length} records`, layout.margin, 105)

    let x = layout.margin
    context.fillStyle = '#075321'
    context.fillRect(layout.margin, layout.headerHeight, contentWidth, layout.tableHeaderHeight)
    columns.forEach((column, index) => {
      context.fillStyle = '#ffffff'
      context.font = 'bold 16px Arial'
      context.fillText(column.label, x + layout.cellPadding, layout.headerHeight + 34, columnWidths[index] - layout.cellPadding * 2)
      x += columnWidths[index]
    })

    let y = layout.bodyTop
    pageRows.forEach((block, blockIndex) => {
      context.fillStyle = blockIndex % 2 === 0 ? '#f3f6f0' : '#ffffff'
      context.fillRect(layout.margin, y, contentWidth, block.height)
      context.strokeStyle = '#dfe5dc'
      context.beginPath()
      context.moveTo(layout.margin, y + block.height)
      context.lineTo(layout.margin + contentWidth, y + block.height)
      context.stroke()

      let cellX = layout.margin
      block.lines.forEach((cellLines, columnIndex) => {
        context.fillStyle = '#242824'
        context.font = '15px Arial'
        const displayedLines = block.continued && columnIndex === 0
          ? ['(continued)', ...cellLines]
          : cellLines
        displayedLines.forEach((line, lineIndex) => {
          const lineY = y + layout.rowPadding + (lineIndex + 1) * layout.lineHeight - 5
          if (lineY <= y + block.height - 4) {
            context.fillText(line, cellX + layout.cellPadding, lineY, columnWidths[columnIndex] - layout.cellPadding * 2)
          }
        })
        cellX += columnWidths[columnIndex]
      })
      y += block.height
    })

    context.fillStyle = '#687067'
    context.font = '14px Arial'
    context.textAlign = 'right'
    context.fillText(`Page ${pageIndex + 1} of ${pages.length}`, canvas.width - layout.margin, canvas.height - 30)
    context.textAlign = 'left'

    const pageSuffix = pages.length > 1 ? `-page-${String(pageIndex + 1).padStart(2, '0')}` : ''
    downloadCanvas(canvas, `${filename}${pageSuffix}.png`)
  })

  return pages.length
}
