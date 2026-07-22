import type { RowRecord } from './types'

function formatCsvValue(value: string | number | boolean | null | undefined) {
  if (value === null || value === undefined) {
    return ''
  }

  const text = String(value)
  const escaped = text.replaceAll('"', '""')
  return `"${escaped}"`
}

export function toCsv(rows: RowRecord[], columns: string[]) {
  return toDelimitedText(rows, columns, ',')
}

export function toDelimitedText(rows: RowRecord[], columns: string[], delimiter: string) {
  const header = columns.join(delimiter)
  const body = rows
    .map((row) => columns.map((column) => formatCsvValue(row[column])).join(delimiter))
    .join('\n')

  return `${header}\n${body}`
}

export function downloadCsv(filename: string, csvText: string) {
  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
