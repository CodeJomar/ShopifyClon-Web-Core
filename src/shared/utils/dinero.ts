import type { Dinero } from "@/dtos/core/dinero"

/**
 * Aritmética de dinero en CÉNTIMOS enteros. La API envía los importes como texto con 2 decimales ("12.50"); sumar o
 * comparar esos textos con `Number` acumula errores de coma flotante, así que siempre se convierte a céntimos primero.
 */

/** "12.50" → 1250. Admite signo ("-0.50" → -50) y valores sin decimales. */
export function aCentimos(dinero: Dinero | null | undefined): number {
  const texto = (dinero ?? "0").trim()
  if (!/^-?\d+(\.\d{1,2})?$/.test(texto)) return 0
  const negativo = texto.startsWith("-")
  const [enteros, decimales = ""] = texto.replace("-", "").split(".")
  const valor = Number(enteros) * 100 + Number(decimales.padEnd(2, "0"))
  return negativo ? -valor : valor
}

/** 1250 → "12.50". */
export function desdeCentimos(centimos: number): Dinero {
  const signo = centimos < 0 ? "-" : ""
  const abs = Math.abs(Math.round(centimos))
  return `${signo}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`
}

/** Convierte lo que escribe el usuario ("12", "12.5", "12,50") en `Dinero`; null si no es un importe válido. */
export function dineroDesdeTexto(texto: string): Dinero | null {
  const limpio = texto.trim().replace(",", ".")
  if (!/^\d+(\.\d{1,2})?$/.test(limpio)) return null
  return desdeCentimos(aCentimos(limpio))
}

/**
 * Monto para mostrar con la moneda de la tienda (docs/arquitectura-frontend.md regla 6). La API envía el importe como
 * texto ("12.50") o número; la moneda llega de la tienda (p. ej. "PEN"). Sin moneda válida se muestra solo el número.
 */
export function formatearDinero(monto: Dinero | number | null | undefined, moneda: string = "PEN"): string {
  const valor = typeof monto === "number" ? monto : aCentimos(monto ?? "0") / 100
  try {
    return new Intl.NumberFormat("es-PE", { style: "currency", currency: moneda }).format(valor)
  } catch {
    return new Intl.NumberFormat("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(valor)
  }
}

/** Reparte un total en `partes` iguales sin perder ni inventar céntimos (los sobrantes van a las primeras partes). */
export function repartirCentimos(totalCentimos: number, partes: number): number[] {
  if (partes <= 0) return []
  const base = Math.floor(totalCentimos / partes)
  const resto = totalCentimos - base * partes
  return Array.from({ length: partes }, (_, i) => base + (i < resto ? 1 : 0))
}

/** Parsea un texto de precio positivo (hasta 2 decimales); devuelve undefined si está vacío o no es válido. */
export function parsearPrecioPositivo(valor?: string | null): number | undefined {
  if (!valor) return undefined
  const limpio = valor.trim().replace(",", ".")
  if (!/^\d+(\.\d{1,2})?$/.test(limpio)) return undefined
  const num = Number(limpio)
  return Number.isFinite(num) && num >= 0 ? num : undefined
}

/** Valida los campos de precio mínimo y máximo en filtros de búsqueda. Devuelve mensaje de error o null. */
export function validarRangoPrecio(minTexto: string, maxTexto: string): string | null {
  const minLimpio = minTexto.trim()
  const maxLimpio = maxTexto.trim()
  const minNum = minLimpio ? parsearPrecioPositivo(minLimpio) : undefined
  const maxNum = maxLimpio ? parsearPrecioPositivo(maxLimpio) : undefined

  if (minLimpio && minNum === undefined) {
    return "Ingresa un precio mínimo válido (0 o mayor, hasta 2 decimales)."
  }
  if (maxLimpio && maxNum === undefined) {
    return "Ingresa un precio máximo válido (0 o mayor, hasta 2 decimales)."
  }
  if (minNum !== undefined && maxNum !== undefined && minNum > maxNum) {
    return "El precio mínimo no puede ser mayor que el máximo."
  }
  return null
}

/** Indica si un producto tiene descuento activo (por campaña o precio de comparación mayor). */
export function tieneOferta(
  precioFinal: Dinero | number,
  precioLista?: Dinero | number | null,
  porcentajeCampana?: number,
): boolean {
  if (porcentajeCampana && porcentajeCampana > 0) return true
  if (precioLista === undefined || precioLista === null || precioLista === "") return false
  const finalCentimos = typeof precioFinal === "number" ? Math.round(precioFinal * 100) : aCentimos(precioFinal)
  const listaCentimos = typeof precioLista === "number" ? Math.round(precioLista * 100) : aCentimos(precioLista)
  return listaCentimos > finalCentimos
}

/** Calcula un techo limpio para el deslizador de precios (mínimo 500, redondeado a múltiplos de 50). */
export function calcularTopePrecio(maxEncontrado?: number | null): number {
  const base = maxEncontrado && Number.isFinite(maxEncontrado) && maxEncontrado > 0 ? maxEncontrado : 500
  return Math.max(500, Math.ceil(base / 50) * 50)
}
