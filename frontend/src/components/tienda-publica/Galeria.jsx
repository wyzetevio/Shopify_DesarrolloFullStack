import { useRef, useState } from 'react'
import ImagenProducto from './ImagenProducto'

/** Todas las imágenes del producto, con la principal primero y sin repetir. */
function imagenesDe(producto) {
  return [...new Set([producto.urlImagenPrincipal, ...(producto.imagenes ?? [])].filter(Boolean))]
}

function Flecha({ direccion, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direccion === 'anterior' ? 'Imagen anterior' : 'Imagen siguiente'}
      className={`absolute top-1/2 ${direccion === 'anterior' ? 'left-3' : 'right-3'} flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl text-slate-800 opacity-0 shadow-lg transition group-hover:opacity-100 hover:scale-105 focus-visible:opacity-100`}
    >
      <span aria-hidden="true">{direccion === 'anterior' ? '‹' : '›'}</span>
    </button>
  )
}

/**
 * Carrusel de imágenes: flechas, miniaturas, puntos, teclado (← →) y deslizamiento en pantallas táctiles.
 */
export default function Galeria({ producto, miniaturas = true }) {
  const imagenes = imagenesDe(producto)
  const [elegida, setElegida] = useState(0)
  const inicioToque = useRef(null)
  const total = imagenes.length

  const ir = (indice) => setElegida((indice + total) % total)

  function teclado(evento) {
    if (evento.key === 'ArrowLeft') ir(elegida - 1)
    if (evento.key === 'ArrowRight') ir(elegida + 1)
  }

  function finToque(evento) {
    if (inicioToque.current == null) return
    const recorrido = evento.changedTouches[0].clientX - inicioToque.current
    if (Math.abs(recorrido) > 40) ir(elegida + (recorrido < 0 ? 1 : -1))
    inicioToque.current = null
  }

  if (total <= 1) {
    return <ImagenProducto url={imagenes[0]} alt={producto.nombre} className="aspect-square w-full rounded-2xl" />
  }

  return (
    <div>
      <div
        className="group relative overflow-hidden rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-(--tienda)"
        role="region"
        aria-roledescription="carrusel"
        aria-label={`Imágenes de ${producto.nombre}`}
        tabIndex={0}
        onKeyDown={teclado}
        onTouchStart={(e) => (inicioToque.current = e.touches[0].clientX)}
        onTouchEnd={finToque}
      >
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${elegida * 100}%)` }}
        >
          {imagenes.map((url, i) => (
            <div key={url} className="w-full shrink-0" aria-hidden={i !== elegida}>
              <ImagenProducto url={url} alt={`${producto.nombre}, imagen ${i + 1} de ${total}`} className="aspect-square w-full" />
            </div>
          ))}
        </div>
        <Flecha direccion="anterior" onClick={() => ir(elegida - 1)} />
        <Flecha direccion="siguiente" onClick={() => ir(elegida + 1)} />
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
          {imagenes.map((url, i) => (
            <button
              key={url}
              type="button"
              onClick={() => setElegida(i)}
              aria-label={`Ver imagen ${i + 1}`}
              aria-current={i === elegida}
              className={`h-2 rounded-full shadow transition-all ${i === elegida ? 'w-6 bg-blanco' : 'w-2 bg-blanco/60 hover:bg-blanco/90'}`}
            />
          ))}
        </div>
      </div>

      {miniaturas && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {imagenes.map((url, i) => (
            <button
              key={url}
              type="button"
              onClick={() => setElegida(i)}
              aria-label={`Ver imagen ${i + 1}`}
              aria-pressed={i === elegida}
              className={`shrink-0 overflow-hidden rounded-lg border-2 transition ${
                i === elegida ? 'border-(--tienda)' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <ImagenProducto url={url} className="size-16" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
