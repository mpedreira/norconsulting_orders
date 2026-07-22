import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchPedidoDetail } from '../../shared/api'
import { formatDate, formatNumber } from '../../shared/format'
import type { PedidoDetalleResponse } from '../../shared/types'

export function PedidoDetallePage() {
  const { id } = useParams<{ id: string }>()
  const [detail, setDetail] = useState<PedidoDetalleResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) {
      return
    }

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        setDetail(await fetchPedidoDetail(Number(id)))
      } catch (loadError: unknown) {
        setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el detalle')
      } finally {
        setLoading(false)
      }
    }

    load().catch(() => undefined)
  }, [id])

  return (
    <section className="page">
      <header className="page-header">
        <h1>Detalle de pedido</h1>
        <p>
          <Link to="/pedidos">Volver al listado</Link>
        </p>
      </header>

      {loading ? <p>Cargando detalle...</p> : null}
      {error ? <p className="error-message">{error}</p> : null}

      {detail ? (
        <>
          <article className="panel">
            <h2>Cabecera</h2>
            <p>
              Pedido {detail.data.pedido.codigo} ({detail.data.pedido.id})
            </p>
            <p>Centro: {detail.data.pedido.nombre_almacen ?? '-'}</p>
            <p>Estado: {detail.data.pedido.nombre_estado ?? detail.data.pedido.id_estado}</p>
            <p>Fecha: {formatDate(detail.data.pedido.fecha)}</p>
            <p>Total: {formatNumber(detail.data.pedido.total)}</p>
          </article>

          <article className="panel">
            <h2>Lineas</h2>
            <div className="table-shell">
              <table>
                <thead>
                  <tr>
                    <th>ID linea</th>
                    <th>Equipo</th>
                    <th>Estado</th>
                    <th>Cantidad</th>
                    <th>Precio unitario</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.data.lineas.map((linea) => (
                    <tr key={linea.id}>
                      <td>{linea.id}</td>
                      <td>{linea.nombre_equipo ?? linea.codigo_equipo ?? '-'}</td>
                      <td>{linea.nombre_estado ?? linea.id_estado}</td>
                      <td>{linea.cantidad ?? '-'}</td>
                      <td>{formatNumber(linea.precio_unitario)}</td>
                      <td>{formatNumber(linea.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="panel">
            <h2>Incidencias</h2>
            <div className="table-shell">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Estado</th>
                    <th>Titulo</th>
                    <th>Descripcion</th>
                    <th>Respuesta</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.data.incidencias.map((incidencia) => (
                    <tr key={incidencia.id}>
                      <td>{incidencia.id}</td>
                      <td>{incidencia.nombre_estado ?? incidencia.id_estado ?? '-'}</td>
                      <td>{incidencia.titulo ?? '-'}</td>
                      <td>{incidencia.descripcion ?? '-'}</td>
                      <td>{incidencia.respuesta ?? '-'}</td>
                    </tr>
                  ))}
                  {detail.data.incidencias.length === 0 ? (
                    <tr>
                      <td colSpan={5}>No hay incidencias para este pedido.</td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </article>
        </>
      ) : null}
    </section>
  )
}
