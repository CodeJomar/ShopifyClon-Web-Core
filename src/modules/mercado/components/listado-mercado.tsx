import * as React from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, SearchX } from "lucide-react"
import { claseBotonContorno, claseContenedor } from "@/shared/components/marketing/estilos"
import { cn } from "@/shared/utils/cn"
import {
  BuscadorFiltrosMercado,
  type ConfigBuscadorMercado,
} from "./buscador-filtros-mercado"

interface ListadoMercadoProps {
  titulo: string
  descripcion: React.ReactNode
  /** Configuración de la barra limpia de búsqueda y su modal de filtros. */
  buscador: ConfigBuscadorMercado
  /** Texto resumen sobre la grilla (por ejemplo, «12 productos»). */
  resumen: string
  /** Paginación (desde 1). */
  pagina: number
  totalPaginas: number
  enlacePagina: (pagina: number) => string
  /** Mensaje cuando no hay resultados. */
  vacio: { titulo: string; texto: string; enlace: string; etiquetaEnlace: string }
  hayResultados: boolean
  children: React.ReactNode
}

/**
 * Estructura común de las listas del mercado (productos y tiendas): título, barra limpia de búsqueda y filtros en modal, contenido y paginación.
 */
export function ListadoMercado({ titulo, descripcion, buscador, resumen, pagina, totalPaginas, enlacePagina, vacio, hayResultados, children }: ListadoMercadoProps) {
  return (
    <div className={cn(claseContenedor, "py-10 sm:py-14")}>
      <h1 className="text-[34px] font-extrabold leading-tight tracking-tight text-foreground sm:text-[44px]">{titulo}</h1>
      <p className="mt-2 max-w-2xl text-[15px] font-medium text-muted-foreground">{descripcion}</p>

      <div className="mt-8">
        <BuscadorFiltrosMercado config={buscador} />
      </div>

      <p className="mt-5 text-[13.5px] font-semibold text-muted-foreground">{resumen}</p>

      {hayResultados ? (
        <>
          <div className="mt-5" data-tour="cuadricula">{children}</div>
          <Paginacion pagina={pagina} totalPaginas={totalPaginas} enlacePagina={enlacePagina} />
        </>
      ) : (
        <div className="vidrio mt-6 flex flex-col items-center rounded-3xl px-6 py-16 text-center">
          <SearchX aria-hidden="true" className="size-10 text-muted-foreground" strokeWidth={1.5} />
          <h2 className="mt-4 text-[20px] font-extrabold tracking-tight text-foreground">{vacio.titulo}</h2>
          <p className="mt-1 max-w-md text-[14px] text-muted-foreground">{vacio.texto}</p>
          <Link href={vacio.enlace} className={cn(claseBotonContorno, "mt-6")}>
            {vacio.etiquetaEnlace}
          </Link>
        </div>
      )}
    </div>
  )
}

/** Páginas visibles: la primera, la última y las vecinas de la actual, con «…» donde se salta. */
function paginasVisibles(actual: number, total: number): (number | "…")[] {
  const set = new Set([1, total, actual - 1, actual, actual + 1].filter((n) => n >= 1 && n <= total))
  const orden = [...set].sort((a, b) => a - b)
  const salida: (number | "…")[] = []
  orden.forEach((n, i) => {
    if (i > 0 && n - orden[i - 1] > 1) salida.push("…")
    salida.push(n)
  })
  return salida
}

/** Paginación numerada: anterior, números y siguiente. La página actual lleva el resalte neón. */
export function Paginacion({ pagina, totalPaginas, enlacePagina }: { pagina: number; totalPaginas: number; enlacePagina: (pagina: number) => string }) {
  if (totalPaginas <= 1) return null
  const base = "flex size-10 items-center justify-center rounded-xl border text-[14px] font-bold outline-none transition-all"
  return (
    <nav aria-label="Paginación" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {pagina > 1 ? (
        <Link href={enlacePagina(pagina - 1)} aria-label="Página anterior" className={cn(base, "border-white/12 bg-white/[0.06] text-foreground hover:border-primary")}>
          <ChevronLeft aria-hidden="true" className="size-4" />
        </Link>
      ) : (
        <span aria-hidden="true" className={cn(base, "border-white/8 text-muted-foreground/40")}><ChevronLeft className="size-4" /></span>
      )}
      {paginasVisibles(pagina, totalPaginas).map((n, i) =>
        n === "…" ? (
          <span key={`p${i}`} aria-hidden="true" className="px-1 text-muted-foreground">…</span>
        ) : (
          <Link
            key={n}
            href={enlacePagina(n)}
            aria-label={`Página ${n}`}
            aria-current={n === pagina ? "page" : undefined}
            className={cn(base, n === pagina ? "border-transparent bg-primary text-sobre-marca shadow-[0_0_22px_-4px_rgb(0_230_153/0.8)]" : "border-white/12 bg-white/[0.06] text-foreground hover:border-primary")}
          >
            {n}
          </Link>
        ),
      )}
      {pagina < totalPaginas ? (
        <Link href={enlacePagina(pagina + 1)} aria-label="Página siguiente" className={cn(base, "border-white/12 bg-white/[0.06] text-foreground hover:border-primary")}>
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      ) : (
        <span aria-hidden="true" className={cn(base, "border-white/8 text-muted-foreground/40")}><ChevronRight className="size-4" /></span>
      )}
    </nav>
  )
}
