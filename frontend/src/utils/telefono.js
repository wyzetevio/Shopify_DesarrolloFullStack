/**
 * Teléfonos con código de país. Se guardan como "+51 987654321": código, un espacio y solo dígitos.
 * La lista y la cantidad de dígitos son las mismas que Formatos.TELEFONO en el backend.
 */
export const PAISES = [
  { codigo: 'PE', nombre: 'Perú', bandera: '🇵🇪', prefijo: '51', digitos: 9, ejemplo: '987654321' },
  { codigo: 'AR', nombre: 'Argentina', bandera: '🇦🇷', prefijo: '54', digitos: 10, ejemplo: '1123456789' },
  { codigo: 'BO', nombre: 'Bolivia', bandera: '🇧🇴', prefijo: '591', digitos: 8, ejemplo: '71234567' },
  { codigo: 'BR', nombre: 'Brasil', bandera: '🇧🇷', prefijo: '55', digitos: 11, ejemplo: '11912345678' },
  { codigo: 'CL', nombre: 'Chile', bandera: '🇨🇱', prefijo: '56', digitos: 9, ejemplo: '912345678' },
  { codigo: 'CO', nombre: 'Colombia', bandera: '🇨🇴', prefijo: '57', digitos: 10, ejemplo: '3001234567' },
  { codigo: 'EC', nombre: 'Ecuador', bandera: '🇪🇨', prefijo: '593', digitos: 9, ejemplo: '991234567' },
  { codigo: 'ES', nombre: 'España', bandera: '🇪🇸', prefijo: '34', digitos: 9, ejemplo: '612345678' },
  { codigo: 'US', nombre: 'EE. UU. / Canadá', bandera: '🇺🇸', prefijo: '1', digitos: 10, ejemplo: '2025550123' },
  { codigo: 'MX', nombre: 'México', bandera: '🇲🇽', prefijo: '52', digitos: 10, ejemplo: '5512345678' },
  { codigo: 'PY', nombre: 'Paraguay', bandera: '🇵🇾', prefijo: '595', digitos: 9, ejemplo: '981123456' },
  { codigo: 'UY', nombre: 'Uruguay', bandera: '🇺🇾', prefijo: '598', digitos: 8, ejemplo: '94123456' },
  { codigo: 'VE', nombre: 'Venezuela', bandera: '🇻🇪', prefijo: '58', digitos: 10, ejemplo: '4121234567' },
]

export const PAIS_POR_DEFECTO = PAISES[0]

const paisPorCodigo = (codigo) => PAISES.find((p) => p.codigo === codigo) ?? PAIS_POR_DEFECTO

/**
 * Separa un teléfono guardado en { pais, numero }. Acepta también el formato anterior
 * ("+51 987 654 321", "987-654-321"): sin "+" se asume Perú.
 */
export function separarTelefono(valor) {
  const texto = (valor ?? '').trim()
  if (!texto) return { pais: PAIS_POR_DEFECTO, numero: '' }
  const digitos = texto.replace(/\D/g, '')
  if (!texto.startsWith('+')) return { pais: PAIS_POR_DEFECTO, numero: digitos }
  // Con espacio tras el código ("+51 9876...") el prefijo es exacto; si no, el más largo que coincida.
  const prefijoExplicito = texto.match(/^\+(\d{1,3})\s/)?.[1]
  const candidatos = prefijoExplicito
    ? PAISES.filter((p) => p.prefijo === prefijoExplicito)
    : [...PAISES].sort((a, b) => b.prefijo.length - a.prefijo.length).filter((p) => digitos.startsWith(p.prefijo))
  const pais = candidatos[0]
  if (!pais) return { pais: PAIS_POR_DEFECTO, numero: digitos }
  return { pais, numero: digitos.slice(pais.prefijo.length) }
}

/** { pais, numero } → "+51 987654321"; sin número, cadena vacía (el teléfono es opcional). */
export function unirTelefono(pais, numero) {
  const digitos = (numero ?? '').replace(/\D/g, '')
  return digitos ? `+${pais.prefijo} ${digitos}` : ''
}

/** Pasa un teléfono guardado (quizá en el formato anterior) al formato actual. */
export function normalizarTelefono(valor) {
  const { pais, numero } = separarTelefono(valor)
  return unirTelefono(pais, numero)
}

export { paisPorCodigo }
