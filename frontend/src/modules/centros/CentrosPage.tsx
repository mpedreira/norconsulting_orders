import { useEffect, useMemo, useState } from 'react'
import { fetchAllPages, fetchAlmacenes } from '../../shared/api'
import { downloadCsv, toCsv } from '../../shared/csv'
import type { Almacen, RowRecord } from '../../shared/types'

function toRow(center: Almacen): RowRecord {
  return Object.fromEntries(Object.entries(center)) as RowRecord
}

function getColumnUnion(rows: RowRecord[]) {
  const columnSet = new Set<string>()
  rows.forEach((row) => {
    Object.keys(row).forEach((key) => columnSet.add(key))
  })
  return Array.from(columnSet).sort((a, b) => a.localeCompare(b))
}

export function CentrosPage() {
  const [items, setItems] = useState<Almacen[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)
  const [loadingFields, setLoadingFields] = useState(false)

  const [query, setQuery] = useState('')
  const [activo, setActivo] = useState('')
  const [bulkColumns, setBulkColumns] = useState<string[]>([])
  const [excludedColumns, setExcludedColumns] = useState<string[]>([])

  const previewRows = useMemo(() => items.map(toRow), [items])
  const previewColumns = useMemo(() => getColumnUnion(previewRows), [previewRows])
  const availableColumns = bulkColumns.length > 0 ? bulkColumns : previewColumns
  const selectedColumns = useMemo(
    () => availableColumns.filter((column) => !excludedColumns.includes(column)),
    [availableColumns, excludedColumns],
  )

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await fetchAlmacenes({
          q: query || undefined,
          activo: activo === '' ? undefined : activo,
          page: 1,
          pageSize: 100,
        })
        setItems(response.data)
      } catch (loadError: unknown) {
        setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar centros')
      } finally {
        setLoading(false)
      }
    }

    load().catch(() => undefined)
  }, [query, activo])

  const toggleColumn = (column: string) => {
    setExcludedColumns((current) =>
      current.includes(column) ? current.filter((item) => item !== column) : [...current, column],
    )
  }

  const loadBulkFields = async () => {
    setLoadingFields(true)
    setError(null)
    try {
      const allCenters = await fetchAllPages(fetchAlmacenes, {
        q: query || undefined,
        activo: activo === '' ? undefined : activo,
      })
      const rows = allCenters.map(toRow)
      setBulkColumns(getColumnUnion(rows))
    } catch (fieldsError: unknown) {
      setError(fieldsError instanceof Error ? fieldsError.message : 'No se pudieron cargar campos bulk')
    } finally {
      setLoadingFields(false)
    }
  }

  const exportCentros = async () => {
    if (selectedColumns.length === 0) {
      setError('Selecciona al menos un campo para exportar')
      return
    }

    setExporting(true)
    setError(null)
    try {
      const allCenters = await fetchAllPages(fetchAlmacenes, {
        q: query || undefined,
        activo: activo === '' ? undefined : activo,
      })
      const rows = allCenters.map(toRow)
      const columns = selectedColumns.filter((column) => rows.some((row) => column in row))
      const csv = toCsv(rows, columns)
      downloadCsv('centros.csv', csv)
    } catch (exportError: unknown) {
      setError(exportError instanceof Error ? exportError.message : 'No se pudo exportar centros')
    } finally {
      setExporting(false)
    }
  }

  return (
    <section className="page">
      <header className="page-header">
        <h1>Centros</h1>
        <p>Listado de almacenes y centros con exportacion de todos los campos.</p>
      </header>

      <div className="filters-grid">
        <label>
          Busqueda
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nombre, pais o VAT" />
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

      <div className="actions-row">
        <button type="button" onClick={loadBulkFields} disabled={loadingFields || exporting}>
          Detectar campos bulk
        </button>
        <button type="button" onClick={exportCentros} disabled={exporting}>
          Exportar centros bulk CSV
        </button>
      </div>

      <details className="panel">
        <summary>Seleccion de campos para exportar</summary>
        <p>
          Campos detectados: {availableColumns.length}. Usa "Detectar campos bulk" para incluir columnas que no
          aparezcan en esta pagina.
        </p>
        <div className="checkbox-grid">
          {availableColumns.map((column) => (
            <label key={column}>
              <input
                type="checkbox"
                checked={selectedColumns.includes(column)}
                onChange={() => toggleColumn(column)}
              />
              {column}
            </label>
          ))}
        </div>
      </details>

      {loading ? <p>Cargando centros...</p> : null}
      {error ? <p className="error-message">{error}</p> : null}

      <div className="table-shell">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Pais</th>
              <th>Tipologia</th>
              <th>Activo</th>
              <th>VAT</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.nombre}</td>
                <td>{item.pais ?? '-'}</td>
                <td>{item.tipologia ?? '-'}</td>
                <td>{item.activo === null || item.activo === undefined ? '-' : item.activo ? 'Si' : 'No'}</td>
                <td>{item.vat_number ?? '-'}</td>
              </tr>
            ))}
            {items.length === 0 && !loading ? (
              <tr>
                <td colSpan={6}>No hay centros para estos filtros.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  )
}
