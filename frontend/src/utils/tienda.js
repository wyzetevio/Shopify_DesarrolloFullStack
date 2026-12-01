import { diasRestantes, formatearFecha } from './formato'
import { quitarTildes } from './texto'
import { normalizarTelefono } from './telefono'
import { color, correo, maximo, obligatorio, telefono, url } from './validacion'

/**
 * Situación de una tienda según docs/API_BACKEND.md ("Situación de una tienda").
 * tono: verde | ambar | rojo | gris (lo usa EstadoTienda para el color).
 */
export function estadoTienda(tienda) {
  if (!tienda.activo) {
    return {
      etiqueta: 'Desactivada',
      tono: 'gris',
      detalle: 'La desactivaste. Reactívala para volver a administrarla.',
    }
  }
  if (tienda.suscripcionTipo === 'PRUEBA') {
    const dias = diasRestantes(tienda.suscripcionFin)
    return {
      etiqueta: `Prueba gratis · ${dias} ${dias === 1 ? 'día' : 'días'}`,
      tono: 'ambar',
      detalle: `Prueba del plan ${tienda.planNombre} hasta el ${formatearFecha(tienda.suscripcionFin)}. Puedes configurarla, pero no es visible al público hasta que contrates un plan.`,
    }
  }
  if (tienda.suscripcionTipo === 'PAGADA') {
    return {
      etiqueta: 'Publicada',
      tono: 'verde',
      detalle: `Plan ${tienda.planNombre} vigente hasta el ${formatearFecha(tienda.suscripcionFin)}.`,
    }
  }
  return {
    etiqueta: 'Solo lectura',
    tono: 'rojo',
    detalle:
      'La suscripción venció o fue cancelada. Puedes consultar todo, pero para hacer cambios hay que contratar un plan.',
  }
}

/** Misma regla que SlugUtil del backend: "Café Ñandú!" → "cafe-nandu". */
export function generarSlug(texto) {
  return quitarTildes(texto)
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** Los campos opcionales vacíos se envían como null en lugar de "". */
export function vaciosANull(datos) {
  return Object.fromEntries(
    Object.entries(datos).map(([clave, valor]) => [
      clave,
      typeof valor === 'string' && valor.trim() === '' ? null : valor,
    ]),
  )
}

export const COLOR_POR_DEFECTO = '#059669'

/** Reglas de "Nueva tienda" y "Configuración": las mismas del backend. */
export const ESQUEMA_TIENDA = {
  nombre: [obligatorio('el nombre de la tienda'), maximo(150)],
  slug: [maximo(100)],
  urlLogo: [url, maximo(500)],
  urlBanner: [url, maximo(500)],
  colorPrimario: [color],
  correoContacto: [correo, maximo(150)],
  telefonoContacto: [telefono, maximo(30)],
}

/** Datos editables de una tienda: los comparten "Nueva tienda" y "Configuración". */
export function datosInicialesTienda(tienda) {
  return {
    nombre: tienda?.nombre ?? '',
    descripcion: tienda?.descripcion ?? '',
    urlLogo: tienda?.urlLogo ?? '',
    urlBanner: tienda?.urlBanner ?? '',
    colorPrimario: tienda?.colorPrimario ?? COLOR_POR_DEFECTO,
    correoContacto: tienda?.correoContacto ?? '',
    telefonoContacto: normalizarTelefono(tienda?.telefonoContacto),
  }
}
