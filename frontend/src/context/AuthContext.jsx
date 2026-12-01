import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { iniciarSesion, obtenerUsuarioActual, registrarse, verificarCodigo } from '../api/auth'
import { configurarAlExpirarSesionPropietario } from '../api/cliente'
import { sesionPropietario } from '../api/sesion'

const AuthContext = createContext(null)

function sesionDesdeRespuesta(respuesta) {
  return {
    token: respuesta.token,
    usuario: {
      id: respuesta.usuarioId,
      nombre: respuesta.nombre,
      correoElectronico: respuesta.correoElectronico,
      roles: respuesta.roles ?? [],
    },
  }
}

/** Sesión del propietario: quién es y si inició sesión. */
export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(() => sesionPropietario.obtener())

  const cerrarSesion = useCallback(() => {
    sesionPropietario.borrar()
    setSesion(null)
  }, [])

  // Si la API responde 401 (token vencido o inválido), se cierra la sesión.
  // RutaProtegida se encarga de llevar al login.
  useEffect(() => {
    configurarAlExpirarSesionPropietario(cerrarSesion)
  }, [cerrarSesion])

  // Al abrir la app con una sesión guardada, se confirma que el token sigue valiendo
  // y se actualizan los datos del usuario.
  const tokenGuardado = sesion?.token
  useEffect(() => {
    if (!tokenGuardado) return
    let vigente = true
    obtenerUsuarioActual()
      .then((usuario) => {
        if (!vigente) return
        setSesion((actual) => {
          if (!actual) return actual
          const nueva = { ...actual, usuario: { ...actual.usuario, ...usuario } }
          sesionPropietario.guardar(nueva)
          return nueva
        })
      })
      .catch(() => {
        // Un 401 ya cerró la sesión. Otros errores (backend apagado) no la cierran.
      })
    return () => {
      vigente = false
    }
  }, [tokenGuardado])

  const guardarSesion = useCallback((respuesta) => {
    const nueva = sesionDesdeRespuesta(respuesta)
    sesionPropietario.guardar(nueva)
    setSesion(nueva)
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
      usuario: sesion?.usuario ?? null,
      autenticado: Boolean(sesion?.token),
      entrar,
      confirmarCodigo,
      crearCuenta,
      cerrarSesion,
    }),
    [sesion, entrar, confirmarCodigo, crearCuenta, cerrarSesion],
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
