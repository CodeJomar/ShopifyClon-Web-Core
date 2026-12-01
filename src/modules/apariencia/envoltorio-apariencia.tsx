import * as React from "react"
import { atributosApariencia, normalizarApariencia, type AparienciaTienda } from "./catalogo"
import { cn } from "@/shared/utils/cn"

/** Aplica la apariencia elegida por el propietario (paleta, tipografía, tamaño y modo) a todo lo que lleve dentro. */
export function EnvoltorioApariencia({ apariencia, className, children }: { apariencia?: Partial<AparienciaTienda> | null; className?: string; children: React.ReactNode }) {
  return (
    <div {...atributosApariencia(normalizarApariencia(apariencia))} className={cn("apariencia-tienda min-h-[70vh]", className)}>
      {children}
    </div>
  )
}
