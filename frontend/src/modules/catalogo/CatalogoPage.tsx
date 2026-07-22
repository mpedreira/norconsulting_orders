import { useEffect, useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import { fetchAllPages, fetchCategorias, fetchEquipos } from '../../shared/api'
import { downloadCsv, toCsv } from '../../shared/csv'
import { formatNumber } from '../../shared/format'
import type { Categoria, Equipo, RowRecord } from '../../shared/types'

interface ComparisonRow {
  articleId: number | null
  modelo: string
  excelPrice: number | null
  apiPrice: number | null
  difference: number | null
  differencePct: number | null
  status: 'MATCH' | 'DIFFERENT' | 'NOT_FOUND' | 'INVALID_PRICE' | 'MISSING_CATALOG_PRICE'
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

export function CatalogoPage() {
  const [items, setItems] = useState<Equipo[]>([])
  const [categories, setCategories] = useState<Categoria[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [query, setQuery] = useState('')
  const [categoriaId, setCategoriaId] = useState('')
  const [activo, setActivo] = useState('true')

  const [excelRows, setExcelRows] = useState<Record<string, unknown>[]>([])
  const [excelHeaders, setExcelHeaders] = useState<string[]>([])
  const [idColumn, setIdColumn] = useState('')
  const [priceColumn, setPriceColumn] = useState('')
  const [comparisonRows, setComparisonRows] = useState<ComparisonRow[]>([])

  useEffect(() => {
    fetchCategorias({ page: 1, pageSize: 200 })
      .then((response) => setCategories(response.data))
      .catch((loadError: unknown) => {
        setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar categorias')
      })
  }, [])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await fetchEquipos({
          q: query || undefined,
          categoriaId: categoriaId || undefined,
          activo: activo === '' ? undefined : activo,
          page: 1,
          pageSize: 100,
        })
        setItems(response.data)
      } catch (loadError: unknown) {
        setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el catalogo')
      } finally {
        setLoading(false)
      }
    }

    load().catch(() => undefined)
  }, [query, categoriaId, activo])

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

    setExcelRows(rows)
    const firstRow = rows[0] ?? {}
    const headers = Object.keys(firstRow)
    setExcelHeaders(headers)
    setIdColumn(headers[0] ?? '')
    setPriceColumn(headers[1] ?? '')
    setComparisonRows([])
  }

  const runComparison = async () => {
    if (!idColumn || !priceColumn || excelRows.length === 0) {
      setError('Sube un Excel y selecciona columnas para comparar')
      return
    }

    setError(null)
    try {
      const allApiItems = await fetchAllPages(fetchEquipos, { pageSize: 200 })
      const byId = new Map<number, Equipo>()
      allApiItems.forEach((item) => {
        byId.set(item.id, item)
      })

      const result: ComparisonRow[] = excelRows.map((row) => {
        const articleIdNumber = Number(row[idColumn])
        const articleId = Number.isFinite(articleIdNumber) ? articleIdNumber : null
        const excelPrice = parseNumber(row[priceColumn])

        if (articleId === null || excelPrice === null) {
          return {
            articleId,
            modelo: '-',
            excelPrice,
            apiPrice: null,
            difference: null,
            differencePct: null,
            status: 'INVALID_PRICE',
          }
        }

        const apiItem = byId.get(articleId)
        if (!apiItem) {
          return {
            articleId,
            modelo: '-',
            excelPrice,
            apiPrice: null,
            difference: null,
            differencePct: null,
            status: 'NOT_FOUND',
          }
        }

        const apiPrice = apiItem.precio ?? null
        if (apiPrice === null || apiPrice <= 0) {
          return {
            articleId,
            modelo: apiItem.modelo,
            excelPrice,
            apiPrice,
            difference: null,
            differencePct: null,
            status: 'MISSING_CATALOG_PRICE',
          }
        }

        const difference = excelPrice - apiPrice
        const differencePct = apiPrice === 0 ? null : (difference / apiPrice) * 100

        return {
          articleId,
          modelo: apiItem.modelo,
          excelPrice,
          apiPrice,
          difference,
          differencePct,
          status: difference === 0 ? 'MATCH' : 'DIFFERENT',
        }
      })

      setComparisonRows(result)
    } catch (compareError: unknown) {
      setError(compareError instanceof Error ? compareError.message : 'No se pudo ejecutar la comparacion')
    }
  }

  const exportComparison = () => {
    if (comparisonRows.length === 0) {
      setError('No hay resultados para exportar')
      return
    }

    const rows: RowRecord[] = comparisonRows.map((item) => ({
      articleId: item.articleId,
      modelo: item.modelo,
      excelPrice: item.excelPrice,
      apiPrice: item.apiPrice,
      difference: item.difference,
      differencePct: item.differencePct,
      status: item.status,
    }))
    const csv = toCsv(rows, Object.keys(rows[0] ?? {}))
    downloadCsv('comparacion-catalogo.csv', csv)
  }

  const summary = useMemo(() => {
    const different = comparisonRows.filter((item) => item.status === 'DIFFERENT').length
    const notFound = comparisonRows.filter((item) => item.status === 'NOT_FOUND').length
    const match = comparisonRows.filter((item) => item.status === 'MATCH').length
    const missingCatalogPrice = comparisonRows.filter((item) => item.status === 'MISSING_CATALOG_PRICE').length
    return { different, notFound, match, missingCatalogPrice }
  }, [comparisonRows])

  const catalogPriceStats = useMemo(() => {
    const total = items.length
    const withPrice = items.filter((item) => (item.precio ?? 0) > 0).length
    const zeroOrMissing = total - withPrice
    return {
      total,
      withPrice,
      zeroOrMissing,
      allMissing: total > 0 && withPrice === 0,
    }
  }, [items])

  return (
    <section className="page">
      <header className="page-header">
        <h1>Catalogo</h1>
        <p>Consulta del catalogo y comparacion de precios contra un Excel cargado por el usuario.</p>
      </header>

      <div className="filters-grid">
        <label>
          Busqueda
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Codigo, modelo o descripcion" />
        </label>

        <label>
          Categoria
          <select value={categoriaId} onChange={(event) => setCategoriaId(event.target.value)}>
            <option value="">Todas</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.nombre}
              </option>
            ))}
          </select>
        </label>

        <label>
          Activo
          <select value={activo} onChange={(event) => setActivo(event.target.value)}>
            <option value="">Todos</option>
            <option value="true">Activos</option>
            <option value="false">Inactivos</option>
          </select>
        </label>
      </div>

      <article className="panel">
        <h2>Comparar con Excel</h2>
        <div className="filters-grid">
          <label>
            Fichero Excel
            <input type="file" accept=".xlsx,.xls" onChange={onExcelUpload} />
          </label>

          <label>
            Columna ID articulo
            <select value={idColumn} onChange={(event) => setIdColumn(event.target.value)}>
              {excelHeaders.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
          </label>

          <label>
            Columna precio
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
          <button type="button" onClick={runComparison}>
            Ejecutar comparacion
          </button>
          <button type="button" onClick={exportComparison}>
            Exportar diferencias CSV
          </button>
          <span>
            Diferentes: {summary.different} | Sin match: {summary.notFound} | Iguales: {summary.match} | Sin precio catalogo: {summary.missingCatalogPrice}
          </span>
        </div>
      </article>

      {loading ? <p>Cargando catalogo...</p> : null}
      {error ? <p className="error-message">{error}</p> : null}
      {catalogPriceStats.allMissing ? (
        <p className="error-message">
          El endpoint de catalogo esta devolviendo todos los precios a 0 o vacios. La comparacion de precios no es fiable
          hasta corregir el dato en origen.
        </p>
      ) : null}

      <article className="table-shell">
        <table>
          <thead>
            <tr>
              <th>ID articulo</th>
              <th>Codigo</th>
              <th>Modelo</th>
              <th>Categoria</th>
              <th>Precio</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.codigo}</td>
                <td>{item.modelo}</td>
                <td>{item.categoria ?? '-'}</td>
                <td>{item.precio && item.precio > 0 ? formatNumber(item.precio) : 'Sin precio'}</td>
              </tr>
            ))}
            {items.length === 0 && !loading ? (
              <tr>
                <td colSpan={5}>No hay elementos para estos filtros.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </article>

      {comparisonRows.length > 0 ? (
        <article className="table-shell">
          <h2>Resultado comparacion</h2>
          <table>
            <thead>
              <tr>
                <th>ID articulo</th>
                <th>Modelo</th>
                <th>Precio Excel</th>
                <th>Precio API</th>
                <th>Diferencia</th>
                <th>Diferencia %</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((item, index) => (
                <tr key={`${item.articleId ?? 'na'}-${index}`}>
                  <td>{item.articleId ?? '-'}</td>
                  <td>{item.modelo}</td>
                  <td>{formatNumber(item.excelPrice)}</td>
                  <td>{item.apiPrice && item.apiPrice > 0 ? formatNumber(item.apiPrice) : 'Sin precio'}</td>
                  <td>{formatNumber(item.difference)}</td>
                  <td>{item.differencePct === null ? '-' : `${item.differencePct.toFixed(2)}%`}</td>
                  <td>{item.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>
      ) : null}
    </section>
  )
}
