"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import type { CategoriaMercado, OrdenProductos, TiendaMercado } from "@/dtos/mercado"
import {
  BarraFiltrosBusqueda,
  PillsFiltro,
  RangoPrecioFiltro,
  SeccionFiltroModal,
  TogglePillFiltro,
  type OpcionPillFiltro,
} from "@/shared/components/composed/barra-filtros-busqueda"
import { NativeSelect, NativeSelectOption } from "@/shared/components/ui/native-select"
import { validarRangoPrecio } from "@/shared/utils/dinero"

export type OrdenTiendasMercado = "productos_desc" | "nombre_asc" | "nombre_desc"
export type TipoProductoMercado = "" | "fisico" | "digital"

export type ConfigBuscadorMercado =
  | {
      modo: "productos"
      accion: string
      placeholder: string
      valorTexto?: string
      categoria?: string
      tienda?: string
      precioMin?: string
      precioMax?: string
      precioTope?: number
      tipo?: TipoProductoMercado
      soloStock?: boolean
      soloOferta?: boolean
      ratingMin?: string
      orden?: OrdenProductos
      categorias: CategoriaMercado[]
      tiendas: Pick<TiendaMercado, "nombre" | "subdominio">[]
    }
  | {
      modo: "tiendas"
      accion: string
      placeholder: string
      valorTexto?: string
      moneda?: string
      minProductos?: string
      soloConLogo?: boolean
      orden?: OrdenTiendasMercado
      monedasDisponibles: string[]
    }

const ORDENES_PRODUCTO: OpcionPillFiltro[] = [
  { valor: "recientes", etiqueta: "Más recientes" },
  { valor: "precio_asc", etiqueta: "Menor precio" },
  { valor: "precio_desc", etiqueta: "Mayor precio" },
  { valor: "mejor_calificados", etiqueta: "Mejor calificados" },
]

const TIPOS_PRODUCTO: OpcionPillFiltro[] = [
  { valor: "", etiqueta: "Todos" },
  { valor: "fisico", etiqueta: "Físicos" },
  { valor: "digital", etiqueta: "Digitales" },
]

const RATINGS_MINIMOS: OpcionPillFiltro[] = [
  { valor: "", etiqueta: "Cualquiera" },
  { valor: "4", etiqueta: "4★ o más" },
  { valor: "3", etiqueta: "3★ o más" },
]

const ORDENES_TIENDA: OpcionPillFiltro[] = [
  { valor: "productos_desc", etiqueta: "Más productos" },
  { valor: "nombre_asc", etiqueta: "Nombre (A–Z)" },
  { valor: "nombre_desc", etiqueta: "Nombre (Z–A)" },
]

const MIN_PRODUCTOS_OPCIONES: OpcionPillFiltro[] = [
  { valor: "", etiqueta: "Cualquier cantidad" },
  { valor: "1", etiqueta: "Al menos 1" },
  { valor: "3", etiqueta: "3 o más" },
  { valor: "5", etiqueta: "5 o más" },
  { valor: "10", etiqueta: "10 o más" },
]

function construirUrl(accion: string, entradas: Record<string, string | undefined>): string {
  const params = new URLSearchParams()
  for (const [clave, valor] of Object.entries(entradas)) {
    if (valor && valor.trim()) params.set(clave, valor.trim())
  }
  const query = params.toString()
  return query ? `${accion}?${query}` : accion
}

/**
 * Controlador cliente de la barra de búsqueda y modal de filtros para Mercado (`/mercado` y `/mercado/tiendas`).
 */
export function BuscadorFiltrosMercado({ config }: { config: ConfigBuscadorMercado }) {
  const router = useRouter()
  const valorInicial = config.valorTexto ?? ""

  const [texto, setTexto] = React.useState(valorInicial)
  const [prevValorInicial, setPrevValorInicial] = React.useState(valorInicial)
  if (valorInicial !== prevValorInicial) {
    setPrevValorInicial(valorInicial)
    setTexto(valorInicial)
  }

  const [modalAbierto, setModalAbierto] = React.useState(false)

  // Estado borrador para productos
  const [borradorCategoria, setBorradorCategoria] = React.useState("")
  const [borradorTienda, setBorradorTienda] = React.useState("")
  const [borradorPrecioMin, setBorradorPrecioMin] = React.useState("")
  const [borradorPrecioMax, setBorradorPrecioMax] = React.useState("")
  const [borradorTipo, setBorradorTipo] = React.useState<TipoProductoMercado>("")
  const [borradorSoloStock, setBorradorSoloStock] = React.useState(false)
  const [borradorSoloOferta, setBorradorSoloOferta] = React.useState(false)
  const [borradorRating, setBorradorRating] = React.useState("")
  const [borradorOrdenProd, setBorradorOrdenProd] = React.useState<OrdenProductos>("recientes")

  // Estado borrador para tiendas
  const [borradorMoneda, setBorradorMoneda] = React.useState("")
  const [borradorMinProductos, setBorradorMinProductos] = React.useState("")
  const [borradorSoloLogo, setBorradorSoloLogo] = React.useState(false)
  const [borradorOrdenTienda, setBorradorOrdenTienda] =
    React.useState<OrdenTiendasMercado>("productos_desc")

  const sincronizarBorrador = React.useCallback(() => {
    if (config.modo === "productos") {
      setBorradorCategoria(config.categoria ?? "")
      setBorradorTienda(config.tienda ?? "")
      setBorradorPrecioMin(config.precioMin ?? "")
      setBorradorPrecioMax(config.precioMax ?? "")
      setBorradorTipo(config.tipo ?? "")
      setBorradorSoloStock(Boolean(config.soloStock))
      setBorradorSoloOferta(Boolean(config.soloOferta))
      setBorradorRating(config.ratingMin ?? "")
      setBorradorOrdenProd(config.orden ?? "recientes")
    } else {
      setBorradorMoneda(config.moneda ?? "")
      setBorradorMinProductos(config.minProductos ?? "")
      setBorradorSoloLogo(Boolean(config.soloConLogo))
      setBorradorOrdenTienda(config.orden ?? "productos_desc")
    }
  }, [config])

  const manejarAbrirModal = (abierto: boolean) => {
    if (abierto) sincronizarBorrador()
    setModalAbierto(abierto)
  }

  const cantidadFiltrosActivos =
    config.modo === "productos"
      ? (config.categoria ? 1 : 0) +
        (config.tienda ? 1 : 0) +
        (config.precioMin || config.precioMax ? 1 : 0) +
        (config.tipo ? 1 : 0) +
        (config.soloStock ? 1 : 0) +
        (config.soloOferta ? 1 : 0) +
        (config.ratingMin ? 1 : 0) +
        (config.orden && config.orden !== "recientes" ? 1 : 0)
      : (config.moneda ? 1 : 0) +
        (config.minProductos ? 1 : 0) +
        (config.soloConLogo ? 1 : 0) +
        (config.orden && config.orden !== "productos_desc" ? 1 : 0)

  const puedeLimpiar = Boolean(texto.trim() || cantidadFiltrosActivos > 0)

  const errorPrecio =
    config.modo === "productos"
      ? validarRangoPrecio(borradorPrecioMin, borradorPrecioMax)
      : null

  const navegarProductos = (params: {
    q?: string
    categoria?: string
    tienda?: string
    precio_min?: string
    precio_max?: string
    tipo?: TipoProductoMercado
    stock?: boolean
    oferta?: boolean
    rating?: string
    orden?: OrdenProductos
  }) => {
    router.push(
      construirUrl(config.accion, {
        q: params.q,
        categoria: params.categoria,
        tienda: params.tienda,
        precio_min: params.precio_min,
        precio_max: params.precio_max,
        tipo: params.tipo || undefined,
        stock: params.stock ? "1" : undefined,
        oferta: params.oferta ? "1" : undefined,
        rating: params.rating,
        orden: params.orden && params.orden !== "recientes" ? params.orden : undefined,
      }),
    )
  }

  const navegarTiendas = (params: {
    q?: string
    moneda?: string
    min_productos?: string
    con_logo?: boolean
    orden?: OrdenTiendasMercado
  }) => {
    router.push(
      construirUrl(config.accion, {
        q: params.q,
        moneda: params.moneda,
        min_productos: params.min_productos,
        con_logo: params.con_logo ? "1" : undefined,
        orden: params.orden && params.orden !== "productos_desc" ? params.orden : undefined,
      }),
    )
  }

  const manejarBuscar = () => {
    if (config.modo === "productos") {
      navegarProductos({
        q: texto,
        categoria: config.categoria,
        tienda: config.tienda,
        precio_min: config.precioMin,
        precio_max: config.precioMax,
        tipo: config.tipo,
        stock: config.soloStock,
        oferta: config.soloOferta,
        rating: config.ratingMin,
        orden: config.orden,
      })
    } else {
      navegarTiendas({
        q: texto,
        moneda: config.moneda,
        min_productos: config.minProductos,
        con_logo: config.soloConLogo,
        orden: config.orden,
      })
    }
  }

  const manejarLimpiarTodo = () => {
    setTexto("")
    router.push(config.accion)
  }

  const manejarAplicarModal = () => {
    if (errorPrecio) return
    setModalAbierto(false)
    if (config.modo === "productos") {
      navegarProductos({
        q: texto,
        categoria: borradorCategoria || undefined,
        tienda: borradorTienda || undefined,
        precio_min: borradorPrecioMin.trim() || undefined,
        precio_max: borradorPrecioMax.trim() || undefined,
        tipo: borradorTipo,
        stock: borradorSoloStock,
        oferta: borradorSoloOferta,
        rating: borradorRating || undefined,
        orden: borradorOrdenProd,
      })
    } else {
      navegarTiendas({
        q: texto,
        moneda: borradorMoneda || undefined,
        min_productos: borradorMinProductos || undefined,
        con_logo: borradorSoloLogo,
        orden: borradorOrdenTienda,
      })
    }
  }

  const manejarLimpiarModal = () => {
    setModalAbierto(false)
    if (config.modo === "productos") {
      setBorradorCategoria("")
      setBorradorTienda("")
      setBorradorPrecioMin("")
      setBorradorPrecioMax("")
      setBorradorTipo("")
      setBorradorSoloStock(false)
      setBorradorSoloOferta(false)
      setBorradorRating("")
      setBorradorOrdenProd("recientes")
      navegarProductos({ q: texto })
    } else {
      setBorradorMoneda("")
      setBorradorMinProductos("")
      setBorradorSoloLogo(false)
      setBorradorOrdenTienda("productos_desc")
      navegarTiendas({ q: texto })
    }
  }

  return (
    <BarraFiltrosBusqueda
      variante="vidrio"
      dataTour="filtros"
      valorTexto={texto}
      alCambiarTexto={setTexto}
      placeholder={config.placeholder}
      alBuscar={manejarBuscar}
      alLimpiar={manejarLimpiarTodo}
      puedeLimpiar={puedeLimpiar}
      cantidadFiltrosActivos={cantidadFiltrosActivos}
      modalAbierto={modalAbierto}
      alCambiarModal={manejarAbrirModal}
      tituloModal={config.modo === "productos" ? "Filtrar productos" : "Filtrar tiendas"}
      descripcionModal={
        config.modo === "productos"
          ? "Ajusta categorías, precio, tipo de producto, ofertas, calificación u orden."
          : "Ordena o filtra las tiendas visibles del mercado."
      }
      alAplicarModal={manejarAplicarModal}
      alLimpiarModal={manejarLimpiarModal}
      deshabilitarAplicarModal={Boolean(errorPrecio)}
    >
      {config.modo === "productos" ? (
        <>
          <SeccionFiltroModal titulo="Ordenar por">
            <PillsFiltro
              ariaLabel="Ordenar productos"
              opciones={ORDENES_PRODUCTO}
              valor={borradorOrdenProd}
              alCambiar={(v) => setBorradorOrdenProd(v as OrdenProductos)}
            />
          </SeccionFiltroModal>

          <SeccionFiltroModal titulo="Rango de precio">
            <RangoPrecioFiltro
              precioMin={borradorPrecioMin}
              precioMax={borradorPrecioMax}
              precioTope={config.precioTope}
              alCambiarRango={(min, max) => {
                setBorradorPrecioMin(min)
                setBorradorPrecioMax(max)
              }}
              error={errorPrecio}
            />
          </SeccionFiltroModal>

          {config.categorias.length > 0 && (
            <SeccionFiltroModal titulo="Categoría">
              <PillsFiltro
                ariaLabel="Categorías"
                opciones={[
                  { valor: "", etiqueta: "Todas" },
                  ...config.categorias.map((c) => ({
                    valor: c.slug,
                    etiqueta: c.nombre,
                    detalle: String(c.cantidad_productos),
                  })),
                ]}
                valor={borradorCategoria}
                alCambiar={setBorradorCategoria}
              />
            </SeccionFiltroModal>
          )}

          <SeccionFiltroModal titulo="Tipo de producto">
            <PillsFiltro
              ariaLabel="Tipo de producto"
              opciones={TIPOS_PRODUCTO}
              valor={borradorTipo}
              alCambiar={(v) => setBorradorTipo(v as TipoProductoMercado)}
            />
          </SeccionFiltroModal>

          <SeccionFiltroModal titulo="Disponibilidad y descuentos">
            <div className="flex flex-wrap gap-2">
              <TogglePillFiltro
                etiqueta="Solo con stock"
                activo={borradorSoloStock}
                alCambiar={setBorradorSoloStock}
              />
              <TogglePillFiltro
                etiqueta="En oferta"
                activo={borradorSoloOferta}
                alCambiar={setBorradorSoloOferta}
              />
            </div>
          </SeccionFiltroModal>

          <SeccionFiltroModal titulo="Calificación mínima">
            <PillsFiltro
              ariaLabel="Calificación mínima"
              opciones={RATINGS_MINIMOS}
              valor={borradorRating}
              alCambiar={setBorradorRating}
            />
          </SeccionFiltroModal>

          {config.tiendas.length > 1 && (
            <SeccionFiltroModal titulo="Tienda">
              <NativeSelect
                aria-label="Filtrar por tienda"
                value={borradorTienda}
                onChange={(e) => setBorradorTienda(e.target.value)}
                className="w-full"
              >
                <NativeSelectOption value="">Todas las tiendas</NativeSelectOption>
                {config.tiendas.map((t) => (
                  <NativeSelectOption key={t.subdominio} value={t.subdominio}>
                    {t.nombre}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </SeccionFiltroModal>
          )}
        </>
      ) : (
        <>
          <SeccionFiltroModal titulo="Ordenar por">
            <PillsFiltro
              ariaLabel="Ordenar tiendas"
              opciones={ORDENES_TIENDA}
              valor={borradorOrdenTienda}
              alCambiar={(v) => setBorradorOrdenTienda(v as OrdenTiendasMercado)}
            />
          </SeccionFiltroModal>

          {config.monedasDisponibles.length > 1 && (
            <SeccionFiltroModal titulo="Moneda">
              <PillsFiltro
                ariaLabel="Moneda"
                opciones={[
                  { valor: "", etiqueta: "Todas" },
                  ...config.monedasDisponibles.map((m) => ({ valor: m, etiqueta: m })),
                ]}
                valor={borradorMoneda}
                alCambiar={setBorradorMoneda}
              />
            </SeccionFiltroModal>
          )}

          <SeccionFiltroModal titulo="Cantidad de productos">
            <PillsFiltro
              ariaLabel="Cantidad mínima de productos"
              opciones={MIN_PRODUCTOS_OPCIONES}
              valor={borradorMinProductos}
              alCambiar={setBorradorMinProductos}
            />
          </SeccionFiltroModal>

          <SeccionFiltroModal titulo="Presentación">
            <TogglePillFiltro
              etiqueta="Solo tiendas con logo"
              activo={borradorSoloLogo}
              alCambiar={setBorradorSoloLogo}
            />
          </SeccionFiltroModal>
        </>
      )}
    </BarraFiltrosBusqueda>
  )
}
