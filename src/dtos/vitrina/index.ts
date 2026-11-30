import type { AparienciaTienda } from "@/modules/apariencia/catalogo"
import type { Dinero } from "@/dtos/core/dinero"

/** Tienda pública de la vitrina (GET /vitrina/{subdominio}). TIE-009 */
export interface TiendaVitrina {
  nombre: string
  subdominio: string
  moneda: string
  correo_contacto: string
  precios_incluyen_impuesto: boolean
  /** Apariencia elegida por el propietario; ausente en tiendas antiguas (se usan los valores por defecto). */
  apariencia?: Partial<AparienciaTienda>
}

/** Categoría pública de la vitrina (GET /vitrina/{subdominio}/categorias). */
export interface CategoriaVitrina {
  nombre: string
  identificador_url: string
}

/** Orden de productos permitido en el catálogo. */
export type OrdenProductosVitrina = "recientes" | "precio_asc" | "precio_desc" | "mejor_calificados"

/** Resumen de producto para tarjetas y listado (GET /vitrina/{subdominio}/productos). CAT-011 */
export interface ProductoResumenVitrina {
  titulo: string
  identificador_url: string
  precio_minimo: Dinero | number
  precio_comparacion?: Dinero | number | null
  /** Campaña vigente (entero) y su código: `precio_minimo` ya viene con el descuento. */
  descuento_campana_porcentaje?: number
  campana?: string
  imagen_principal?: string | null
  disponible: boolean
  calificacion_promedio?: number | null
  cantidad_resenas?: number
}

/** Variante de un producto en el detalle. */
export interface VarianteVitrina {
  id: string
  titulo: string
  precio: Dinero | number
  precio_comparacion?: Dinero | number | null
  /** Campaña vigente (entero) y su código: el precio ya viene con el descuento. */
  descuento_campana_porcentaje?: number
  campana?: string
  disponible: boolean
  requiere_envio: boolean
}

/** Imagen de un producto en el detalle. */
export interface ImagenVitrina {
  url_imagen: string
  texto_alternativo?: string | null
  variante_id?: string | null
  posicion: number
}

/** Detalle completo de un producto (GET /vitrina/{subdominio}/productos/{slug}). */
export interface ProductoDetalleVitrina {
  titulo: string
  identificador_url: string
  descripcion?: string | null
  categorias: CategoriaVitrina[]
  variantes: VarianteVitrina[]
  imagenes: ImagenVitrina[]
  calificacion_promedio?: number | null
  cantidad_resenas?: number
}

/** Filtros para consultar productos en la vitrina. */
export interface FiltrosProductosVitrina {
  pagina?: number
  texto?: string
  categoria?: string
  orden?: OrdenProductosVitrina
}
