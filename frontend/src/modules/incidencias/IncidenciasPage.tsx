import { useEffect, useState } from 'react'
import { fetchAllPages, fetchEstadosPedidosLineas, fetchPedidosIncidencias } from '../../shared/api'
import { downloadCsv, toCsv } from '../../shared/csv'
import { formatDate } from '../../shared/format'
import type { EstadoCatalogItem, PedidoIncidencia, RowRecord } from '../../shared/types'

function toRow(incidencia: PedidoIncidencia): RowRecord {
  return {
    id: incidencia.id,
    id_pedido: incidencia.id_pedido,
    codigo_pedido: incidencia.codigo_pedido,
    id_pedido_linea: incidencia.id_pedido_linea,
    id_estado: incidencia.id_estado,
    nombre_estado: incidencia.nombre_estado,
    id_equipo: incidencia.id_equipo,
    codigo_equipo: incidencia.codigo_equipo,
    nombre_equipo: incidencia.nombre_equipo,
    titulo: incidencia.titulo,
    descripcion: incidencia.descripcion,
    respuesta: incidencia.respuesta,
    fecha_alta: incidencia.fecha_alta,
    fecha_modificado: incidencia.fecha_modificado,
  }
}

export function IncidenciasPage() {
  const [items, setItems] = useState<PedidoIncidencia[]>([])
  const [states, setStates] = useState<EstadoCatalogItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)

  const [codigo, setCodigo] = useState('')
  const [estadoId, setEstadoId] = useState('')
  const [equipoId, setEquipoId] = useState('')
  const [fechaDesde, setFechaDesde] = useState('')
  const [fechaHasta, setFechaHasta] = useState('')

  useEffect(() => {
    fetchEstadosPedidosLineas()
      .then((response) => setStates(response.data))
      .catch((loadError: unknown) => {
        setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar estados')
      })
  }, [])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await fetchPedidosIncidencias({
          codigo: codigo || undefined,
          estadoId: estadoId || undefined,
          equipoId: equipoId || undefined,
          fechaDesde: fechaDesde || undefined,
          fechaHasta: fechaHasta || undefined,
          page: 1,
          pageSize: 100,
        })
        setItems(response.data)
      } catch (loadError: unknown) {
        setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar incidencias')
      } finally {
        setLoading(false)
      }
    }

    load().catch(() => undefined)
  }, [codigo, estadoId, equipoId, fechaDesde, fechaHasta])

  const exportIncidencias = async () => {
    setExporting(true)
    setError(null)
    try {
      const allRows = await fetchAllPages(fetchPedidosIncidencias, {
        codigo: codigo || undefined,
        estadoId: estadoId || undefined,
        equipoId: equipoId || undefined,
        fechaDesde: fechaDesde || undefined,
        fechaHasta: fechaHasta || undefined,
      })
      const rows = allRows.map(toRow)
      const csv = toCsv(rows, Object.keys(rows[0] ?? {}))
      downloadCsv('incidencias.csv', csv)
    } catch (exportError: unknown) {
      setError(exportError instanceof Error ? exportError.message : 'No se pudo exportar incidencias')
    } finally {
      setExporting(false)
    }
  }

  return (
    <section className="page">
      <header className="page-header">
        <h1>Incidencias</h1>
        <p>Listado de incidencias de pedido con exportacion CSV.</p>
      </header>

      <div className="filters-grid">
        <label>
          Codigo pedido
          <input value={codigo} onChange={(event) => setCodigo(event.target.value)} placeholder="PED-2026-0001201" />
        </label>

        <label>
          Estado
          <select value={estadoId} onChange={(event) => setEstadoId(event.target.value)}>
            <option value="">Todos</option>
            {states.map((state) => (
              <option key={state.id} value={state.id}>
                {state.nombre}
              </option>
            ))}
          </select>
        </label>

        <label>
          Equipo ID
          <input value={equipoId} onChange={(event) => setEquipoId(event.target.value)} placeholder="431" />
        </label>

        <label>
          Fecha desde
          <input type="date" value={fechaDesde} onChange={(event) => setFechaDesde(event.target.value)} />
        </label>

        <label>
          Fecha hasta
          <input type="date" value={fechaHasta} onChange={(event) => setFechaHasta(event.target.value)} />
        </label>
      </div>

      <div className="actions-row">
        <button type="button" onClick={exportIncidencias} disabled={exporting}>
          Exportar incidencias CSV
        </button>
      </div>

      {loading ? <p>Cargando incidencias...</p> : null}
      {error ? <p className="error-message">{error}</p> : null}

      <div className="table-shell">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Pedido</th>
              <th>Equipo</th>
              <th>Estado</th>
              <th>Titulo</th>
              <th>Fecha alta</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.codigo_pedido ?? item.id_pedido ?? '-'}</td>
                <td>{item.nombre_equipo ?? item.codigo_equipo ?? '-'}</td>
                <td>{item.nombre_estado ?? item.id_estado ?? '-'}</td>
                <td>{item.titulo ?? '-'}</td>
                <td>{formatDate(item.fecha_alta)}</td>
              </tr>
            ))}
            {items.length === 0 && !loading ? (
              <tr>
                <td colSpan={6}>No hay incidencias para estos filtros.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  )
}
