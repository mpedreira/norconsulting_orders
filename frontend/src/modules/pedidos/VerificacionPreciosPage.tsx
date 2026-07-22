import { useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import { fetchPedidoDetail } from '../../shared/api'
import { downloadCsv, toCsv } from '../../shared/csv'
import { formatNumber } from '../../shared/format'
import type { PedidoLinea, RowRecord } from '../../shared/types'

type CheckStatus = 'MATCH' | 'PRICE_MISMATCH' | 'LINE_NOT_FOUND' | 'INVALID_EXCEL_ROW'

interface ComparisonDetail {
  pedidoId: number | null
  articleId: number | null
  articleLabel: string
  excelPrice: number | null
  apiPrice: number | null
  difference: number | null
  status: CheckStatus
}

interface PedidoSummary {
  pedidoId: number
  linesCompared: number
  mismatches: number
  missingLines: number
  invalidRows: number
  status: 'OK' | 'REVISAR'
}

function parseNumber(value: unknown) {
  if (typeof value === 'number') {
    return value
  }
  if (typeof value === 'string') {
    const normalized = value.trim().replaceAll('.', '').replace(',', '.')
    const parsed = Number(normalized)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

function isSamePrice(left: number, right: number) {
  return Math.abs(left - right) < 0.005
}

function buildLineMap(lineas: PedidoLinea[]) {
  const byArticleId = new Map<number, PedidoLinea>()
  lineas.forEach((linea) => {
    if (typeof linea.id_equipo === 'number') {
      byArticleId.set(linea.id_equipo, linea)
    }
  })
  return byArticleId
}

export function VerificacionPreciosPage() {
  const [excelRows, setExcelRows] = useState<Record<string, unknown>[]>([])
  const [excelHeaders, setExcelHeaders] = useState<string[]>([])
  const [pedidoIdColumn, setPedidoIdColumn] = useState('')
  const [articleIdColumn, setArticleIdColumn] = useState('')
  const [priceColumn, setPriceColumn] = useState('')
  const [comparisonRows, setComparisonRows] = useState<ComparisonDetail[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onExcelUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    const content = await file.arrayBuffer()
    const workbook = XLSX.read(content)
    const sheetName = workbook.SheetNames[0]
    const sheet = workbook.Sheets[sheetName]
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: null })
    const headers = Object.keys(rows[0] ?? {})

    setExcelRows(rows)
    setExcelHeaders(headers)
    setPedidoIdColumn(headers[0] ?? '')
    setArticleIdColumn(headers[1] ?? '')
    setPriceColumn(headers[2] ?? '')
    setComparisonRows([])
    setError(null)
  }

  const runComparison = async () => {
    if (!pedidoIdColumn || !articleIdColumn || !priceColumn || excelRows.length === 0) {
      setError('Sube un Excel y selecciona columnas de pedido, articulo y precio')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const uniquePedidoIds = Array.from(
        new Set(
          excelRows
            .map((row) => Number(row[pedidoIdColumn]))
            .filter((value) => Number.isFinite(value) && value > 0),
        ),
      )

      const pedidoDetails = new Map<number, Map<number, PedidoLinea>>()
      for (const pedidoId of uniquePedidoIds) {
        const detail = await fetchPedidoDetail(pedidoId)
        pedidoDetails.set(pedidoId, buildLineMap(detail.data.lineas))
      }

      const results: ComparisonDetail[] = excelRows.map((row) => {
        const pedidoIdNumber = Number(row[pedidoIdColumn])
        const articleIdNumber = Number(row[articleIdColumn])
        const excelPrice = parseNumber(row[priceColumn])

        const pedidoId = Number.isFinite(pedidoIdNumber) ? pedidoIdNumber : null
        const articleId = Number.isFinite(articleIdNumber) ? articleIdNumber : null

        if (pedidoId === null || articleId === null || excelPrice === null) {
          return {
            pedidoId,
            articleId,
            articleLabel: '-',
            excelPrice,
            apiPrice: null,
            difference: null,
            status: 'INVALID_EXCEL_ROW',
          }
        }

        const pedidoLines = pedidoDetails.get(pedidoId)
        const apiLine = pedidoLines?.get(articleId)
        if (!apiLine) {
          return {
            pedidoId,
            articleId,
            articleLabel: '-',
            excelPrice,
            apiPrice: null,
            difference: null,
            status: 'LINE_NOT_FOUND',
          }
        }

        const apiPrice = apiLine.precio_unitario ?? null
        if (apiPrice === null) {
          return {
            pedidoId,
            articleId,
            articleLabel: apiLine.nombre_equipo ?? apiLine.codigo_equipo ?? '-',
            excelPrice,
            apiPrice,
            difference: null,
            status: 'LINE_NOT_FOUND',
          }
        }

        const difference = excelPrice - apiPrice
        return {
          pedidoId,
          articleId,
          articleLabel: apiLine.nombre_equipo ?? apiLine.codigo_equipo ?? '-',
          excelPrice,
          apiPrice,
          difference,
          status: isSamePrice(excelPrice, apiPrice) ? 'MATCH' : 'PRICE_MISMATCH',
        }
      })

      setComparisonRows(results)
    } catch (compareError: unknown) {
      setError(compareError instanceof Error ? compareError.message : 'No se pudo comprobar los precios por pedido')
    } finally {
      setLoading(false)
    }
  }

  const pedidoSummaries = useMemo(() => {
    const grouped = new Map<number, ComparisonDetail[]>()
    comparisonRows.forEach((row) => {
      if (row.pedidoId === null) {
        return
      }
      const current = grouped.get(row.pedidoId) ?? []
      current.push(row)
      grouped.set(row.pedidoId, current)
    })

    return Array.from(grouped.entries())
      .map(([pedidoId, rows]) => {
        const mismatches = rows.filter((row) => row.status === 'PRICE_MISMATCH').length
        const missingLines = rows.filter((row) => row.status === 'LINE_NOT_FOUND').length
        const invalidRows = rows.filter((row) => row.status === 'INVALID_EXCEL_ROW').length
        return {
          pedidoId,
          linesCompared: rows.length,
          mismatches,
          missingLines,
          invalidRows,
          status: mismatches === 0 && missingLines === 0 && invalidRows === 0 ? 'OK' : 'REVISAR',
        } satisfies PedidoSummary
      })
      .sort((left, right) => right.pedidoId - left.pedidoId)
  }, [comparisonRows])

  const summary = useMemo(() => {
    return {
      pedidos: pedidoSummaries.length,
      ok: pedidoSummaries.filter((item) => item.status === 'OK').length,
      revisar: pedidoSummaries.filter((item) => item.status === 'REVISAR').length,
    }
  }, [pedidoSummaries])

  const exportResults = () => {
    if (comparisonRows.length === 0) {
      setError('No hay resultados para exportar')
      return
    }

    const rows: RowRecord[] = comparisonRows.map((row) => ({
      pedidoId: row.pedidoId,
      articleId: row.articleId,
      articleLabel: row.articleLabel,
      excelPrice: row.excelPrice,
      apiPrice: row.apiPrice,
      difference: row.difference,
      status: row.status,
    }))
    const csv = toCsv(rows, Object.keys(rows[0] ?? {}))
    downloadCsv('verificacion-precios-pedidos.csv', csv)
  }

  return (
    <section className="page">
      <header className="page-header">
        <h1>Verificacion de precios por pedido</h1>
        <p>Comprueba por id de pedido si el precio de cada linea coincide con el Excel subido.</p>
      </header>

      <article className="panel">
        <h2>Excel de referencia</h2>
        <div className="filters-grid">
          <label>
            Fichero Excel
            <input type="file" accept=".xlsx,.xls" onChange={onExcelUpload} />
          </label>

          <label>
            Columna ID pedido
            <select value={pedidoIdColumn} onChange={(event) => setPedidoIdColumn(event.target.value)}>
              {excelHeaders.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
          </label>

          <label>
            Columna ID articulo
            <select value={articleIdColumn} onChange={(event) => setArticleIdColumn(event.target.value)}>
              {excelHeaders.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
          </label>

          <label>
            Columna precio esperado
            <select value={priceColumn} onChange={(event) => setPriceColumn(event.target.value)}>
              {excelHeaders.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="actions-row">
          <button type="button" onClick={runComparison} disabled={loading}>
            Comprobar pedidos
          </button>
          <button type="button" onClick={exportResults} disabled={comparisonRows.length === 0 || loading}>
            Exportar resultado CSV
          </button>
          <span>
            Pedidos OK: {summary.ok} | Pedidos revisar: {summary.revisar} | Total pedidos: {summary.pedidos}
          </span>
        </div>
      </article>

      {loading ? <p>Comprobando precios por pedido...</p> : null}
      {error ? <p className="error-message">{error}</p> : null}

      <article className="table-shell">
        <table>
          <thead>
            <tr>
              <th>Pedido</th>
              <th>Lineas comparadas</th>
              <th>Descuadres</th>
              <th>Sin linea</th>
              <th>Filas invalidas</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {pedidoSummaries.map((item) => (
              <tr key={item.pedidoId}>
                <td>{item.pedidoId}</td>
                <td>{item.linesCompared}</td>
                <td>{item.mismatches}</td>
                <td>{item.missingLines}</td>
                <td>{item.invalidRows}</td>
                <td>{item.status}</td>
              </tr>
            ))}
            {pedidoSummaries.length === 0 && !loading ? (
              <tr>
                <td colSpan={6}>Aun no hay comprobaciones ejecutadas.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </article>

      <article className="table-shell">
        <table>
          <thead>
            <tr>
              <th>Pedido</th>
              <th>Articulo</th>
              <th>Dispositivo</th>
              <th>Precio Excel</th>
              <th>Precio API</th>
              <th>Diferencia</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {comparisonRows.map((row, index) => (
              <tr key={`${row.pedidoId ?? 'na'}-${row.articleId ?? 'na'}-${index}`}>
                <td>{row.pedidoId ?? '-'}</td>
                <td>{row.articleId ?? '-'}</td>
                <td>{row.articleLabel}</td>
                <td>{formatNumber(row.excelPrice)}</td>
                <td>{formatNumber(row.apiPrice)}</td>
                <td>{formatNumber(row.difference)}</td>
                <td>{row.status}</td>
              </tr>
            ))}
            {comparisonRows.length === 0 && !loading ? (
              <tr>
                <td colSpan={7}>Sube un Excel y ejecuta la comprobacion.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </article>
    </section>
  )
}
