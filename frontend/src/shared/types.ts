export interface PaginationMeta {
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
}

export interface PaginatedResponse<T> {
  meta: PaginationMeta
  data: T[]
}

export interface EstadoCatalogItem {
  id: number
  nombre: string
}

export interface Pedido {
  id: number
  codigo: string
  id_almacen: number
  nombre_almacen?: string | null
  id_estado: number
  nombre_estado?: string | null
  fecha: string
  fecha_alta?: string | null
  fecha_modificado?: string | null
  fecha_reparto_deseada?: string | null
  persona_responsable?: string | null
  id_usuario?: number | null
  nombre_usuario?: string | null
  observaciones?: string | null
  total?: number | null
  total_absoluto?: number | null
}

export interface PedidoLinea {
  id: number
  id_pedido: number
  codigo_pedido?: string | null
  id_estado: number
  nombre_estado?: string | null
  fecha_pedido?: string | null
  fecha_reparto_deseada?: string | null
  id_equipo?: number | null
  codigo_equipo?: string | null
  nombre_equipo?: string | null
  descripcion_equipo?: string | null
  cantidad?: number | null
  nombre_motivo?: string | null
  nombre_motivo_otros?: string | null
  solicitante?: string | null
  precio_unitario?: number | null
  total?: number | null
  comentarios_inditex?: string | null
  tracking?: string | null
}

export interface PedidoIncidencia {
  id: number
  id_pedido?: number | null
  codigo_pedido?: string | null
  id_pedido_linea?: number | null
  id_estado?: number | null
  nombre_estado?: string | null
  id_equipo?: number | null
  codigo_equipo?: string | null
  nombre_equipo?: string | null
  titulo?: string | null
  descripcion?: string | null
  respuesta?: string | null
  fecha_alta?: string | null
  fecha_modificado?: string | null
}

export interface PedidoDetalleResponse {
  data: {
    pedido: Pedido
    lineas: PedidoLinea[]
    incidencias: PedidoIncidencia[]
  }
}

export interface Almacen {
  id: number
  nombre: string
  activo?: boolean | null
  direccion_facturacion?: string | null
  direccion_reparto?: string | null
  id_pais?: number | null
  iso_2_pais?: string | null
  pais?: string | null
  id_tipologia?: number | null
  tipologia?: string | null
  vat_number?: string | null
}

export interface Equipo {
  id: number
  codigo: string
  modelo: string
  descripcion?: string | null
  id_categoria?: number | null
  categoria?: string | null
  precio?: number | null
  activo?: boolean | null
}

export interface Categoria {
  id: number
  nombre: string
  activo?: boolean | null
}

export type RowRecord = Record<string, string | number | boolean | null | undefined>
