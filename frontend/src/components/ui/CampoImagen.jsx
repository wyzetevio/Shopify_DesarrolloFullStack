import { useId, useRef, useState } from 'react'
import { subirImagen, TAMANO_MAXIMO_IMAGEN, TIPOS_IMAGEN } from '../../api/imagenes'

/**
 * Imagen (logo, banner): se sube un archivo desde la computadora o se pega una URL.
 * Como Campo, `onChange` y `onBlur` reciben { target: { name, value } } con la URL final.
 */
export default function CampoImagen({ etiqueta, name, value, onChange, onBlur, error, disabled = false, ancha = false }) {
  const id = useId()
  const entrada = useRef(null)
  const [subiendo, setSubiendo] = useState(false)
  const [errorSubida, setErrorSubida] = useState('')
  const [verUrl, setVerUrl] = useState(false)
  const [falloVista, setFalloVista] = useState(false)

  const emitir = (valor) => onChange?.({ target: { name, value: valor } })
  const mensaje = errorSubida || error

  async function elegirArchivo(evento) {
    const archivo = evento.target.files?.[0]
    evento.target.value = '' // permite volver a elegir el mismo archivo
    if (!archivo) return
    setErrorSubida('')
    if (!TIPOS_IMAGEN.includes(archivo.type)) {
      setErrorSubida('El archivo debe ser una imagen PNG, JPG, WEBP o GIF.')
      return
    }
    if (archivo.size > TAMANO_MAXIMO_IMAGEN) {
      setErrorSubida('La imagen no puede pesar más de 2 MB.')
      return
    }
    setSubiendo(true)
    try {
      const url = await subirImagen(archivo)
      setFalloVista(false)
      emitir(url)
    } catch (e) {
      setErrorSubida(e.message || 'No se pudo subir la imagen.')
    } finally {
      setSubiendo(false)
    }
  }

  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-slate-700">{etiqueta}</span>
      <div className="flex flex-wrap items-center gap-3">
        <div
          className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 ${
            ancha ? 'h-16 w-40' : 'size-16'
          }`}
        >
          {value && !falloVista ? (
            <img src={value} alt={`Vista previa: ${etiqueta}`} onError={() => setFalloVista(true)} className="size-full object-contain" />
          ) : (
            <span className="px-1 text-center text-xs text-slate-400">{value ? 'No se pudo cargar' : 'Sin imagen'}</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={entrada} id={id} type="file" accept={TIPOS_IMAGEN.join(',')} onChange={elegirArchivo} disabled={disabled || subiendo} className="sr-only" />
          <button
            type="button"
            onClick={() => entrada.current?.click()}
            disabled={disabled || subiendo}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-xs hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {subiendo ? 'Subiendo…' : value ? 'Cambiar imagen' : 'Subir imagen'}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => {
                setErrorSubida('')
                emitir('')
              }}
              disabled={disabled || subiendo}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-60"
            >
              Quitar
            </button>
          )}
          <button
            type="button"
            onClick={() => setVerUrl((v) => !v)}
            disabled={disabled}
            className="rounded-lg px-3 py-2 text-sm font-medium text-marca-700 hover:bg-slate-100 disabled:opacity-60"
          >
            {verUrl ? 'Ocultar URL' : 'Usar una URL'}
          </button>
        </div>
      </div>
      {verUrl && (
        <input
          type="url"
          name={name}
          aria-label={`URL de ${etiqueta.toLowerCase()}`}
          placeholder="https://..."
          maxLength={500}
          value={value}
          onChange={(e) => {
            setFalloVista(false)
            setErrorSubida('')
            emitir(e.target.value)
          }}
          onBlur={() => onBlur?.({ target: { name, value } })}
          disabled={disabled}
          className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-xs outline-none placeholder:text-slate-400 focus:border-marca-500 focus:ring-4 focus:ring-marca-100 disabled:bg-slate-50"
        />
      )}
      {mensaje ? (
        <p className="mt-1 flex items-start gap-1 text-sm text-red-600">
          <span aria-hidden="true">⚠</span>
          {mensaje}
        </p>
      ) : (
        <p className="mt-1 text-xs text-slate-500">PNG, JPG, WEBP o GIF de hasta 2 MB.</p>
      )}
    </div>
  )
}
