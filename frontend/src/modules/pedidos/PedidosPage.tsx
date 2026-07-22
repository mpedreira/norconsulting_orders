import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  fetchAllPages,
  fetchAlmacenes,
  fetchEstadosPedidos,
  fetchPedidoDetail,
  fetchPedidos,
} from '../../shared/api'
import { downloadCsv, toCsv, toDelimitedText } from '../../shared/csv'
import { formatDate, formatNumber } from '../../shared/format'
import type {
  Almacen,
  EstadoCatalogItem,
  PaginationMeta,
  Pedido,
  PedidoLinea,
  RowRecord,
} from '../../shared/types'

function toRow(order: Pedido): RowRecord {
  return {
    id: order.id,
    codigo: order.codigo,
    id_almacen: order.id_almacen,
    nombre_almacen: order.nombre_almacen,
    id_estado: order.id_estado,
    nombre_estado: order.nombre_estado,
    fecha: order.fecha,
    fecha_alta: order.fecha_alta,
    fecha_modificado: order.fecha_modificado,
    fecha_reparto_deseada: order.fecha_reparto_deseada,
    persona_responsable: order.persona_responsable,
    id_usuario: order.id_usuario,
    nombre_usuario: order.nombre_usuario,
    total: order.total,
    total_absoluto: order.total_absoluto,
    observaciones: order.observaciones,
  }
}

const DETAIL_EXPORT_COLUMNS = [
  'Almacén',
  'Tipo',
  'LOG',
  'Dispositivo',
  'Proveedor',
  'Fecha de solicitud',
  'Codigo de pedido proveedor',
  'Fecha de entrega esperada',
  'Stock',
  'Presupuesto',
  'Unidades',
  'Coste Estimado',
  'Solicitado a compras',
  'OK Compras',
  'Pedido',
  'Motivo',
  'Solicitante',
  'Ticket',
  'Fecha Recepcion',
  'Observaciones',
] as const

function buildMotivo(linea: PedidoLinea) {
  return [linea.nombre_motivo, linea.nombre_motivo_otros]
    .filter((value) => value && value.trim().length > 0)
    .join(' - ')
}

function toBusinessDetailRow(order: Pedido, linea?: PedidoLinea): RowRecord {
  return {
    'Almacén': order.nombre_almacen ?? '',
    Tipo: 'externo',
    LOG: '',
    Dispositivo: linea?.nombre_equipo ?? linea?.descripcion_equipo ?? linea?.codigo_equipo ?? '',
    Proveedor: 'norconsulting',
    'Fecha de solicitud': linea?.fecha_pedido ?? order.fecha ?? '',
    'Codigo de pedido proveedor': order.codigo,
    'Fecha de entrega esperada': linea?.fecha_reparto_deseada ?? order.fecha_reparto_deseada ?? '',
    Stock: '',
    Presupuesto: '',
    Unidades: linea?.cantidad ?? '',
    'Coste Estimado': linea?.total ?? '',
    'Solicitado a compras': '',
    'OK Compras': '',
    Pedido: 'existente',
    Motivo: linea ? buildMotivo(linea) : '',
    Solicitante: linea?.solicitante ?? order.nombre_usuario ?? order.persona_responsable ?? '',
    Ticket: '',
    'Fecha Recepcion': '',
    Observaciones: order.observaciones ?? '',
  }
}

export function PedidosPage() {
  const PAGE_SIZE = 25
  const [orders, setOrders] = useState<Pedido[]>([])
  const [meta, setMeta] = useState<PaginationMeta | null>(null)
  const [centers, setCenters] = useState<Almacen[]>([])
  const [states, setStates] = useState<EstadoCatalogItem[]>([])
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [centroId, setCentroId] = useState('')
  const [fechaDesde, setFechaDesde] = useState('')
  const [fechaHasta, setFechaHasta] = useState('')
  const [estadoId, setEstadoId] = useState('')
  const [page, setPage] = useState(1)

  const orderRows = useMemo(() => orders.map(toRow), [orders])
  const availableColumns = useMemo(() => Object.keys(orderRows[0] ?? {}), [orderRows])
  const [excludedColumns, setExcludedColumns] = useState<string[]>([])
  const selectedColumns = useMemo(
    () => availableColumns.filter((column) => !excludedColumns.includes(column)),
    [availableColumns, excludedColumns],
  )

  useEffect(() => {
    const loadCatalogs = async () => {
      const [centerResponse, stateResponse] = await Promise.all([
        fetchAlmacenes({ page: 1, pageSize: 200, activo: true }),
        fetchEstadosPedidos(),
      ])
      setCenters(centerResponse.data)
      setStates(stateResponse.data)
    }

    loadCatalogs().catch((loadError: unknown) => {
      setError(loadError instanceof Error ? loadError.message : 'No se han podido cargar los catálogos')
    })
  }, [])

  useEffect(() => {
    const loadOrders = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await fetchPedidos({
          centroId: centroId || undefined,
          fechaDesde: fechaDesde || undefined,
          fechaHasta: fechaHasta || undefined,
          estadoId: estadoId || undefined,
          page,
          pageSize: PAGE_SIZE,
          sort: 'fecha',
          order: 'desc',
        })
        setOrders(response.data)
        setMeta(response.meta)

        // Defensive fallback for inconsistent pagination metadata from upstream.
        if (page > 1 && response.data.length === 0) {
          setPage((current) => Math.max(1, current - 1))
        }
      } catch (loadError: unknown) {
        setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar los pedidos')
      } finally {
        setLoading(false)
      }
    }

    loadOrders().catch(() => undefined)
  }, [centroId, fechaDesde, fechaHasta, estadoId, page])

  const toggleColumn = (column: string) => {
    setExcludedColumns((current) =>
      current.includes(column) ? current.filter((item) => item !== column) : [...current, column],
    )
  }

  const canGoPrevious = page > 1 && !loading
  const canGoNext =
    !loading &&
    orders.length === PAGE_SIZE &&
    (meta ? page < meta.totalPages : true)

  const exportOrders = async () => {
    if (selectedColumns.length === 0) {
      setError('Selecciona al menos una columna para exportar')
      return
    }

    setExporting(true)
    setError(null)

    try {
      const allOrders = await fetchAllPages(fetchPedidos, {
        centroId: centroId || undefined,
        fechaDesde: fechaDesde || undefined,
        fechaHasta: fechaHasta || undefined,
        estadoId: estadoId || undefined,
        sort: 'fecha',
        order: 'desc',
      })
      const rows = allOrders.map(toRow)
      const csv = toCsv(rows, selectedColumns)
      downloadCsv('pedidos.csv', csv)
    } catch (exportError: unknown) {
      setError(exportError instanceof Error ? exportError.message : 'No se pudo exportar pedidos')
    } finally {
      setExporting(false)
    }
  }

  const exportOrdersForCompras = async () => {
    setExporting(true)
    setError(null)

    try {
      const allOrders = await fetchAllPages(fetchPedidos, {
        centroId: centroId || undefined,
        fechaDesde: fechaDesde || undefined,
        fechaHasta: fechaHasta || undefined,
        estadoId: estadoId || undefined,
        sort: 'fecha',
        order: 'desc',
      })

      const flattenedRows: RowRecord[] = []
      for (const order of allOrders) {
        const detail = await fetchPedidoDetail(order.id)
        if (detail.data.lineas.length === 0) {
          flattenedRows.push(toBusinessDetailRow(order))
          continue
        }

        flattenedRows.push(...detail.data.lineas.map((linea) => toBusinessDetailRow(order, linea)))
      }

      const csv = toDelimitedText(flattenedRows, [...DETAIL_EXPORT_COLUMNS], ';')
      downloadCsv('pedidos-para-compras.csv', csv)
    } catch (exportError: unknown) {
      setError(exportError instanceof Error ? exportError.message : 'No se pudo exportar pedidos para compras')
    } finally {
      setExporting(false)
    }
  }

  return (
    <section className="page">
      <header className="page-header">
        <h1>Pedidos</h1>
        <p>Consulta pedidos por centro, rango de fechas y estado.</p>
      </header>

      <div className="filters-grid">
        <label>
          Centro
          <select
            value={centroId}
            onChange={(event) => {
              setCentroId(event.target.value)
              setPage(1)
            }}
          >
            <option value="">Todos</option>
            {centers.map((center) => (
              <option key={center.id} value={center.id}>
                {center.nombre}
              </option>
            ))}
          </select>
        </label>

        <label>
          Estado
          <select
            value={estadoId}
            onChange={(event) => {
              setEstadoId(event.target.value)
              setPage(1)
            }}
          >
            <option value="">Todos</option>
            {states.map((state) => (
              <option key={state.id} value={state.id}>
                {state.nombre}
              </option>
            ))}
          </select>
        </label>

        <label>
          Fecha desde
          <input
            type="date"
            value={fechaDesde}
            onChange={(event) => {
              setFechaDesde(event.target.value)
              setPage(1)
            }}
          />
        </label>

        <label>
          Fecha hasta
          <input
            type="date"
            value={fechaHasta}
            onChange={(event) => {
              setFechaHasta(event.target.value)
              setPage(1)
            }}
          />
        </label>
      </div>

      <div className="actions-row">
        <button type="button" onClick={exportOrders} disabled={exporting}>
          Exportar personalizado
        </button>
        <button type="button" onClick={exportOrdersForCompras} disabled={exporting}>
          Exportar para compras
        </button>
        <button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={!canGoPrevious}>
          Anterior
        </button>
        <span>
          Pagina {meta?.page ?? page} de {meta?.totalPages ?? '-'} ({meta?.totalItems ?? '-'} pedidos)
        </span>
        <button type="button" onClick={() => setPage((value) => value + 1)} disabled={!canGoNext}>
          Siguiente
        </button>
      </div>

      <details className="panel">
        <summary>Seleccion de columnas para exportar</summary>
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

      {error ? <p className="error-message">{error}</p> : null}
      {loading ? <p>Cargando pedidos...</p> : null}

      <div className="table-shell">
        <table>
          <thead>
            <tr>
              <th>Detalle</th>
              <th>ID</th>
              <th>Codigo</th>
              <th>Centro</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link to={`/pedidos/${order.id}`}>Ver</Link>
                </td>
                <td>{order.id}</td>
                <td>{order.codigo}</td>
                <td>{order.nombre_almacen ?? '-'}</td>
                <td>{order.nombre_estado ?? order.id_estado}</td>
                <td>{formatDate(order.fecha)}</td>
                <td>{formatNumber(order.total)}</td>
              </tr>
            ))}
            {orders.length === 0 && !loading ? (
              <tr>
                <td colSpan={7}>No hay pedidos con los filtros aplicados.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  )
}
