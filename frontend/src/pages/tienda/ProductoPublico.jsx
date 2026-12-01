import { useCallback } from 'react'
import { Link, useParams } from 'react-router'
import { obtenerProductoPublico } from '../../api/publico'
import CompraProducto from '../../components/tienda-publica/CompraProducto'
import Galeria from '../../components/tienda-publica/Galeria'
import Alerta from '../../components/ui/Alerta'
import { useTiendaPublica } from '../../context/TiendaPublicaContext'
import { useDatos } from '../../hooks/useDatos'

export default function ProductoPublico() {
  const { id } = useParams()
  const { slug } = useTiendaPublica()
  const cargar = useCallback(() => obtenerProductoPublico(slug, id), [slug, id])
  const { datos: producto, cargando, error } = useDatos(cargar)

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <Link to={`/tienda/${slug}`} className="text-sm font-medium text-slate-600 hover:text-slate-900 hover:underline">
        ← Seguir comprando
      </Link>

      {cargando ? (
        <div className="mt-6 grid animate-pulse gap-8 md:grid-cols-2 md:gap-12" aria-label="Cargando producto">
          <div className="aspect-square rounded-2xl bg-slate-100" />
          <div className="space-y-4">
            <div className="h-4 w-24 rounded bg-slate-100" />
            <div className="h-8 w-3/4 rounded bg-slate-100" />
            <div className="h-7 w-32 rounded bg-slate-100" />
            <div className="h-11 w-full rounded-lg bg-slate-100" />
          </div>
        </div>
      ) : !producto ? (
        <div className="mt-6">
          <Alerta>{error || 'Producto no encontrado.'}</Alerta>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-12">
          <Galeria key={producto.id} producto={producto} />
          <div>
            {producto.categoriaNombre && (
              <Link
                to={`/tienda/${slug}?categoria=${producto.categoriaId}`}
                className="text-sm font-medium text-slate-500 hover:underline"
              >
                {producto.categoriaNombre}
              </Link>
            )}
            <h1 className="mt-1 text-2xl font-semibold text-slate-900 md:text-3xl">{producto.nombre}</h1>
            <div className="mt-4">
              <CompraProducto key={producto.id} producto={producto} />
            </div>
            {producto.descripcion && (
              <div className="mt-8 border-t border-slate-200 pt-6">
                <h2 className="text-sm font-semibold text-slate-900">Descripción</h2>
                <p className="mt-2 whitespace-pre-line text-slate-700">{producto.descripcion}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
