import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import CompraProducto from './CompraProducto'
import Galeria from './Galeria'

/**
 * Ventana con lo esencial de un producto para comprarlo sin salir del catálogo.
 * Usa <dialog>: el navegador se encarga del foco, de la tecla Esc y del fondo.
 */
export default function VistaRapida({ producto, base, onCerrar }) {
  const dialogo = useRef(null)

  // Sin cleanup: al desmontarse, el <dialog> sale del DOM y se cierra solo. Cerrarlo aquí dispararía
  // "close" (y onCerrar) en el doble montaje de StrictMode, y la ventana se cerraría al abrirse.
  useEffect(() => {
    if (!dialogo.current?.open) dialogo.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialogo}
      onClose={onCerrar}
      // Clic en el fondo (fuera del contenido) cierra la ventana.
      onClick={(e) => e.target === dialogo.current && dialogo.current.close()}
      aria-label={`Vista rápida: ${producto.nombre}`}
      className="m-auto w-[min(56rem,calc(100%-2rem))] max-w-none animate-aparecer overflow-visible rounded-2xl bg-transparent p-0 backdrop:bg-tinta/50 backdrop:backdrop-blur-sm"
    >
      <div className="relative grid max-h-[90vh] gap-6 overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl md:grid-cols-2 md:p-6">
        <button
          type="button"
          onClick={() => dialogo.current.close()}
          aria-label="Cerrar vista rápida"
          className="absolute top-3 right-3 z-10 flex size-9 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow hover:bg-slate-100 hover:text-slate-900"
        >
          ✕
        </button>
        <Galeria producto={producto} miniaturas={false} />
        <div className="flex flex-col">
          {producto.categoriaNombre && <p className="text-sm font-medium text-slate-500">{producto.categoriaNombre}</p>}
          <h2 className="mt-1 pr-8 text-2xl font-semibold text-slate-900">{producto.nombre}</h2>
          {producto.descripcion && <p className="mt-3 line-clamp-4 text-sm text-slate-600">{producto.descripcion}</p>}
          <div className="mt-5">
            <CompraProducto producto={producto} />
          </div>
          <Link
            to={`${base}/producto/${producto.id}`}
            className="mt-6 text-sm font-semibold text-slate-700 underline-offset-4 hover:underline"
          >
            Ver todos los detalles →
          </Link>
        </div>
      </div>
    </dialog>
  )
}
