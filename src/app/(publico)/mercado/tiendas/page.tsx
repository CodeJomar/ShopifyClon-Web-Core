import { TarjetaTienda } from "@/modules/mercado/components/tarjeta-tienda"
import { ListadoMercado } from "@/modules/mercado/components/listado-mercado"
import type { OrdenTiendasMercado } from "@/modules/mercado/components/buscador-filtros-mercado"
import { listarTiendas } from "@/modules/mercado/datos"

// Datos vivos del mercado: no se prerenderiza al compilar.
export const dynamic = "force-dynamic"

export const metadata = { title: "Tiendas | OTemu", description: "Las tiendas independientes que venden en OTemu." }

type Params = {
  q?: string | string[]
  moneda?: string | string[]
  min_productos?: string | string[]
  con_logo?: string | string[]
  orden?: string | string[]
  pagina?: string | string[]
}

const uno = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v)
const TAMANO_PAGINA = 12
const ORDENES_TIENDAS: OrdenTiendasMercado[] = ["productos_desc", "nombre_asc", "nombre_desc"]

export default async function Tiendas({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams
  const q = uno(sp.q)?.trim() || undefined
  const moneda = uno(sp.moneda)?.trim().toUpperCase() || undefined
  const minProductosNum = Math.max(0, Number(uno(sp.min_productos)) || 0) || undefined
  const soloConLogo = uno(sp.con_logo) === "1"
  const ordenRaw = uno(sp.orden)
  const orden: OrdenTiendasMercado = ORDENES_TIENDAS.includes(ordenRaw as OrdenTiendasMercado)
    ? (ordenRaw as OrdenTiendasMercado)
    : "productos_desc"
  const pagina = Math.max(1, Number(uno(sp.pagina)) || 1)

  const usaFiltrosLocales = Boolean(moneda || minProductosNum || soloConLogo || orden !== "productos_desc")

  const base = await listarTiendas({ q, pagina: 0, tamano: 48 })
  const monedasDisponibles = Array.from(new Set(base.datos.map((t) => t.moneda))).sort()

  let datosPagina = base.datos
  let total = base.total
  let totalPaginas = base.total_paginas

  if (usaFiltrosLocales || base.total <= 48) {
    let filtradas = [...base.datos]
    if (moneda) filtradas = filtradas.filter((t) => t.moneda === moneda)
    if (minProductosNum) filtradas = filtradas.filter((t) => t.cantidad_productos >= minProductosNum)
    if (soloConLogo) filtradas = filtradas.filter((t) => Boolean(t.logo_url))

    if (orden === "nombre_asc") {
      filtradas.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
    } else if (orden === "nombre_desc") {
      filtradas.sort((a, b) => b.nombre.localeCompare(a.nombre, "es"))
    } else {
      filtradas.sort((a, b) => b.cantidad_productos - a.cantidad_productos || a.nombre.localeCompare(b.nombre, "es"))
    }

    total = filtradas.length
    totalPaginas = Math.max(1, Math.ceil(total / TAMANO_PAGINA))
    const inicio = (pagina - 1) * TAMANO_PAGINA
    datosPagina = filtradas.slice(inicio, inicio + TAMANO_PAGINA)
  } else {
    const paginado = await listarTiendas({ q, pagina: pagina - 1, tamano: TAMANO_PAGINA })
    datosPagina = paginado.datos
    total = paginado.total
    totalPaginas = paginado.total_paginas
  }

  const enlace = (n?: number) => {
    const p = new URLSearchParams()
    if (q) p.set("q", q)
    if (moneda) p.set("moneda", moneda)
    if (minProductosNum) p.set("min_productos", String(minProductosNum))
    if (soloConLogo) p.set("con_logo", "1")
    if (orden !== "productos_desc") p.set("orden", orden)
    if (n && n > 1) p.set("pagina", String(n))
    const texto = p.toString()
    return texto ? `/mercado/tiendas?${texto}` : "/mercado/tiendas"
  }

  const hayFiltros = Boolean(q || usaFiltrosLocales)

  return (
    <ListadoMercado
      titulo={q ? `Tiendas para «${q}»` : "Tiendas"}
      descripcion="Cada tienda es independiente: tiene su catálogo, sus precios y despacha sus propios pedidos."
      buscador={{
        modo: "tiendas",
        accion: "/mercado/tiendas",
        placeholder: "Buscar tiendas",
        valorTexto: q,
        moneda,
        minProductos: minProductosNum ? String(minProductosNum) : undefined,
        soloConLogo,
        orden,
        monedasDisponibles,
      }}
      resumen={`${total} ${total === 1 ? "tienda" : "tiendas"}${hayFiltros ? " con estos filtros" : ""}`}
      pagina={pagina}
      totalPaginas={totalPaginas}
      enlacePagina={(n) => enlace(n)}
      hayResultados={datosPagina.length > 0}
      vacio={{
        titulo: "No encontramos tiendas con esa búsqueda",
        texto: "Prueba con otro nombre o mira todas las tiendas.",
        enlace: "/mercado/tiendas",
        etiquetaEnlace: "Ver todas las tiendas",
      }}
    >
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {datosPagina.map((t) => (
          <li key={t.subdominio}>
            <TarjetaTienda tienda={t} />
          </li>
        ))}
      </ul>
    </ListadoMercado>
  )
}
