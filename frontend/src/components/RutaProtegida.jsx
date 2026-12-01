import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext'
import Cargando from './ui/Cargando'

/** Deja pasar solo al propietario con sesión; si no, lo lleva al login y recuerda a dónde iba. */
export default function RutaProtegida() {
  const { autenticado, verificando } = useAuth()
  const ubicacion = useLocation()

  // Todavía no se sabe si la cookie de sesión vale (el backend puede tardar en despertar).
  if (verificando) {
    return <Cargando />
  }

  if (!autenticado) {
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />
  }
  return <Outlet />
}
