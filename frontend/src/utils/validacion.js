/**
 * Validaciones del lado del cliente. Repiten las reglas del backend para mostrar el error
 * junto al campo antes de enviar; el backend sigue siendo quien decide.
 *
 * Cada regla recibe el valor y devuelve un mensaje de error o '' si es válido.
 *   const errores = validar(datos, { correo: [obligatorio('el correo'), correo] })
 */

import { separarTelefono } from './telefono'

const texto = (valor) => (valor == null ? '' : String(valor).trim())

// Usuario@dominio.ext: exige un punto en el dominio (el @Email del backend acepta "a@b").
const RE_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/
// "+código número", solo dígitos: "+51 987654321".
const RE_TELEFONO = /^\+\d{1,3} \d+$/
// Misma regla que Formatos.SOLO_LETRAS del backend.
const RE_SOLO_LETRAS = /^(?=.*\p{L})[\p{L}\s'.-]+$/u
const RE_COLOR = /^#[0-9a-fA-F]{6}$/

export const obligatorio = (nombre) => (valor) => (texto(valor) ? '' : `Ingresa ${nombre}.`)

export const maximo = (limite) => (valor) =>
  texto(valor).length > limite ? `No puede superar los ${limite} caracteres.` : ''

export const minimo = (limite) => (valor) =>
  texto(valor) && texto(valor).length < limite ? `Debe tener al menos ${limite} caracteres.` : ''

export const correo = (valor) =>
  texto(valor) && !RE_CORREO.test(texto(valor)) ? 'Ingresa un correo válido, por ejemplo nombre@correo.com.' : ''

/** Teléfono "+51 987654321" (ver CampoTelefono): solo dígitos y la cantidad exacta del país elegido. */
export const telefono = (valor) => {
  const v = texto(valor)
  if (!v) return ''
  const { pais, numero } = separarTelefono(v)
  if (!RE_TELEFONO.test(v)) return 'El teléfono solo puede tener números.'
  if (numero.length !== pais.digitos) {
    return `Un teléfono de ${pais.nombre} (+${pais.prefijo}) debe tener ${pais.digitos} dígitos; tiene ${numero.length}.`
  }
  return ''
}

/** Nombres, distritos, ciudades...: letras (con tildes y ñ), espacios, apóstrofos, puntos y guiones. */
export const soloLetras = (valor) => {
  const v = texto(valor)
  if (!v) return ''
  if (/\d/.test(v)) return 'No puede contener números.'
  return RE_SOLO_LETRAS.test(v) ? '' : 'Usa solo letras, sin símbolos.'
}

export const url = (valor) => {
  const v = texto(valor)
  if (!v) return ''
  try {
    const { protocol } = new URL(v)
    return protocol === 'http:' || protocol === 'https:' ? '' : 'La URL debe empezar con http:// o https://.'
  } catch {
    return 'Ingresa una URL válida, por ejemplo https://misitio.com/imagen.jpg.'
  }
}

export const color = (valor) => (texto(valor) && !RE_COLOR.test(texto(valor)) ? 'Elige un color válido.' : '')

/** Número (acepta coma decimal) dentro de un rango. `min` exclusivo con `minExclusivo`. */
export const numero =
  ({ min, max, minExclusivo = false, entero = false } = {}) =>
  (valor) => {
    const v = texto(valor).replace(',', '.')
    if (!v) return ''
    const n = Number(v)
    if (!Number.isFinite(n)) return 'Ingresa un número válido.'
    if (entero && !Number.isInteger(n)) return 'Ingresa un número entero.'
    if (min != null && (minExclusivo ? n <= min : n < min)) {
      return minExclusivo ? `Debe ser mayor que ${min}.` : `No puede ser menor que ${min}.`
    }
    if (max != null && n > max) return `No puede ser mayor que ${max}.`
    if (!entero && /\.\d{3,}$/.test(v)) return 'Usa como máximo 2 decimales.'
    return ''
  }

// Prefijos de RUC que emite SUNAT: 10 (persona natural), 15, 16, 17 y 20 (empresas y otros).
const PREFIJOS_RUC = ['10', '15', '16', '17', '20']

/** Misma regla que el backend: DNI de 8 dígitos; RUC de 11 que empieza con un prefijo válido. */
export function documentoIdentidad(tipo, numero) {
  const v = texto(numero)
  if (tipo === 'DNI') return /^\d{8}$/.test(v) ? '' : 'El DNI debe tener 8 dígitos.'
  if (!/^\d{11}$/.test(v)) return 'El RUC debe tener 11 dígitos.'
  return PREFIJOS_RUC.includes(v.slice(0, 2)) ? '' : 'El RUC debe empezar con 10, 15, 16, 17 o 20.'
}

/** Aplica las reglas de cada campo y devuelve { campo: 'primer error' } solo con los inválidos. */
export function validar(datos, esquema) {
  const errores = {}
  for (const [campo, reglas] of Object.entries(esquema)) {
    for (const regla of reglas) {
      const mensaje = regla(datos[campo], datos)
      if (mensaje) {
        errores[campo] = mensaje
        break
      }
    }
  }
  return errores
}

export const hayErrores = (errores) => Object.keys(errores).length > 0
