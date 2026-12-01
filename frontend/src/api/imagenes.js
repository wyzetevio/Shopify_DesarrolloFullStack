import { API_URL, apiPropietario } from './cliente'

export const TIPOS_IMAGEN = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
export const TAMANO_MAXIMO_IMAGEN = 2 * 1024 * 1024

/**
 * POST /api/imagenes (multipart, campo "archivo") → { ruta: '/api/publico/imagenes/uuid.png' }.
 * Devuelve la URL completa, lista para guardarla en urlLogo / urlBanner.
 */
export async function subirImagen(archivo) {
  const formulario = new FormData()
  formulario.append('archivo', archivo)
  const { data } = await apiPropietario.post('/imagenes', formulario)
  return `${API_URL}${data.ruta}`
}
