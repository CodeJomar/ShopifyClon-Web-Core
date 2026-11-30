"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"

import type { CategoriaVitrina, OrdenProductosVitrina } from "@/dtos/vitrina"
import {
  BarraFiltrosBusqueda,
  PillsFiltro,
  RangoPrecioFiltro,
  SeccionFiltroModal,
  TogglePillFiltro,
  type OpcionPillFiltro,
} from "@/shared/components/composed/barra-filtros-busqueda"
import { validarRangoPrecio } from "@/shared/utils/dinero"

interface FiltrosCatalogoProps {
  categorias: CategoriaVitrina[]
  moneda?: string
  textoInicial?: string
  categoriaInicial?: string
  precioMinInicial?: string
  precioMaxInicial?: string
  precioTope?: number
  soloDisponiblesInicial?: boolean
  soloOfertaInicial?: boolean
  ratingMinInicial?: string
  ordenInicial?: OrdenProductosVitrina
}

const ORDENES: OpcionPillFiltro[] = [
  { valor: "recientes", etiqueta: "Más recientes" },
  { valor: "precio_asc", etiqueta: "Menor precio" },
  { valor: "precio_desc", etiqueta: "Mayor precio" },
  { valor: "mejor_calificados", etiqueta: "Mejor calificados" },
]

const RATINGS_MINIMOS: OpcionPillFiltro[] = [
  { valor: "", etiqueta: "Cualquiera" },
  { valor: "4", etiqueta: "4★ o más" },
  { valor: "3", etiqueta: "3★ o más" },
]

export function FiltrosCatalogo({
  categorias,
  moneda = "PEN",
  textoInicial = "",
  categoriaInicial = "",
  precioMinInicial = "",
  precioMaxInicial = "",
  precioTope = 500,
  soloDisponiblesInicial = false,
  soloOfertaInicial = false,
  ratingMinInicial = "",
  ordenInicial = "recientes",
}: FiltrosCatalogoProps) {
  const router = useRouter()
  const pathname = usePathname()

  const [texto, setTexto] = React.useState(textoInicial)
  const [prevTextoInicial, setPrevTextoInicial] = React.useState(textoInicial)
  if (textoInicial !== prevTextoInicial) {
    setPrevTextoInicial(textoInicial)
    setTexto(textoInicial)
  }

  const [modalAbierto, setModalAbierto] = React.useState(false)
  const [borradorCategoria, setBorradorCategoria] = React.useState(categoriaInicial)
  const [borradorPrecioMin, setBorradorPrecioMin] = React.useState(precioMinInicial)
  const [borradorPrecioMax, setBorradorPrecioMax] = React.useState(precioMaxInicial)
  const [borradorDisponibles, setBorradorDisponibles] = React.useState(soloDisponiblesInicial)
  const [borradorOferta, setBorradorOferta] = React.useState(soloOfertaInicial)
  const [borradorRating, setBorradorRating] = React.useState(ratingMinInicial)
  const [borradorOrden, setBorradorOrden] = React.useState<OrdenProductosVitrina>(ordenInicial)

  const abrirModal = (abierto: boolean) => {
    if (abierto) {
      setBorradorCategoria(categoriaInicial)
      setBorradorPrecioMin(precioMinInicial)
      setBorradorPrecioMax(precioMaxInicial)
      setBorradorDisponibles(soloDisponiblesInicial)
      setBorradorOferta(soloOfertaInicial)
      setBorradorRating(ratingMinInicial)
      setBorradorOrden(ordenInicial)
    }
    setModalAbierto(abierto)
  }

  const navegar = (valores: {
    texto?: string
    categoria?: string
    precioMin?: string
    precioMax?: string
    soloDisponibles?: boolean
    soloOferta?: boolean
    ratingMin?: string
    orden?: OrdenProductosVitrina
  }) => {
    const params = new URLSearchParams()
    if (valores.texto?.trim()) params.set("texto", valores.texto.trim())
    if (valores.categoria?.trim()) params.set("categoria", valores.categoria.trim())
    if (valores.precioMin?.trim()) params.set("precio_min", valores.precioMin.trim())
    if (valores.precioMax?.trim()) params.set("precio_max", valores.precioMax.trim())
    if (valores.soloDisponibles) params.set("disponible", "1")
    if (valores.soloOferta) params.set("oferta", "1")
    if (valores.ratingMin?.trim()) params.set("rating", valores.ratingMin.trim())
    if (valores.orden && valores.orden !== "recientes") params.set("orden", valores.orden)

    const query = params.toString()
    router.push(query ? `${pathname}?${query}` : pathname)
  }

  const errorPrecio = validarRangoPrecio(borradorPrecioMin, borradorPrecioMax)

  const cantidadFiltrosActivos =
    (categoriaInicial ? 1 : 0) +
    (precioMinInicial || precioMaxInicial ? 1 : 0) +
    (soloDisponiblesInicial ? 1 : 0) +
    (soloOfertaInicial ? 1 : 0) +
    (ratingMinInicial ? 1 : 0) +
    (ordenInicial && ordenInicial !== "recientes" ? 1 : 0)

  const puedeLimpiar = Boolean(texto.trim() || cantidadFiltrosActivos > 0)

  const manejarBuscar = () => {
    navegar({
      texto,
      categoria: categoriaInicial,
      precioMin: precioMinInicial,
      precioMax: precioMaxInicial,
      soloDisponibles: soloDisponiblesInicial,
      soloOferta: soloOfertaInicial,
      ratingMin: ratingMinInicial,
      orden: ordenInicial,
    })
  }

  const manejarLimpiarTodo = () => {
    setTexto("")
    router.push(pathname)
  }

  const manejarAplicarModal = () => {
    if (errorPrecio) return
    setModalAbierto(false)
    navegar({
      texto,
      categoria: borradorCategoria,
      precioMin: borradorPrecioMin,
      precioMax: borradorPrecioMax,
      soloDisponibles: borradorDisponibles,
      soloOferta: borradorOferta,
      ratingMin: borradorRating,
      orden: borradorOrden,
    })
  }

  const manejarLimpiarModal = () => {
    setBorradorCategoria("")
    setBorradorPrecioMin("")
    setBorradorPrecioMax("")
    setBorradorDisponibles(false)
    setBorradorOferta(false)
    setBorradorRating("")
    setBorradorOrden("recientes")
    setModalAbierto(false)
    navegar({ texto })
  }

  return (
    <BarraFiltrosBusqueda
      variante="tarjeta"
      valorTexto={texto}
      alCambiarTexto={setTexto}
      placeholder="Buscar productos..."
      alBuscar={manejarBuscar}
      alLimpiar={manejarLimpiarTodo}
      puedeLimpiar={puedeLimpiar}
      cantidadFiltrosActivos={cantidadFiltrosActivos}
      modalAbierto={modalAbierto}
      alCambiarModal={abrirModal}
      tituloModal="Filtrar catálogo"
      descripcionModal="Filtra por precio, categoría, disponibilidad, ofertas, calificación u orden."
      alAplicarModal={manejarAplicarModal}
      alLimpiarModal={manejarLimpiarModal}
      deshabilitarAplicarModal={Boolean(errorPrecio)}
    >
      <SeccionFiltroModal titulo="Ordenar por">
        <PillsFiltro
          ariaLabel="Ordenar productos"
          opciones={ORDENES}
          valor={borradorOrden}
          alCambiar={(v) => setBorradorOrden(v as OrdenProductosVitrina)}
        />
      </SeccionFiltroModal>

      <SeccionFiltroModal titulo="Rango de precio">
        <RangoPrecioFiltro
          precioMin={borradorPrecioMin}
          precioMax={borradorPrecioMax}
          precioTope={precioTope}
          moneda={moneda}
          alCambiarRango={(min, max) => {
            setBorradorPrecioMin(min)
            setBorradorPrecioMax(max)
          }}
          error={errorPrecio}
        />
      </SeccionFiltroModal>

      {categorias.length > 0 && (
        <SeccionFiltroModal titulo="Categoría">
          <PillsFiltro
            ariaLabel="Categorías"
            opciones={[
              { valor: "", etiqueta: "Todas" },
              ...categorias.map((c) => ({
                valor: c.identificador_url,
                etiqueta: c.nombre,
              })),
            ]}
            valor={borradorCategoria}
            alCambiar={setBorradorCategoria}
          />
        </SeccionFiltroModal>
      )}

      <SeccionFiltroModal titulo="Disponibilidad y descuentos">
        <div className="flex flex-wrap gap-2">
          <TogglePillFiltro
            etiqueta="Solo con stock"
            activo={borradorDisponibles}
            alCambiar={setBorradorDisponibles}
          />
          <TogglePillFiltro
            etiqueta="En oferta"
            activo={borradorOferta}
            alCambiar={setBorradorOferta}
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
    </BarraFiltrosBusqueda>
  )
}
