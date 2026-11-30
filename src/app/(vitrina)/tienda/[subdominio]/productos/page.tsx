import { notFound } from "next/navigation"
import type { Metadata } from "next"

import type { OrdenProductosVitrina } from "@/dtos/vitrina"
import { esErrorApi } from "@/lib/api/error-api"
import {
  obtenerCategorias,
  obtenerProductos,
  obtenerTienda,
} from "@/modules/vitrina/actions/vitrina.actions"
import { FiltrosCatalogo } from "@/modules/vitrina/components/filtros-catalogo"
import { PaginacionCatalogo } from "@/modules/vitrina/components/paginacion-catalogo"
import { GrillaProductos } from "@/modules/vitrina/components/grilla-productos"
import { normalizarApariencia } from "@/modules/apariencia/catalogo"
import { EstadoVacioCatalogo } from "@/modules/vitrina/components/estado-vacio-catalogo"
import {
  aCentimos,
  calcularTopePrecio,
  desdeCentimos,
  parsearPrecioPositivo,
  tieneOferta,
} from "@/shared/utils/dinero"

interface CatalogoPageProps {
  params: Promise<{ subdominio: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

const ORDENES_VALIDOS: OrdenProductosVitrina[] = [
  "recientes",
  "precio_asc",
  "precio_desc",
  "mejor_calificados",
]

const TAMANO_PAGINA_VITRINA = 20

export async function generateMetadata({ params }: CatalogoPageProps): Promise<Metadata> {
  const { subdominio } = await params

  try {
    const tienda = await obtenerTienda(subdominio)
    return {
      title: `Catálogo · ${tienda.nombre}`,
      description: `Explora el catálogo completo de ${tienda.nombre} en OTemu.`,
      openGraph: {
        title: `Catálogo · ${tienda.nombre}`,
        description: `Explora el catálogo completo de ${tienda.nombre} en OTemu.`,
      },
    }
  } catch {
    return {
      title: "Catálogo de productos · OTemu",
    }
  }
}

export default async function CatalogoVitrinaPage({ params, searchParams }: CatalogoPageProps) {
  const { subdominio } = await params
  const query = await searchParams

  let tienda
  try {
    tienda = await obtenerTienda(subdominio)
  } catch (error) {
    if (esErrorApi(error) && error.estado === 404) {
      notFound()
    }
    throw error
  }

  const texto = typeof query.texto === "string" ? query.texto.trim() || undefined : undefined
  const categoria = typeof query.categoria === "string" ? query.categoria.trim() || undefined : undefined
  const precioMinParsed =
    typeof query.precio_min === "string" ? parsearPrecioPositivo(query.precio_min) : undefined
  const precioMaxParsed =
    typeof query.precio_max === "string" ? parsearPrecioPositivo(query.precio_max) : undefined
  const rangoValido =
    precioMinParsed === undefined || precioMaxParsed === undefined || precioMinParsed <= precioMaxParsed

  const precioMin = rangoValido ? precioMinParsed : undefined
  const precioMax = rangoValido ? precioMaxParsed : undefined
  const soloDisponibles = query.disponible === "1" || query.disponible === "true"
  const soloOferta = query.oferta === "1" || query.oferta === "true"
  const ratingRaw = typeof query.rating === "string" ? query.rating : undefined
  const ratingMinNum = ratingRaw === "4" || ratingRaw === "3" ? Number(ratingRaw) : undefined

  const ordenRaw = typeof query.orden === "string" ? query.orden : "recientes"
  const orden: OrdenProductosVitrina = ORDENES_VALIDOS.includes(ordenRaw as OrdenProductosVitrina)
    ? (ordenRaw as OrdenProductosVitrina)
    : "recientes"
  const pagina = query.pagina ? Math.max(0, parseInt(String(query.pagina), 10) || 0) : 0

  const usaFiltrosLocales = Boolean(
    precioMin !== undefined ||
      precioMax !== undefined ||
      soloDisponibles ||
      soloOferta ||
      ratingMinNum !== undefined,
  )

  const vacioPaginado = {
    datos: [],
    total: 0,
    pagina_actual: 0,
    tamano_pagina: TAMANO_PAGINA_VITRINA,
    total_paginas: 0,
    tiene_mas_paginas: false,
    marca_tiempo: new Date().toISOString(),
  }

  const [categorias, primeraPagina, masCaro] = await Promise.all([
    obtenerCategorias(subdominio).catch(() => []),
    obtenerProductos(subdominio, {
      pagina: usaFiltrosLocales ? 0 : pagina,
      texto,
      categoria,
      orden,
    }).catch(() => vacioPaginado),
    obtenerProductos(subdominio, {
      pagina: 0,
      orden: "precio_desc",
    }).catch(() => vacioPaginado),
  ])

  let paginado = primeraPagina

  if (usaFiltrosLocales) {
    let acumulados = [...primeraPagina.datos]
    const totalPaginasApi = Math.min(primeraPagina.total_paginas, 10)
    if (totalPaginasApi > 1) {
      const restantes = await Promise.all(
        Array.from({ length: totalPaginasApi - 1 }, (_, i) =>
          obtenerProductos(subdominio, {
            pagina: i + 1,
            texto,
            categoria,
            orden,
          }).catch(() => vacioPaginado),
        ),
      )
      for (const p of restantes) acumulados.push(...p.datos)
    }

    const minCentimos =
      precioMin !== undefined ? aCentimos(desdeCentimos(Math.round(precioMin * 100))) : undefined
    const maxCentimos =
      precioMax !== undefined ? aCentimos(desdeCentimos(Math.round(precioMax * 100))) : undefined

    acumulados = acumulados.filter((prod) => {
      if (soloDisponibles && !prod.disponible) return false
      if (soloOferta && !tieneOferta(prod.precio_minimo, prod.precio_comparacion, prod.descuento_campana_porcentaje)) {
        return false
      }
      if (ratingMinNum !== undefined && (prod.calificacion_promedio ?? 0) < ratingMinNum) return false
      const precioTexto =
        typeof prod.precio_minimo === "number"
          ? prod.precio_minimo.toFixed(2)
          : String(prod.precio_minimo)
      const centimos = aCentimos(precioTexto)
      if (minCentimos !== undefined && centimos < minCentimos) return false
      if (maxCentimos !== undefined && centimos > maxCentimos) return false
      return true
    })

    const totalFiltrados = acumulados.length
    const totalPaginas = Math.ceil(totalFiltrados / TAMANO_PAGINA_VITRINA)
    const paginaSegura = totalPaginas > 0 ? Math.min(pagina, totalPaginas - 1) : 0
    const inicio = paginaSegura * TAMANO_PAGINA_VITRINA

    paginado = {
      datos: acumulados.slice(inicio, inicio + TAMANO_PAGINA_VITRINA),
      total: totalFiltrados,
      pagina_actual: paginaSegura,
      tamano_pagina: TAMANO_PAGINA_VITRINA,
      total_paginas: totalPaginas,
      tiene_mas_paginas: paginaSegura + 1 < totalPaginas,
      marca_tiempo: primeraPagina.marca_tiempo,
    }
  }

  const precioMasAlto = masCaro.datos[0]?.precio_minimo
  const precioTope = calcularTopePrecio(
    precioMasAlto === undefined ? undefined : Number(precioMasAlto),
  )

  const tieneFiltros = Boolean(
    texto ||
      categoria ||
      usaFiltrosLocales ||
      (orden && orden !== "recientes"),
  )
  const productos = paginado.datos

  return (
    <div className="flex flex-col gap-6">
      {/* Encabezado del catálogo */}
      <div className="flex flex-col gap-1 pb-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Catálogo de productos
        </h1>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Encuentra todos los productos disponibles en {tienda.nombre}
        </p>
      </div>

      {/* Barra limpia de búsqueda + modal de filtros */}
      <FiltrosCatalogo
        categorias={categorias}
        moneda={tienda.moneda}
        textoInicial={texto ?? ""}
        categoriaInicial={categoria ?? ""}
        precioMinInicial={precioMin !== undefined ? String(precioMin) : ""}
        precioMaxInicial={precioMax !== undefined ? String(precioMax) : ""}
        precioTope={precioTope}
        soloDisponiblesInicial={soloDisponibles}
        soloOfertaInicial={soloOferta}
        ratingMinInicial={ratingMinNum !== undefined ? String(ratingMinNum) : ""}
        ordenInicial={orden}
      />

      <p className="text-[13px] font-semibold text-muted-foreground">
        {paginado.total} {paginado.total === 1 ? "producto" : "productos"}
        {tieneFiltros ? " con estos filtros" : ""}
      </p>

      {/* Listado de productos o estado vacío */}
      {productos.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 sm:p-12 shadow-isla">
          <EstadoVacioCatalogo subdominio={subdominio} tieneFiltros={tieneFiltros} />
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          <GrillaProductos
            productos={productos}
            subdominio={subdominio}
            moneda={tienda.moneda}
            diseno={normalizarApariencia(tienda.apariencia).diseno}
          />

          {/* Barra de paginación */}
          <PaginacionCatalogo
            paginaActual={paginado.pagina_actual}
            totalPaginas={paginado.total_paginas}
            total={paginado.total}
            porPagina={paginado.tamano_pagina}
            className="rounded-2xl border border-border bg-card p-4 shadow-isla"
          />
        </div>
      )}
    </div>
  )
}
