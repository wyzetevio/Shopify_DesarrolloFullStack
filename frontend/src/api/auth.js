import { apiPropietario, apiPublica } from './cliente'

// Cuenta del propietario (dueño de tiendas). Ver docs/API_BACKEND.md.

/**
 * POST /api/auth/login. Con la verificación por correo activa responde
 * { requiereCodigo: true, desafioId, correoEnmascarado } y la sesión empieza en verificarCodigo;
 * si no, directamente { usuarioId, nombre, correoElectronico, roles }.
 */
export async function iniciarSesion({ correoElectronico, contrasena }) {
  const { data } = await apiPublica.post('/auth/login', { correoElectronico, contrasena })
  return data
}

/**
 * Segundo paso del login o del registro: POST /api/auth/{login|registro}/verificar
 * → { usuarioId, nombre, correoElectronico, roles }. En el registro, aquí se crea la cuenta.
 */
export async function verificarCodigo(motivo, { desafioId, codigo }) {
  const { data } = await apiPublica.post(`/auth/${motivo}/verificar`, { desafioId, codigo })
  return data
}

/** POST /api/auth/codigo/reenviar → 204. Envía un código nuevo (hay que esperar 30 s entre envíos). */
export async function reenviarCodigo(desafioId) {
  await apiPublica.post('/auth/codigo/reenviar', { desafioId })
}

/**
 * POST /api/auth/registro. Con la verificación por correo activa responde
 * { requiereCodigo: true, desafioId, correoEnmascarado }: la cuenta se crea al confirmar el código.
 * Si no, la cuenta queda con sesión iniciada (cookie HttpOnly).
 */
export async function registrarse({ nombre, correoElectronico, contrasena }) {
  const { data } = await apiPublica.post('/auth/registro', { nombre, correoElectronico, contrasena })
  return data
}

/** POST /api/auth/logout → 204: borra la cookie de la sesión. */
export async function cerrarSesionPropietario() {
  await apiPublica.post('/auth/logout')
}

/** GET /api/auth/me → { id, nombre, correoElectronico, activo, roles }. Sin sesión, 401. */
export async function obtenerUsuarioActual() {
  const { data } = await apiPropietario.get('/auth/me')
  return data
}
