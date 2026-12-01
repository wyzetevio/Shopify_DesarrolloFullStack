// Preferencias que se guardan en el navegador: la tienda que se administra y el carrito sin sesión.
// Las sesiones NO se guardan aquí: el backend las mantiene en cookies HttpOnly (ver CookiesSesion),
// que JavaScript no puede leer.

const CLAVE_PROPIETARIO_ANTIGUA = 'shopcloud.propietario'
const CLAVE_TIENDA_ACTUAL = 'shopcloud.tiendaActual'

// localStorage puede fallar (modo privado, almacenamiento bloqueado): la app sigue funcionando sin él.
function leer(clave) {
  try {
    const valor = localStorage.getItem(clave)
    return valor ? JSON.parse(valor) : null
  } catch {
    return null
  }
}

function escribir(clave, valor) {
  try {
    if (valor === null || valor === undefined) {
      localStorage.removeItem(clave)
    } else {
      localStorage.setItem(clave, JSON.stringify(valor))
    }
  } catch {
    // Sin almacenamiento la sesión dura solo mientras la página esté abierta.
  }
}

/** Id de la tienda que el propietario está administrando. Se envía en X-Tenant-ID. */
export const tiendaActual = {
  obtener: () => leer(CLAVE_TIENDA_ACTUAL),
  guardar: (tiendaId) => escribir(CLAVE_TIENDA_ACTUAL, tiendaId),
  borrar: () => escribir(CLAVE_TIENDA_ACTUAL, null),
}

// Versiones anteriores guardaban aquí los tokens de sesión: se borran si quedaron.
try {
  Object.keys(localStorage)
    .filter((clave) => clave === CLAVE_PROPIETARIO_ANTIGUA || clave.startsWith('shopcloud.cliente.'))
    .forEach((clave) => localStorage.removeItem(clave))
} catch {
  // Sin almacenamiento no hay nada que borrar.
}

/**
 * Carrito de un visitante en una tienda, antes de iniciar sesión: [{ productoId, varianteId, cantidad }].
 * Es el mismo formato que POST /api/carrito/sincronizar. Solo guarda qué y cuánto:
 * precios y stock se leen siempre del catálogo.
 */
export const carritoLocal = {
  obtener: (slug) => {
    const items = leer(`shopcloud.carrito.${slug}`)
    return Array.isArray(items) ? items : []
  },
  guardar: (slug, items) => escribir(`shopcloud.carrito.${slug}`, items.length > 0 ? items : null),
}
