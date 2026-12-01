import { useState } from 'react'
import { Link } from 'react-router'
import { useAvisos } from '../../context/AvisosContext'
import { useTiendaPublica } from '../../context/TiendaPublicaContext'
import { formatearSoles } from '../../utils/formato'
import { textoPrecio } from '../../utils/producto'
import Alerta from '../ui/Alerta'
import SelectorCantidad from './SelectorCantidad'

/** Precio, variantes, cantidad y "Agregar al carrito". Lo usan la página del producto y la vista rápida. */
export default function CompraProducto({ producto, onAgregado }) {
  const { slug, agregar, enCarrito } = useTiendaPublica()
  const tieneVariantes = producto.variantes.length > 0
  // Se preselecciona la primera variante con stock.
  const [varianteId, setVarianteId] = useState(() => producto.variantes.find((v) => v.stock > 0)?.id ?? null)
  const [cantidad, setCantidad] = useState(1)
  const avisar = useAvisos()
  const [error, setError] = useState('')
  const [agregando, setAgregando] = useState(false)

  const variante = producto.variantes.find((v) => v.id === varianteId) ?? null
  const stock = tieneVariantes ? (variante?.stock ?? 0) : producto.stock
  // Lo que ya está en el carrito también cuenta contra el stock.
  const disponible = Math.max(0, stock - enCarrito(producto.id, variante?.id ?? null))
  const puedeAgregar = (!tieneVariantes || variante) && disponible > 0 && !agregando

  function elegirVariante(id) {
    setVarianteId(id)
    setCantidad(1)
    setError('')
  }

  // Con sesión iniciada, el backend valida el stock y puede rechazarlo.
  async function agregarAlCarrito() {
    setAgregando(true)
    setError('')
    try {
      await agregar({ productoId: producto.id, varianteId: variante?.id ?? null, cantidad })
      avisar(`${cantidad} ${cantidad === 1 ? 'unidad agregada' : 'unidades agregadas'} al carrito.`)
      setCantidad(1)
      onAgregado?.()
    } catch (e) {
      setError(e.message)
    } finally {
      setAgregando(false)
    }
  }

  return (
    <div className="space-y-6">
      <p className="text-2xl font-semibold text-slate-900">
        {variante ? formatearSoles(variante.precio) : textoPrecio(producto)}
      </p>

      {tieneVariantes && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-700">Opciones</legend>
          <div className="flex flex-wrap gap-2">
            {producto.variantes.map((v) => {
              const elegida = v.id === varianteId
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => elegirVariante(v.id)}
                  disabled={v.stock === 0}
                  aria-pressed={elegida}
                  className={`rounded-lg border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:border-dashed disabled:text-slate-400 disabled:line-through ${
                    elegida ? 'border-transparent bg-(--tienda) text-(--tienda-texto)' : 'border-slate-300 text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  {v.nombre}
                </button>
              )
            })}
          </div>
        </fieldset>
      )}

      {stock === 0 ? (
        <p className="font-medium text-slate-500">Agotado</p>
      ) : (
        <div className="space-y-3">
          {stock <= 5 && <p className="text-sm text-amber-700">¡Quedan solo {stock}!</p>}
          <div className="flex flex-wrap items-center gap-3">
            <SelectorCantidad valor={cantidad} onChange={setCantidad} maximo={disponible} disabled={!puedeAgregar} />
            <button
              type="button"
              onClick={agregarAlCarrito}
              disabled={!puedeAgregar}
              className="flex-1 rounded-lg bg-(--tienda) px-6 py-2.5 font-medium text-(--tienda-texto) hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              Agregar al carrito
            </button>
          </div>
          {disponible === 0 && <p className="text-sm text-slate-600">Ya tienes en el carrito todo el stock disponible.</p>}
        </div>
      )}

      <Alerta>{error}</Alerta>
      {enCarrito(producto.id, variante?.id ?? null) > 0 && (
        <Link to={`/tienda/${slug}/carrito`} className="inline-block text-sm font-semibold text-slate-700 underline">
          Ver carrito ({enCarrito(producto.id, variante?.id ?? null)} en el carrito) →
        </Link>
      )}
    </div>
  )
}
