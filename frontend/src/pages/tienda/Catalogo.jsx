import { useCallback, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { listarCategoriasPublicas, listarProductosPublicos } from '../../api/publico'
import ImagenProducto from '../../components/tienda-publica/ImagenProducto'
import VistaRapida from '../../components/tienda-publica/VistaRapida'
import Alerta from '../../components/ui/Alerta'
import { useTiendaPublica } from '../../context/TiendaPublicaContext'
import { useDatos } from '../../hooks/useDatos'
import { ordenarParaVitrina, textoPrecio } from '../../utils/producto'
import { quitarTildes } from '../../utils/texto'

function TarjetaProducto({ producto, base, onVistaRapida }) {
  const agotado = producto.stock === 0
  const pocas = !agotado && producto.stock != null && producto.stock <= 5
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-xl hover:shadow-slate-900/10">
      <div className="relative overflow-hidden">
        <ImagenProducto
          url={producto.urlImagenPrincipal}
          alt={producto.nombre}
          className={`aspect-square w-full transition-transform duration-500 group-hover:scale-110 ${agotado ? 'opacity-60 grayscale' : ''}`}
        />
        <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
          {agotado && (
            <span className="rounded-full bg-tinta/80 px-2 py-0.5 text-xs font-medium text-white">Agotado</span>
          )}
          {!agotado && producto.destacado && (
            <span className="rounded-full bg-(--tienda) px-2 py-0.5 text-xs font-medium text-(--tienda-texto) shadow">
              ★ Destacado
            </span>
          )}
          {pocas && (
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-xs font-medium text-white shadow">
              ¡Últimas {producto.stock}!
            </span>
          )}
        </div>
        {/* En pantallas táctiles el botón queda visible; con mouse aparece al pasar por encima. */}
        <button
          type="button"
          onClick={() => onVistaRapida(producto)}
          className="absolute inset-x-3 bottom-3 z-10 translate-y-0 rounded-lg bg-tinta/80 px-3 py-2 text-sm font-semibold text-white shadow-lg backdrop-blur transition duration-300 hover:bg-tinta focus-visible:translate-y-0 focus-visible:opacity-100 sm:translate-y-3 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
        >
          Vista rápida
        </button>
      </div>
      <div className="flex flex-1 flex-col p-3">
        {producto.categoriaNombre && (
          <p className="text-xs font-medium tracking-wide text-slate-400 uppercase">{producto.categoriaNombre}</p>
        )}
        <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold text-slate-900">
          {/* El enlace cubre toda la tarjeta; el botón de vista rápida queda por encima (z-10). */}
          <Link to={`${base}/producto/${producto.id}`} className="after:absolute after:inset-0">
            {producto.nombre}
          </Link>
        </h3>
        <p className="mt-auto pt-2 text-base font-bold text-slate-900">{textoPrecio(producto)}</p>
      </div>
    </article>
  )
}

function Esqueleto() {
  return (
    <ul className="grid animate-pulse grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" aria-label="Cargando productos">
      {Array.from({ length: 8 }, (_, i) => (
        <li key={i} className="overflow-hidden rounded-2xl border border-slate-200">
          <div className="aspect-square bg-slate-100" />
          <div className="space-y-2 p-3">
            <div className="h-3 w-3/4 rounded bg-slate-100" />
            <div className="h-4 w-1/3 rounded bg-slate-100" />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function Catalogo() {
  const { slug, tienda } = useTiendaPublica()
  const base = `/tienda/${slug}`
  const [parametros, setParametros] = useSearchParams()
  const categoriaId = parametros.get('categoria') ?? ''
  const [busqueda, setBusqueda] = useState('')
  const [vistaRapida, setVistaRapida] = useState(null)

  const cargar = useCallback(() => Promise.all([listarProductosPublicos(slug), listarCategoriasPublicas(slug)]), [slug])
  const { datos, cargando, error } = useDatos(cargar)
  const [productos, categorias] = datos ?? [[], []]

  const termino = quitarTildes(busqueda.trim())
  const visibles = ordenarParaVitrina(
    productos
      .filter((p) => !categoriaId || String(p.categoriaId) === categoriaId)
      .filter((p) => !termino || quitarTildes(p.nombre).includes(termino)),
  )

  const chip = (activo) =>
    `rounded-full border px-3 py-1.5 text-sm font-medium whitespace-nowrap ${
      activo ? 'border-transparent bg-(--tienda) text-(--tienda-texto)' : 'border-slate-300 text-slate-700 hover:bg-slate-50'
    }`

  return (
    <>
      <section className="relative isolate overflow-hidden">
        {tienda.urlBanner ? (
          <>
            <img src={tienda.urlBanner} alt="" className="absolute inset-0 -z-10 size-full object-cover" />
            <div className="absolute inset-0 -z-10 bg-linear-to-t from-tinta/80 via-tinta/40 to-tinta/10" />
          </>
        ) : (
          <div
            className="absolute inset-0 -z-10 opacity-95"
            style={{ background: 'linear-gradient(135deg, var(--tienda), color-mix(in oklab, var(--tienda) 55%, #0f172a))' }}
          />
        )}
        <div className="mx-auto max-w-6xl animate-aparecer px-4 py-14 md:py-20">
          <h1 className="text-3xl font-extrabold tracking-tight text-white drop-shadow md:text-5xl">{tienda.nombre}</h1>
          {tienda.descripcion && <p className="mt-3 max-w-2xl text-lg text-white/90 drop-shadow">{tienda.descripcion}</p>}
          {productos.length > 0 && (
            <p className="mt-5 inline-flex rounded-full bg-white/15 px-3 py-1 text-sm font-medium text-white ring-1 ring-white/30 backdrop-blur">
              {productos.length} {productos.length === 1 ? 'producto' : 'productos'}
            </p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8">

        <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {categorias.length > 0 && (
            <nav aria-label="Categorías" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
              <button type="button" className={chip(!categoriaId)} onClick={() => setParametros({}, { replace: true })}>
                Todo
              </button>
              {categorias.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={chip(String(c.id) === categoriaId)}
                  onClick={() => setParametros({ categoria: String(c.id) }, { replace: true })}
                >
                  {c.nombre}
                </button>
              ))}
            </nav>
          )}
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar productos"
            aria-label="Buscar productos"
            className="w-full rounded-full border border-slate-300 bg-white px-4 py-2 text-sm shadow-xs outline-none focus:border-slate-500 focus:ring-4 focus:ring-slate-200 md:w-72"
          />
        </div>

        <div className="mt-6">
          <Alerta>{error}</Alerta>
          {cargando ? (
            <Esqueleto />
          ) : visibles.length === 0 ? (
            <p className="py-12 text-center text-slate-500">
              {termino || categoriaId ? 'No hay productos que coincidan.' : 'Esta tienda todavía no tiene productos.'}
            </p>
          ) : (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {visibles.map((producto, i) => (
                <li key={producto.id} className="animate-aparecer" style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}>
                  <TarjetaProducto producto={producto} base={base} onVistaRapida={setVistaRapida} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {vistaRapida && <VistaRapida producto={vistaRapida} base={base} onCerrar={() => setVistaRapida(null)} />}
    </>
  )
}
