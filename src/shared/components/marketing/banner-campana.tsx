"use client"

import * as React from "react"
import Link from "next/link"
import { Sparkles } from "lucide-react"
import { peticionApi } from "@/lib/api/client"
import { resultado } from "@/lib/api/resultado"
import type { CampanaActivaDto } from "@/dtos/campanas"

/**
 * Aviso pequeño de la campaña vigente (GET /campanas/activa) para la barra de navegación: «Campaña Navidad activa». En pantallas
 * angostas queda solo el icono. Sin campaña, o si la consulta falla, no se muestra nada.
 */
export function AvisoCampana() {
  const [campana, setCampana] = React.useState<CampanaActivaDto | null>(null)

  React.useEffect(() => {
    let cancelado = false
    void resultado(peticionApi<CampanaActivaDto>({ method: "GET", url: "/campanas/activa", sinRedireccion401: true })).then((res) => {
      if (!cancelado && res.ok && res.datos.activa) setCampana(res.datos)
    })
    return () => {
      cancelado = true
    }
  }, [])

  if (!campana) return null
  const porcentajes = campana.tramos.map((t) => t.porcentaje)
  const detalle = `Descuento automático de ${Math.min(...porcentajes)} % a ${Math.max(...porcentajes)} % según el precio del producto, ya aplicado en los precios.`
  return (
    <Link
      href="/mercado"
      title={detalle}
      aria-label={`Campaña ${campana.nombre} activa. ${detalle}`}
      className="flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-primary/45 bg-primary/12 px-2.5 text-[12px] font-bold text-brand-text outline-none transition-colors hover:bg-primary/20 focus-visible:ring-[3px] focus-visible:ring-ring/40"
    >
      <Sparkles className="size-3.5" aria-hidden="true" />
      <span className="hidden lg:inline">Campaña {campana.nombre} activa</span>
    </Link>
  )
}
