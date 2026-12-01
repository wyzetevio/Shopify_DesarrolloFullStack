import { Suspense } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import Logo from '../components/Logo'
import AvisoTienda from '../components/tienda/AvisoTienda'
import SelectorTienda from '../components/tienda/SelectorTienda'
import Alerta from '../components/ui/Alerta'
import Boton from '../components/ui/Boton'
import { useAuth } from '../context/AuthContext'
import { useTiendas } from '../context/TiendaContext'
import Cargando from '../components/ui/Cargando'
import BotonTema from '../components/BotonTema'

// Cada fase agrega aquí sus secciones (Productos, Pedidos...).
// `requiereTienda`: solo se muestra si hay una tienda elegida.
const SECCIONES = [
  { a: '/panel', texto: 'Inicio', exacta: true, icono: 'M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6' },
  { a: '/panel/pedidos', texto: 'Pedidos', requiereTienda: true, icono: 'M6 2h12l2 5v14H4V7l2-5zM4 7h16M9 11a3 3 0 006 0' },
  { a: '/panel/estadisticas', texto: 'Estadísticas', requiereTienda: true, icono: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
  { a: '/panel/productos', texto: 'Productos', requiereTienda: true, icono: 'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8' },
  { a: '/panel/categorias', texto: 'Categorías', requiereTienda: true, icono: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  { a: '/panel/inventario', texto: 'Inventario', requiereTienda: true, icono: 'M3 7h18M3 12h18M3 17h18M7 3v18' },
  { a: '/panel/clientes', texto: 'Clientes', requiereTienda: true, icono: 'M16 21v-2a4 4 0 00-8 0v2M12 11a4 4 0 100-8 4 4 0 000 8zM22 21v-2a4 4 0 00-3-3.9M2 21v-2a4 4 0 013-3.9' },
  { a: '/panel/descuentos', texto: 'Descuentos', requiereTienda: true, icono: 'M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L3 13V3h10l7.6 7.6a2 2 0 010 2.8zM7.5 7.5h.01' },
  { a: '/panel/metodos-pago', texto: 'Métodos de pago', requiereTienda: true, icono: 'M2 6h20v12H2zM2 10h20M6 15h4' },
  { a: '/panel/suscripcion', texto: 'Suscripción', requiereTienda: true, icono: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z' },
  { a: '/panel/configuracion', texto: 'Configuración', requiereTienda: true, icono: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z' },
  { a: '/panel/tiendas', texto: 'Mis tiendas', icono: 'M3 9l1.5-5h15L21 9M3 9h18M3 9v11h18V9M9 20v-6h6v6' },
]

/** Panel del propietario: barra lateral en escritorio, barra superior en móvil. */
export default function PanelLayout() {
  const { usuario, cerrarSesion } = useAuth()
  const { tienda, cargando, error, recargar } = useTiendas()
  const navegar = useNavigate()
  const { pathname } = useLocation()

  // En "Mis tiendas" se ven todas, así que el aviso de la tienda actual no aplica.
  const mostrarAviso = tienda && !pathname.startsWith('/panel/tiendas')

  function salir() {
    cerrarSesion()
    navegar('/login', { replace: true })
  }

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-slate-200 bg-white md:flex md:w-60 md:shrink-0 md:flex-col md:border-r md:border-b-0">
        <div className="px-4 py-3 md:py-5">
          <Logo a="/panel" />
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:pb-0">
          {SECCIONES.filter((s) => !s.requiereTienda || tienda).map((seccion) => (
            <NavLink
              key={seccion.a}
              to={seccion.a}
              end={seccion.exacta}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition ${
                  isActive
                    ? 'bg-linear-to-r from-marca-50 to-transparent text-marca-700 shadow-[inset_3px_0_0] shadow-marca-600'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4 shrink-0"
                aria-hidden="true"
              >
                <path d={seccion.icono} />
              </svg>
              {seccion.texto}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur-lg">
          <SelectorTienda />
          <div className="ml-auto flex min-w-0 items-center gap-3">
            <BotonTema />
            <span className="hidden items-center gap-2 truncate text-sm text-slate-600 sm:flex">
              <span className="flex size-8 items-center justify-center rounded-full bg-linear-to-br from-marca-500 to-teal-400 text-xs font-bold text-white uppercase">
                {usuario?.nombre?.trim()?.charAt(0) || '?'}
              </span>
              {usuario?.nombre}
            </span>
            <Boton variante="secundario" onClick={salir}>
              Cerrar sesión
            </Boton>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          {cargando ? (
            <p className="text-slate-500">Cargando tus tiendas…</p>
          ) : error ? (
            <div className="max-w-lg space-y-3">
              <Alerta>{error}</Alerta>
              <Boton variante="secundario" onClick={recargar}>
                Reintentar
              </Boton>
            </div>
          ) : (
            <>
              {mostrarAviso && <AvisoTienda tienda={tienda} />}
              <Suspense fallback={<Cargando />}>
                <Outlet />
              </Suspense>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
