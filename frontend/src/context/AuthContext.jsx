import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { cerrarSesionPropietario, iniciarSesion, obtenerUsuarioActual, registrarse, verificarCodigo } from '../api/auth'
import { configurarAlExpirarSesionPropietario } from '../api/cliente'
import { tiendaActual } from '../api/sesion'

const AuthContext = createContext(null)

const usuarioDesdeRespuesta = (respuesta) => ({
  id: respuesta.usuarioId,
  nombre: respuesta.nombre,
  correoElectronico: respuesta.correoElectronico,
  roles: respuesta.roles ?? [],
})

/**
 * Sesión del propietario: quién es y si inició sesión.
 * El token vive en una cookie HttpOnly que JavaScript no puede leer, así que al abrir la app
 * se pregunta al backend (/auth/me) si hay sesión. Mientras tanto, `verificando` es true.
 */
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [verificando, setVerificando] = useState(true)

  /** Olvida la sesión en la app (sin llamar al backend): para cuando la cookie ya no vale. */
  const olvidarSesion = useCallback(() => {
    tiendaActual.borrar()
    setUsuario(null)
  }, [])

  /** Cierra la sesión: el backend borra la cookie. */
  const cerrarSesion = useCallback(() => {
    olvidarSesion()
    cerrarSesionPropietario().catch(() => {
      // Si falla, la cookie vence sola; la app ya no muestra la sesión.
    })
  }, [olvidarSesion])

  // Si la API responde 401 (sesión vencida o inválida), se olvida la sesión.
  // RutaProtegida se encarga de llevar al login.
  useEffect(() => {
    configurarAlExpirarSesionPropietario(olvidarSesion)
  }, [olvidarSesion])

  // Al abrir la app: ¿la cookie de sesión sigue valiendo?
  useEffect(() => {
    let vigente = true
    obtenerUsuarioActual()
      .then((datos) => vigente && setUsuario({ ...datos, roles: datos.roles ?? [] }))
      .catch(() => vigente && setUsuario(null))
      .finally(() => vigente && setVerificando(false))
    return () => {
      vigente = false
    }
  }, [])

  const guardarSesion = useCallback((respuesta) => {
    setUsuario(usuarioDesdeRespuesta(respuesta))
    setVerificando(false)
  }, [])

  /**
   * Primer paso del login. Si el backend pide el código del correo, devuelve
   * { requiereCodigo: true, desafioId, correoEnmascarado } y la sesión aún no se inicia.
   */
  const siNoPideCodigo = useCallback(
    (respuesta) => {
      if (respuesta.requiereCodigo) return respuesta
      guardarSesion(respuesta)
      return { requiereCodigo: false }
    },
    [guardarSesion],
  )

  const entrar = useCallback(async (credenciales) => siNoPideCodigo(await iniciarSesion(credenciales)), [siNoPideCodigo])

  /** Igual que `entrar`: si pide el código, la cuenta todavía no existe. */
  const crearCuenta = useCallback(async (datos) => siNoPideCodigo(await registrarse(datos)), [siNoPideCodigo])

  /** Segundo paso (motivo 'login' o 'registro'): con el código correcto se inicia la sesión. */
  const confirmarCodigo = useCallback(
    async (motivo, desafioId, codigo) => guardarSesion(await verificarCodigo(motivo, { desafioId, codigo })),
    [guardarSesion],
  )

  const valor = useMemo(
    () => ({
      usuario,
      autenticado: Boolean(usuario),
      verificando,
      entrar,
      confirmarCodigo,
      crearCuenta,
      cerrarSesion,
    }),
    [usuario, verificando, entrar, confirmarCodigo, crearCuenta, cerrarSesion],
  )

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

// oxlint-disable-next-line react/only-export-components -- el hook vive junto a su Provider
export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  }
  return contexto
}
