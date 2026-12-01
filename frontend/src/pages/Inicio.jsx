import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { listarPlanes } from '../api/planes'
import Alerta from '../components/ui/Alerta'
import { formatearSoles } from '../utils/formato'

const ESTADISTICAS = {
  BASICAS: 'Estadísticas básicas',
  INTERMEDIAS: 'Estadísticas intermedias',
  AVANZADAS: 'Estadísticas avanzadas',
}

/** Íconos de trazo simple (24×24) para las secciones de la landing. */
const ICONOS = {
  tienda: 'M3 9l1.5-5h15L21 9M3 9h18M3 9v11h18V9M9 20v-6h6v6',
  caja: 'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8',
  grafico: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  etiqueta: 'M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L3 13V3h10l7.6 7.6a2 2 0 010 2.8zM7.5 7.5h.01',
  carrito: 'M3 3h2l2.4 12.2a2 2 0 002 1.8h8.2a2 2 0 002-1.6L21 8H6M10 21h.01M18 21h.01',
  escudo: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
}

function Icono({ nombre, className = 'size-6' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={ICONOS[nombre]} />
    </svg>
  )
}

const FUNCIONALIDADES = [
  { icono: 'tienda', titulo: 'Tu tienda con tu marca', texto: 'Logo, banner y color propio. Tus clientes compran en una dirección única para tu negocio.' },
  { icono: 'caja', titulo: 'Inventario al día', texto: 'Stock por producto y variante, con avisos cuando algo está por agotarse.' },
  { icono: 'carrito', titulo: 'Pedidos sin enredos', texto: 'Carrito, checkout con boleta o factura y seguimiento del estado de cada pedido.' },
  { icono: 'etiqueta', titulo: 'Cupones de descuento', texto: 'Porcentajes o montos fijos, con fechas de inicio y fin para tus campañas.' },
  { icono: 'grafico', titulo: 'Estadísticas de ventas', texto: 'Ventas diarias y productos más vendidos para decidir con datos.' },
  { icono: 'escudo', titulo: 'Seguro por diseño', texto: 'Cada tienda tiene sus datos aislados y sus clientes, sus propias cuentas.' },
]

const PASOS = [
  { titulo: 'Crea tu cuenta', texto: 'Solo necesitas tu nombre y un correo.' },
  { titulo: 'Elige un plan', texto: 'Pruébalo gratis 7 días, sin tarjeta.' },
  { titulo: 'Carga tus productos', texto: 'Agrega fotos, precios y stock.' },
  { titulo: 'Empieza a vender', texto: 'Comparte el enlace de tu tienda.' },
]

/** Vista previa decorativa del panel: no usa datos reales. */
function VistaPrevia() {
  const barras = [40, 65, 45, 80, 60, 95, 70]
  return (
    <div className="relative mx-auto w-full max-w-lg animate-flotar" aria-hidden="true">
      <div className="absolute -inset-4 rounded-3xl bg-linear-to-tr from-marca-400/30 via-teal-300/20 to-sky-400/30 blur-2xl" />
      <div className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/90 shadow-2xl shadow-marca-900/10 backdrop-blur">
        <div className="flex items-center gap-1.5 border-b border-slate-100 px-4 py-3">
          <span className="size-2.5 rounded-full bg-red-300" />
          <span className="size-2.5 rounded-full bg-amber-300" />
          <span className="size-2.5 rounded-full bg-marca-300" />
          <span className="ml-3 h-2 w-32 rounded-full bg-slate-100" />
        </div>
        <div className="grid grid-cols-3 gap-3 p-4">
          {[
            ['Ventas hoy', 'S/ 1 240'],
            ['Pedidos', '18'],
            ['Clientes', '+6'],
          ].map(([titulo, valor]) => (
            <div key={titulo} className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-left">
              <p className="text-[10px] font-medium tracking-wide text-slate-400 uppercase">{titulo}</p>
              <p className="mt-1 text-sm font-bold text-slate-900">{valor}</p>
            </div>
          ))}
          <div className="col-span-3 rounded-xl border border-slate-100 p-3">
            <p className="text-left text-[10px] font-medium tracking-wide text-slate-400 uppercase">Últimos 7 días</p>
            <div className="mt-3 flex h-24 items-end gap-2">
              {barras.map((alto, i) => (
                <div
                  key={i}
                  style={{ height: `${alto}%` }}
                  className="flex-1 rounded-t-md bg-linear-to-t from-marca-600 to-teal-400"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-5 -left-4 flex items-center gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2 shadow-lg">
        <span className="flex size-7 items-center justify-center rounded-full bg-marca-100 text-marca-700">
          <Icono nombre="carrito" className="size-4" />
        </span>
        <span className="text-left text-xs">
          <span className="block font-semibold text-slate-900">Nuevo pedido</span>
          <span className="text-slate-500">hace 2 minutos</span>
        </span>
      </div>
    </div>
  )
}

function TarjetaPlan({ plan, destacado }) {
  const caracteristicas = [
    `Hasta ${plan.maxProductos} productos activos`,
    `Hasta ${plan.maxCategorias} categorías`,
    `${plan.maxImagenesProducto} imágenes por producto`,
    ESTADISTICAS[plan.funcionalidades?.estadisticas],
  ].filter(Boolean)

  return (
    <article
      className={`relative flex flex-col rounded-2xl p-6 transition duration-300 hover:-translate-y-1 ${
        destacado
          ? 'bg-tinta text-white shadow-2xl shadow-marca-900/30 ring-2 ring-marca-500 md:-my-4 md:py-10'
          : 'border border-slate-200 bg-white shadow-xs hover:shadow-lg'
      }`}
    >
      {destacado && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-linear-to-r from-marca-500 to-teal-400 px-3 py-1 text-xs font-semibold text-white shadow">
          Más popular
        </span>
      )}
      <h3 className={`text-lg font-semibold ${destacado ? 'text-white' : 'text-slate-900'}`}>{plan.nombre}</h3>
      <p className={`mt-1 text-sm ${destacado ? 'text-white/75' : 'text-slate-500'}`}>{plan.descripcion}</p>
      <p className="mt-5">
        <span className={`text-4xl font-extrabold tracking-tight ${destacado ? 'text-white' : 'text-slate-900'}`}>
          {formatearSoles(plan.precio)}
        </span>
        <span className={`text-sm ${destacado ? 'text-white/60' : 'text-slate-500'}`}> / mes</span>
      </p>
      <ul className={`mt-6 flex-1 space-y-3 text-sm ${destacado ? 'text-white/85' : 'text-slate-700'}`}>
        {caracteristicas.map((texto) => (
          <li key={texto} className="flex gap-2">
            <span
              className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full text-[10px] ${
                destacado ? 'bg-marca-500 text-white' : 'bg-marca-100 text-marca-700'
              }`}
              aria-hidden="true"
            >
              ✓
            </span>
            {texto}
          </li>
        ))}
      </ul>
      <Link
        to="/registro"
        className={`mt-8 rounded-lg px-4 py-2.5 text-center text-sm font-semibold transition ${
          destacado
            ? 'bg-linear-to-r from-marca-500 to-teal-400 text-white hover:brightness-110'
            : 'bg-marca-600 text-white hover:bg-marca-700'
        }`}
      >
        Probar 7 días gratis
      </Link>
    </article>
  )
}

export default function Inicio() {
  const [planes, setPlanes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    listarPlanes()
      .then(setPlanes)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
  }, [])

  // Con tres o más planes se destaca el del medio.
  const indiceDestacado = planes.length >= 3 ? Math.floor(planes.length / 2) : -1

  return (
    <>
      {/* Portada */}
      <section className="relative overflow-hidden">
        <div className="fondo-cuadricula absolute inset-0" aria-hidden="true" />
        <div className="absolute -top-40 -left-32 size-96 rounded-full bg-marca-300/40 blur-3xl" aria-hidden="true" />
        <div className="absolute top-20 -right-32 size-96 rounded-full bg-sky-300/30 blur-3xl" aria-hidden="true" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 py-16 md:py-24 lg:grid-cols-2">
          <div className="animate-aparecer text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-marca-200 bg-white/70 px-3 py-1 text-xs font-semibold text-marca-700 shadow-xs backdrop-blur">
              <span className="size-1.5 animate-pulse rounded-full bg-marca-500" />
              7 días gratis en cualquier plan
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-balance text-slate-900 md:text-6xl">
              Crea tu tienda online y <span className="texto-degradado">empieza a vender hoy</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-pretty text-slate-600 lg:mx-0">
              Administra productos, inventario, pedidos y descuentos desde un solo panel. Sin programar, sin
              complicaciones.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link
                to="/registro"
                className="group inline-flex items-center gap-2 rounded-xl bg-marca-600 px-6 py-3 font-semibold text-white shadow-lg shadow-marca-600/30 transition hover:-translate-y-0.5 hover:bg-marca-700"
              >
                Crear mi tienda
                <span className="transition group-hover:translate-x-0.5" aria-hidden="true">→</span>
              </Link>
              <a
                href="#planes"
                className="rounded-xl border border-slate-300 bg-white/80 px-6 py-3 font-semibold text-slate-700 backdrop-blur transition hover:border-slate-400 hover:bg-slate-50"
              >
                Ver planes
              </a>
            </div>
            <p className="mt-6 text-sm text-slate-500">Sin tarjeta de crédito · Cancela cuando quieras</p>
          </div>

          <div className="animate-aparecer [animation-delay:150ms]">
            <VistaPrevia />
          </div>
        </div>
      </section>

      {/* Funcionalidades */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-wide text-marca-600 uppercase">Todo en un lugar</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
            Lo que necesitas para vender en línea
          </h2>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FUNCIONALIDADES.map((f) => (
            <article
              key={f.titulo}
              className="group rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-marca-200 hover:shadow-xl hover:shadow-marca-900/5"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-linear-to-br from-marca-500 to-teal-400 text-white shadow-md shadow-marca-600/20 transition group-hover:scale-110">
                <Icono nombre={f.icono} />
              </span>
              <h3 className="mt-4 font-semibold text-slate-900">{f.titulo}</h3>
              <p className="mt-1 text-sm text-slate-600">{f.texto}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="border-y border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900">Tu tienda lista en minutos</h2>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PASOS.map((paso, i) => (
              <li key={paso.titulo} className="relative text-center">
                {i < PASOS.length - 1 && (
                  <span
                    className="absolute top-6 left-[calc(50%+2rem)] hidden h-px w-[calc(100%-4rem)] bg-linear-to-r from-marca-300 to-transparent lg:block"
                    aria-hidden="true"
                  />
                )}
                <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-marca-50 text-lg font-bold text-marca-700 ring-4 ring-marca-100">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-semibold text-slate-900">{paso.titulo}</h3>
                <p className="mt-1 text-sm text-slate-600">{paso.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Planes */}
      <section id="planes" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-wide text-marca-600 uppercase">Planes</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Crece a tu ritmo</h2>
          <p className="mt-3 text-slate-600">Empieza con el que necesitas y cámbialo cuando tu negocio crezca.</p>
        </div>
        <div className="mt-14">
          {cargando && (
            <div className="grid gap-6 md:grid-cols-3" aria-label="Cargando planes">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
              ))}
            </div>
          )}
          <Alerta>{error}</Alerta>
          {!cargando && !error && (
            <div className="grid items-center gap-6 md:grid-cols-3">
              {planes.map((plan, i) => (
                <TarjetaPlan key={plan.id} plan={plan} destacado={i === indiceDestacado} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Llamado final */}
      <section className="px-4 pb-20">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-linear-to-br from-marca-700 via-marca-600 to-teal-500 px-6 py-14 text-center shadow-2xl shadow-marca-900/20">
          <div className="absolute -top-24 -right-24 size-72 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
          <div className="absolute -bottom-24 -left-24 size-72 rounded-full bg-sky-300/20 blur-2xl" aria-hidden="true" />
          <h2 className="relative text-3xl font-bold tracking-tight text-balance text-white md:text-4xl">
            ¿Listo para abrir tu tienda?
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-marca-50">
            Crea tu cuenta en menos de un minuto y prueba todas las funciones gratis durante 7 días.
          </p>
          <Link
            to="/registro"
            className="relative mt-8 inline-block rounded-xl bg-white px-7 py-3 font-semibold text-marca-700 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            Empezar gratis
          </Link>
        </div>
      </section>
    </>
  )
}
