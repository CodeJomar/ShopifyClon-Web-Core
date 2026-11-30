import { TarjetaProducto } from "@/modules/mercado/components/tarjeta-producto"
import { ListadoMercado } from "@/modules/mercado/components/listado-mercado"
import type { TipoProductoMercado } from "@/modules/mercado/components/buscador-filtros-mercado"
import { conDetalleParaTarjeta, listarCategorias, listarProductos, listarTiendas } from "@/modules/mercado/datos"
import type { OrdenProductos } from "@/dtos/mercado"
import { calcularTopePrecio, parsearPrecioPositivo, tieneOferta } from "@/shared/utils/dinero"

// Datos vivos del mercado: no se prerenderiza al compilar.
export const dynamic = "force-dynamic"

export const metadata = { title: "Mercado | OTemu", description: "Productos de tiendas independientes en un solo lugar." }

type Params = {
  q?: string | string[]
  categoria?: string | string[]
  tienda?: string | string[]
  precio_min?: string | string[]
  precio_max?: string | string[]
  tipo?: string | string[]
  stock?: string | string[]
  oferta?: string | string[]
  rating?: string | string[]
  orden?: string | string[]
  pagina?: string | string[]
}

const uno = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v)

const ORDENES_VALIDOS: OrdenProductos[] = ["recientes", "precio_asc", "precio_desc", "mejor_calificados"]
const TAMANO_PAGINA = 12

export default async function Mercado({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams
  const q = uno(sp.q)?.trim() || undefined
  const categoria = uno(sp.categoria)?.trim() || undefined
  const tienda = uno(sp.tienda)?.trim() || undefined
  const precioMinRaw = uno(sp.precio_min)?.trim() || undefined
  const precioMaxRaw = uno(sp.precio_max)?.trim() || undefined

  const precioMinParsed = parsearPrecioPositivo(precioMinRaw)
  const precioMaxParsed = parsearPrecioPositivo(precioMaxRaw)
  const rangoValido =
    precioMinParsed === undefined || precioMaxParsed === undefined || precioMinParsed <= precioMaxParsed

  const precio_min = rangoValido ? precioMinParsed : undefined
  const precio_max = rangoValido ? precioMaxParsed : undefined

  const tipoRaw = uno(sp.tipo)
  const tipo: TipoProductoMercado = tipoRaw === "fisico" || tipoRaw === "digital" ? tipoRaw : ""
  const soloStock = uno(sp.stock) === "1"
  const soloOferta = uno(sp.oferta) === "1"
  const ratingRaw = uno(sp.rating)
  const ratingMinNum = ratingRaw === "4" || ratingRaw === "3" ? Number(ratingRaw) : undefined

  const ordenRaw = uno(sp.orden)
  const orden: OrdenProductos = ORDENES_VALIDOS.includes(ordenRaw as OrdenProductos)
    ? (ordenRaw as OrdenProductos)
    : "recientes"
  const pagina = Math.max(1, Number(uno(sp.pagina)) || 1)

  const usaFiltrosLocales = Boolean(tipo || soloStock || soloOferta || ratingMinNum !== undefined)

  const [primeraPagina, categorias, tiendasPagina, masCaro] = await Promise.all([
    listarProductos({
      q,
      categoria,
      tienda,
      precio_min,
      precio_max,
      orden,
      pagina: usaFiltrosLocales ? 0 : pagina - 1,
      tamano: usaFiltrosLocales ? 48 : TAMANO_PAGINA,
    }),
    listarCategorias(),
    listarTiendas({ tamano: 48 }),
    listarProductos({ orden: "precio_desc", tamano: 1 }),
  ])

  let productosLista = primeraPagina.datos
  let total = primeraPagina.total
  let totalPaginas = primeraPagina.total_paginas

  if (usaFiltrosLocales) {
    let acumulados = [...primeraPagina.datos]
    const paginasExtra = Math.min(primeraPagina.total_paginas, 4)
    if (paginasExtra > 1) {
      const restantes = await Promise.all(
        Array.from({ length: paginasExtra - 1 }, (_, i) =>
          listarProductos({
            q,
            categoria,
            tienda,
            precio_min,
            precio_max,
            orden,
            pagina: i + 1,
            tamano: 48,
          }),
        ),
      )
      for (const pag of restantes) acumulados.push(...pag.datos)
    }

    acumulados = acumulados.filter((p) => {
      if (tipo === "digital" && !p.es_digital) return false
      if (tipo === "fisico" && p.es_digital) return false
      if (soloStock && !p.hay_stock) return false
      if (soloOferta && !tieneOferta(p.precio_desde, p.precio_comparacion_desde, p.descuento_campana_porcentaje)) {
        return false
      }
      if (ratingMinNum !== undefined && (p.calificacion_promedio ?? 0) < ratingMinNum) return false
      return true
    })

    total = acumulados.length
    totalPaginas = Math.max(1, Math.ceil(total / TAMANO_PAGINA))
    const inicio = (pagina - 1) * TAMANO_PAGINA
    productosLista = acumulados.slice(inicio, inicio + TAMANO_PAGINA)
  }

  const datosConDetalle = await conDetalleParaTarjeta(productosLista)
  const precioTope = calcularTopePrecio(masCaro.datos[0]?.precio_desde)

  const enlace = (cambios: Record<string, string | undefined>) => {
    const p = new URLSearchParams()
    const base: Record<string, string | undefined> = {
      q,
      categoria,
      tienda,
      precio_min: precio_min !== undefined ? String(precio_min) : undefined,
      precio_max: precio_max !== undefined ? String(precio_max) : undefined,
      tipo: tipo || undefined,
      stock: soloStock ? "1" : undefined,
      oferta: soloOferta ? "1" : undefined,
      rating: ratingMinNum !== undefined ? String(ratingMinNum) : undefined,
      orden: orden === "recientes" ? undefined : orden,
      ...cambios,
    }
    for (const [k, v] of Object.entries(base)) if (v) p.set(k, v)
    const texto = p.toString()
    return texto ? `/mercado?${texto}` : "/mercado"
  }

  const categoriaActual = categorias.find((c) => c.slug === categoria)
  const hayFiltros = Boolean(
    q ||
      categoria ||
      tienda ||
      precio_min !== undefined ||
      precio_max !== undefined ||
      usaFiltrosLocales ||
      orden !== "recientes",
  )

  return (
    <ListadoMercado
      titulo={categoriaActual ? categoriaActual.nombre : q ? `Resultados para «${q}»` : "Mercado"}
      descripcion="Productos de tiendas independientes en un solo lugar. Agrega de varias tiendas y paga una sola vez."
      buscador={{
        modo: "productos",
        accion: "/mercado",
        placeholder: "Buscar productos",
        valorTexto: q,
        categoria,
        tienda,
        precioMin: precio_min !== undefined ? String(precio_min) : undefined,
        precioMax: precio_max !== undefined ? String(precio_max) : undefined,
        precioTope,
        tipo,
        soloStock,
        soloOferta,
        ratingMin: ratingMinNum !== undefined ? String(ratingMinNum) : undefined,
        orden,
        categorias,
        tiendas: tiendasPagina.datos.map((t) => ({ nombre: t.nombre, subdominio: t.subdominio })),
      }}
      resumen={`${total} ${total === 1 ? "producto" : "productos"}${hayFiltros ? " con estos filtros" : ""}`}
      pagina={pagina}
      totalPaginas={totalPaginas}
      enlacePagina={(n) => enlace({ pagina: n > 1 ? String(n) : undefined })}
      hayResultados={datosConDetalle.length > 0}
      vacio={{
        titulo: "No encontramos productos con esa búsqueda",
        texto: "Prueba con otra palabra o quita los filtros para ver todo el mercado.",
        enlace: "/mercado",
        etiquetaEnlace: "Ver todo el mercado",
      }}
    >
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {datosConDetalle.map((p) => (
          <li key={p.id}>
            <TarjetaProducto producto={p} className="h-full" />
          </li>
        ))}
      </ul>
    </ListadoMercado>
  )
}
