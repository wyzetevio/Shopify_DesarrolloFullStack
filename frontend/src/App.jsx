import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import RequiereTienda from './components/RequiereTienda'
import RutaProtegida from './components/RutaProtegida'
import { AuthProvider } from './context/AuthContext'
import { AvisosProvider } from './context/AvisosContext'
import { TiendaProvider } from './context/TiendaContext'
import PanelLayout from './layouts/PanelLayout'
import PublicoLayout from './layouts/PublicoLayout'
import TiendaPublicaLayout from './layouts/TiendaPublicaLayout'
import Inicio from './pages/Inicio'
import NoEncontrado from './pages/NoEncontrado'
import Cargando from './components/ui/Cargando'

// Cada página se descarga cuando se visita por primera vez: la landing carga rápido
// y el panel o la tienda pública no pesan en la primera visita.
const AccesoCliente = lazy(() => import('./pages/tienda/AccesoCliente'))
const Carrito = lazy(() => import('./pages/tienda/Carrito'))
const Checkout = lazy(() => import('./pages/tienda/Checkout'))
const MisDatos = lazy(() => import('./pages/tienda/MisDatos'))
const MisPedidos = lazy(() => import('./pages/tienda/MisPedidos'))
const PedidoCliente = lazy(() => import('./pages/tienda/PedidoCliente'))
const Catalogo = lazy(() => import('./pages/tienda/Catalogo'))
const ProductoPublico = lazy(() => import('./pages/tienda/ProductoPublico'))
const Login = lazy(() => import('./pages/auth/Login'))
const Registro = lazy(() => import('./pages/auth/Registro'))
const ConfiguracionTienda = lazy(() => import('./pages/panel/ConfiguracionTienda'))
const Categorias = lazy(() => import('./pages/panel/catalogo/Categorias'))
const DetalleProducto = lazy(() => import('./pages/panel/catalogo/DetalleProducto'))
const Inventario = lazy(() => import('./pages/panel/catalogo/Inventario'))
const NuevoProducto = lazy(() => import('./pages/panel/catalogo/NuevoProducto'))
const Productos = lazy(() => import('./pages/panel/catalogo/Productos'))
const InicioPanel = lazy(() => import('./pages/panel/InicioPanel'))
const Descuentos = lazy(() => import('./pages/panel/Descuentos'))
const Estadisticas = lazy(() => import('./pages/panel/Estadisticas'))
const MetodosPago = lazy(() => import('./pages/panel/MetodosPago'))
const Clientes = lazy(() => import('./pages/panel/clientes/Clientes'))
const DetalleCliente = lazy(() => import('./pages/panel/clientes/DetalleCliente'))
const DetallePedidoPanel = lazy(() => import('./pages/panel/pedidos/DetallePedidoPanel'))
const Pedidos = lazy(() => import('./pages/panel/pedidos/Pedidos'))
const Suscripcion = lazy(() => import('./pages/panel/Suscripcion'))
const MisTiendas = lazy(() => import('./pages/panel/tiendas/MisTiendas'))
const NuevaTienda = lazy(() => import('./pages/panel/tiendas/NuevaTienda'))


// Mapa de rutas:
//   /                 sitio de la plataforma (landing, login, registro)
//   /panel/...        panel del propietario (requiere sesión)
//   /tienda/:slug/... tienda pública de cada comerciante (catálogo, producto, carrito)
export default function App() {
  return (
    <AvisosProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<Cargando />}>
            <Routes>
              <Route element={<PublicoLayout />}>
                <Route index element={<Inicio />} />
                <Route path="login" element={<Login />} />
                <Route path="registro" element={<Registro />} />
                <Route path="*" element={<NoEncontrado />} />
              </Route>

              {/* Tienda pública de cada comerciante, con su propio diseño y carrito. */}
              <Route path="tienda/:slug" element={<TiendaPublicaLayout />}>
                <Route index element={<Catalogo />} />
                <Route path="producto/:id" element={<ProductoPublico />} />
                <Route path="carrito" element={<Carrito />} />
                <Route path="ingresar" element={<AccesoCliente modo="ingreso" />} />
                <Route path="registro" element={<AccesoCliente modo="registro" />} />
                <Route path="checkout" element={<Checkout />} />
                <Route path="pedido/:id" element={<PedidoCliente />} />
                <Route path="cuenta" element={<MisDatos />} />
                <Route path="cuenta/pedidos" element={<MisPedidos />} />
              </Route>

              <Route element={<RutaProtegida />}>
                <Route
                  path="panel"
                  element={
                    <TiendaProvider>
                      <PanelLayout />
                    </TiendaProvider>
                  }
                >
                  <Route index element={<InicioPanel />} />
                  <Route path="tiendas" element={<MisTiendas />} />
                  <Route path="tiendas/nueva" element={<NuevaTienda />} />

                  {/* Trabajan sobre la tienda actual (X-Tenant-ID). */}
                  <Route element={<RequiereTienda />}>
                    <Route path="configuracion" element={<ConfiguracionTienda />} />
                    <Route path="suscripcion" element={<Suscripcion />} />
                    <Route path="metodos-pago" element={<MetodosPago />} />
                    <Route path="descuentos" element={<Descuentos />} />
                    <Route path="estadisticas" element={<Estadisticas />} />
                    <Route path="categorias" element={<Categorias />} />
                    <Route path="productos" element={<Productos />} />
                    <Route path="productos/nuevo" element={<NuevoProducto />} />
                    <Route path="productos/:id" element={<DetalleProducto />} />
                    <Route path="inventario" element={<Inventario />} />
                    <Route path="pedidos" element={<Pedidos />} />
                    <Route path="pedidos/:id" element={<DetallePedidoPanel />} />
                    <Route path="clientes" element={<Clientes />} />
                    <Route path="clientes/:id" element={<DetalleCliente />} />
                  </Route>
                </Route>
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </AvisosProvider>
  )
}
