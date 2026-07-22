import type {
  Almacen,
  Categoria,
  Equipo,
  EstadoCatalogItem,
  PaginatedResponse,
  Pedido,
  PedidoDetalleResponse,
  PedidoIncidencia,
} from './types'

const API_BASE_URL = import.meta.env.VITE_PROXY_BASE_URL ?? 'http://localhost:8787/api'

function cleanParams(params: Record<string, string | number | boolean | undefined>) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === '') {
      return
    }
    query.set(key, String(value))
  })
  return query
}

async function fetchJson<T>(path: string, params: Record<string, string | number | boolean | undefined> = {}) {
  const query = cleanParams(params)
  const requestUrl = `${API_BASE_URL}${path}${query.size > 0 ? `?${query.toString()}` : ''}`

  const response = await fetch(requestUrl)
  if (!response.ok) {
    const text = await response.text()
    throw new Error(`API request failed (${response.status}): ${text}`)
  }

  return (await response.json()) as T
}

export async function fetchPedidos(params: Record<string, string | number | boolean | undefined>) {
  return fetchJson<PaginatedResponse<Pedido>>('/v1/pedidos', params)
}

export async function fetchPedidoDetail(id: number) {
  return fetchJson<PedidoDetalleResponse>('/v1/pedidos/detail', { id })
}

export async function fetchPedidosIncidencias(
  params: Record<string, string | number | boolean | undefined>,
) {
  return fetchJson<PaginatedResponse<PedidoIncidencia>>('/v1/pedidos-incidencias', params)
}

export async function fetchAlmacenes(params: Record<string, string | number | boolean | undefined>) {
  return fetchJson<PaginatedResponse<Almacen>>('/v1/almacenes', params)
}

export async function fetchEquipos(params: Record<string, string | number | boolean | undefined>) {
  return fetchJson<PaginatedResponse<Equipo>>('/v1/equipos', params)
}

export async function fetchCategorias(params: Record<string, string | number | boolean | undefined> = {}) {
  return fetchJson<PaginatedResponse<Categoria>>('/v1/categorias', params)
}

export async function fetchEstadosPedidos() {
  return fetchJson<{ data: EstadoCatalogItem[] }>('/v1/estados-pedidos')
}

export async function fetchEstadosPedidosLineas() {
  return fetchJson<{ data: EstadoCatalogItem[] }>('/v1/estados-pedidos-lineas')
}

export async function fetchAllPages<T>(
  fetchPage: (params: Record<string, string | number | boolean | undefined>) => Promise<PaginatedResponse<T>>,
  initialParams: Record<string, string | number | boolean | undefined>,
) {
  const firstPage = await fetchPage({ ...initialParams, page: 1, pageSize: 200 })
  const data = [...firstPage.data]

  for (let page = 2; page <= firstPage.meta.totalPages; page += 1) {
    const pageResponse = await fetchPage({ ...initialParams, page, pageSize: 200 })
    data.push(...pageResponse.data)
  }

  return data
}
