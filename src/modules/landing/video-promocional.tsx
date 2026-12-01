"use client"

import * as React from "react"
import { Play } from "lucide-react"

/**
 * Video promocional de OTemu (40 s) en la portada, en lugar de la caja verde. Empieza detenido con un botón grande; al pulsarlo se
 * reproduce con sonido y aparecen los controles del navegador. `#t=0.1` hace que el navegador muestre un cuadro como portada.
 */
export function VideoPromocional() {
  const video = React.useRef<HTMLVideoElement>(null)
  const [iniciado, setIniciado] = React.useState(false)

  const reproducir = () => {
    setIniciado(true)
    void video.current?.play()
  }

  return (
    <div className="relative min-h-[16rem] overflow-hidden rounded-3xl border border-primary/40 bg-black shadow-[0_0_40px_-12px_rgb(0_230_153/0.55)]">
      <video
        ref={video}
        src="/otemu-video.mp4#t=0.1"
        controls={iniciado}
        playsInline
        preload="metadata"
        aria-label="Video promocional de OTemu: compra en muchas tiendas y paga una sola vez"
        className="absolute inset-0 size-full object-cover"
        onPlay={() => setIniciado(true)}
        onEnded={() => setIniciado(false)}
      />
      {!iniciado && (
        <button
          type="button"
          onClick={reproducir}
          aria-label="Reproducir el video promocional de OTemu (40 segundos)"
          className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-3 bg-black/35 text-white outline-none transition-colors hover:bg-black/25 focus-visible:ring-[3px] focus-visible:ring-ring/60"
        >
          <span className="flex size-20 items-center justify-center rounded-full bg-primary text-sobre-marca shadow-[0_10px_40px_-8px_rgb(0_230_153/0.8)] transition-transform hover:scale-105">
            <Play className="ml-1 size-9 fill-current" aria-hidden="true" />
          </span>
          <span className="text-[14px] font-extrabold tracking-tight">Mira OTemu en 40 segundos</span>
        </button>
      )}
    </div>
  )
}
