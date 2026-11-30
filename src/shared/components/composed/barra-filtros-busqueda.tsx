"use client"

import * as React from "react"
import { Check, RotateCcw, Search, SlidersHorizontal } from "lucide-react"

import { Button } from "@/shared/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog"
import { Input } from "@/shared/components/ui/input"
import { FloatingInput } from "@/shared/components/composed/floating-input"
import { Slider } from "@/shared/components/ui/slider"
import { cn } from "@/shared/utils/cn"
import { formatearDinero, parsearPrecioPositivo } from "@/shared/utils/dinero"

export interface BarraFiltrosBusquedaProps {
  /** Estilo visual del contenedor: "vidrio" para Mercado, "tarjeta" para la vitrina de tienda. */
  variante?: "vidrio" | "tarjeta"
  valorTexto: string
  alCambiarTexto: (valor: string) => void
  placeholder: string
  alBuscar: () => void
  alLimpiar: () => void
  puedeLimpiar: boolean
  cantidadFiltrosActivos: number
  modalAbierto: boolean
  alCambiarModal: (abierto: boolean) => void
  tituloModal?: string
  descripcionModal?: string
  alAplicarModal: () => void
  alLimpiarModal: () => void
  deshabilitarAplicarModal?: boolean
  dataTour?: string
  children: React.ReactNode
}

/**
 * Barra de búsqueda limpia compartida entre Mercado y Tienda:
 * `[ Input de buscar ] | [ Filtros ] | [ Limpiar ] | [ Buscar ]`.
 * El botón «Filtros» abre un diálogo modal con las opciones de filtrado.
 */
export function BarraFiltrosBusqueda({
  variante = "tarjeta",
  valorTexto,
  alCambiarTexto,
  placeholder,
  alBuscar,
  alLimpiar,
  puedeLimpiar,
  cantidadFiltrosActivos,
  modalAbierto,
  alCambiarModal,
  tituloModal = "Filtros",
  descripcionModal,
  alAplicarModal,
  alLimpiarModal,
  deshabilitarAplicarModal = false,
  dataTour,
  children,
}: BarraFiltrosBusquedaProps) {
  const manejarSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    alBuscar()
  }

  return (
    <>
      <div
        data-tour={dataTour}
        className={cn(
          variante === "vidrio"
            ? "vidrio rounded-2xl p-2 sm:rounded-3xl sm:p-2.5"
            : "rounded-2xl border border-border bg-card p-2 shadow-isla sm:p-2.5",
        )}
      >
        <form
          onSubmit={manejarSubmit}
          role="search"
          className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-1.5"
        >
          {/* 1. Input de buscar */}
          <label className="relative block min-w-0 flex-1">
            <span className="sr-only">{placeholder}</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-[17px] -translate-y-1/2 text-muted-foreground"
            />
            <input
              name="q"
              type="search"
              value={valorTexto}
              onChange={(e) => alCambiarTexto(e.target.value)}
              placeholder={placeholder}
              autoComplete="off"
              className={cn(
                "h-11 w-full rounded-xl bg-transparent pl-10 pr-3 text-[14.5px] font-medium text-foreground outline-none transition-colors placeholder:text-muted-foreground",
                "focus-visible:bg-black/5 dark:focus-visible:bg-white/[0.04]",
                "[&::-webkit-search-cancel-button]:appearance-none",
              )}
            />
          </label>

          {/* Separador vertical en escritorio */}
          <span
            aria-hidden="true"
            className="hidden h-7 w-px shrink-0 bg-border/80 dark:bg-white/15 sm:block"
          />

          {/* 2. Filtros | Limpiar | Buscar */}
          <div className="flex items-center gap-1.5 sm:shrink-0 sm:gap-1.5">
            <button
              type="button"
              onClick={() => alCambiarModal(true)}
              aria-haspopup="dialog"
              aria-expanded={modalAbierto}
              className={cn(
                "inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 text-[13.5px] font-bold outline-none transition-all sm:flex-initial",
                "focus-visible:ring-[3px] focus-visible:ring-ring/35",
                cantidadFiltrosActivos > 0
                  ? "border-primary/60 bg-primary/14 text-brand-text hover:bg-primary/20"
                  : "border-border/70 bg-transparent text-foreground hover:border-border-hover hover:bg-muted/60 dark:border-white/12 dark:hover:bg-white/[0.08]",
              )}
            >
              <SlidersHorizontal aria-hidden="true" className="size-4 shrink-0" />
              <span>Filtros</span>
              {cantidadFiltrosActivos > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-extrabold leading-none text-sobre-marca">
                  {cantidadFiltrosActivos}
                </span>
              )}
            </button>

            <span
              aria-hidden="true"
              className="hidden h-6 w-px shrink-0 bg-border/60 dark:bg-white/12 sm:block"
            />

            <button
              type="button"
              onClick={alLimpiar}
              disabled={!puedeLimpiar}
              className={cn(
                "inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-transparent px-3 text-[13.5px] font-semibold text-muted-foreground outline-none transition-colors sm:flex-initial",
                "hover:bg-muted/60 hover:text-foreground dark:hover:bg-white/[0.08]",
                "focus-visible:ring-[3px] focus-visible:ring-ring/35",
                "disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent disabled:hover:text-muted-foreground",
              )}
            >
              <RotateCcw aria-hidden="true" className="size-3.5 shrink-0" />
              <span>Limpiar</span>
            </button>

            <span
              aria-hidden="true"
              className="hidden h-6 w-px shrink-0 bg-border/60 dark:bg-white/12 sm:block"
            />

            <button
              type="submit"
              className={cn(
                "inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-[13.5px] font-extrabold text-sobre-marca outline-none transition-all sm:flex-initial sm:px-5",
                "hover:brightness-105 focus-visible:ring-[3px] focus-visible:ring-ring/40",
              )}
            >
              <Search aria-hidden="true" className="size-3.5 shrink-0 sm:hidden" />
              <span>Buscar</span>
            </button>
          </div>
        </form>
      </div>

      <Dialog open={modalAbierto} onOpenChange={alCambiarModal}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{tituloModal}</DialogTitle>
            {descripcionModal && <DialogDescription>{descripcionModal}</DialogDescription>}
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!deshabilitarAplicarModal) alAplicarModal()
            }}
            className="flex min-h-0 flex-1 flex-col overflow-hidden"
          >
            <DialogBody className="space-y-5">{children}</DialogBody>
            <DialogFooter>
              <Button type="button" variant="neutral" onClick={alLimpiarModal}>
                Limpiar filtros
              </Button>
              <Button
                type="submit"
                disabled={deshabilitarAplicarModal}
                className="disabled:opacity-50"
              >
                Aplicar filtros
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

/** Sección con título uniforme dentro del modal de filtros. */
export function SeccionFiltroModal({
  titulo,
  children,
}: {
  titulo: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2.5">
      <p className="text-[11.5px] font-extrabold uppercase tracking-wider text-muted-foreground">
        {titulo}
      </p>
      {children}
    </div>
  )
}

export interface OpcionPillFiltro {
  valor: string
  etiqueta: string
  detalle?: string
}

/** Grupo de botones tipo píldora para elegir una opción en el modal de filtros. */
export function PillsFiltro({
  ariaLabel,
  opciones,
  valor,
  alCambiar,
}: {
  ariaLabel: string
  opciones: OpcionPillFiltro[]
  valor: string
  alCambiar: (valor: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={ariaLabel}>
      {opciones.map((op) => {
        const activa = valor === op.valor
        return (
          <button
            key={op.valor || "__todas"}
            type="button"
            aria-pressed={activa}
            onClick={() => alCambiar(op.valor)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-semibold outline-none transition-all",
              "focus-visible:ring-[3px] focus-visible:ring-ring/35",
              activa
                ? "border-transparent bg-primary font-bold text-sobre-marca shadow-[0_0_16px_-4px_rgb(var(--brand-rgb)/0.65)]"
                : "border-border bg-secondary/60 text-foreground hover:border-primary/60 hover:bg-primary/10",
            )}
          >
            <span>{op.etiqueta}</span>
            {op.detalle && (
              <span
                className={cn(
                  "text-[11px]",
                  activa ? "text-sobre-marca/75" : "text-muted-foreground",
                )}
              >
                {op.detalle}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/** Interruptor tipo píldora para activar o desactivar un filtro booleano dentro del modal. */
export function TogglePillFiltro({
  etiqueta,
  activo,
  alCambiar,
}: {
  etiqueta: string
  activo: boolean
  alCambiar: (activo: boolean) => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      onClick={() => alCambiar(!activo)}
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-semibold outline-none transition-all",
        "focus-visible:ring-[3px] focus-visible:ring-ring/35",
        activo
          ? "border-transparent bg-primary font-bold text-sobre-marca shadow-[0_0_16px_-4px_rgb(var(--brand-rgb)/0.65)]"
          : "border-border bg-secondary/60 text-foreground hover:border-primary/60 hover:bg-primary/10",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-4 items-center justify-center rounded-full border",
          activo
            ? "border-sobre-marca/40 bg-sobre-marca/15"
            : "border-muted-foreground/40",
        )}
      >
        {activo && <Check className="size-3" />}
      </span>
      <span>{etiqueta}</span>
    </button>
  )
}

/** Selector de rango de precio con control deslizante `range` dual y campos numéricos sincronizados. */
export function RangoPrecioFiltro({
  precioMin,
  precioMax,
  alCambiarRango,
  precioTope = 1000,
  moneda = "PEN",
  error,
}: {
  precioMin: string
  precioMax: string
  alCambiarRango: (min: string, max: string) => void
  precioTope?: number
  moneda?: string
  error?: string | null
}) {
  const minParsed = parsearPrecioPositivo(precioMin)
  const maxParsed = parsearPrecioPositivo(precioMax)

  const tope = Math.max(
    100,
    Math.ceil(Math.max(precioTope, minParsed ?? 0, maxParsed ?? 0) / 50) * 50,
  )
  const paso = tope <= 200 ? 1 : tope <= 1000 ? 5 : 10

  const sliderMin = Math.min(Math.max(0, minParsed ?? 0), tope)
  const sliderMax = Math.max(sliderMin, Math.min(maxParsed ?? tope, tope))
  const sinLimiteSuperior = precioMax.trim() === "" && sliderMax >= tope

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-bold text-foreground">
        <span>{formatearDinero(sliderMin, moneda)}</span>
        <span className="text-muted-foreground">—</span>
        <span>
          {sinLimiteSuperior
            ? `${formatearDinero(tope, moneda)}+`
            : formatearDinero(sliderMax, moneda)}
        </span>
      </div>

      <Slider
        min={0}
        max={tope}
        step={paso}
        minStepsBetweenValues={1}
        value={[sliderMin, sliderMax]}
        onValueChange={(valores) => {
          if (!Array.isArray(valores) || valores.length < 2) return
          const [nuevoMin, nuevoMax] = valores
          const textoMin = nuevoMin <= 0 ? "" : String(nuevoMin)
          const textoMax = nuevoMax >= tope ? "" : String(nuevoMax)
          alCambiarRango(textoMin, textoMax)
        }}
        aria-label="Rango de precio"
        className="py-1.5 [&_[data-slot=slider-track]]:h-2 [&_[data-slot=slider-thumb]]:size-4.5 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-primary [&_[data-slot=slider-thumb]]:shadow-md"
      />

      <div className="grid grid-cols-2 gap-3">
        <label className="space-y-1">
          <span className="block text-[11.5px] font-semibold text-muted-foreground">
            Mínimo ({moneda})
          </span>
          <Input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={precioMin}
            onChange={(e) => alCambiarRango(e.target.value, precioMax)}
            state={error ? "error" : "default"}
            className="h-9 text-xs"
          />
        </label>
        <label className="space-y-1">
          <span className="block text-[11.5px] font-semibold text-muted-foreground">
            Máximo ({moneda})
          </span>
          <Input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            placeholder="Sin límite"
            value={precioMax}
            onChange={(e) => alCambiarRango(precioMin, e.target.value)}
            state={error ? "error" : "default"}
            className="h-9 text-xs"
          />
        </label>
      </div>
      {error && (
        <p role="alert" className="text-xs font-semibold text-destructive-text">
          {error}
        </p>
      )}
    </div>
  )
}

/** Valida que `desde` no sea posterior a `hasta`. */
export function validarRangoFechas(desde: string, hasta: string): string | null {
  if (desde && hasta && desde > hasta) {
    return "La fecha «Desde» no puede ser posterior a «Hasta»."
  }
  return null
}

/** Selector de rango de fechas (Desde / Hasta) para modales de filtros administrativos. */
export function RangoFechasFiltro({
  desde,
  hasta,
  alCambiar,
  error,
}: {
  desde: string
  hasta: string
  alCambiar: (desde: string, hasta: string) => void
  error?: string | null
}) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FloatingInput
          label="Desde"
          type="date"
          value={desde}
          state={error ? "error" : "default"}
          onChange={(e) => alCambiar(e.target.value, hasta)}
        />
        <FloatingInput
          label="Hasta"
          type="date"
          value={hasta}
          state={error ? "error" : "default"}
          onChange={(e) => alCambiar(desde, e.target.value)}
        />
      </div>
      {error && (
        <p role="alert" className="text-xs font-semibold text-destructive-text">
          {error}
        </p>
      )}
    </div>
  )
}
