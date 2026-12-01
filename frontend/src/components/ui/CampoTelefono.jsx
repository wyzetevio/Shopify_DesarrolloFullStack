import { useId, useState } from 'react'
import { PAISES, paisPorCodigo, separarTelefono, unirTelefono } from '../../utils/telefono'

/**
 * Teléfono con selector de país. El input solo acepta dígitos y hasta los que usa el país.
 * Se comporta como un input más: `onChange` y `onBlur` reciben { target: { name, value } }
 * con el valor completo, "+51 987654321" (o '' si no hay número).
 */
export default function CampoTelefono({ etiqueta, name, value, onChange, onBlur, error, disabled = false, required = false, className = '' }) {
  const id = useId()
  const idAyuda = `${id}-ayuda`
  const idError = `${id}-error`
  // El país se recuerda aunque el número esté vacío (si no, volvería siempre a Perú).
  const separado = separarTelefono(value)
  const [codigoPais, setCodigoPais] = useState(separado.pais.codigo)
  const pais = value ? separado.pais : paisPorCodigo(codigoPais)
  const numero = separado.numero

  const emitir = (manejador, nuevoPais, nuevoNumero) =>
    manejador?.({ target: { name, value: unirTelefono(nuevoPais, nuevoNumero) } })

  function cambiarPais(evento) {
    const nuevo = paisPorCodigo(evento.target.value)
    setCodigoPais(nuevo.codigo)
    emitir(onChange, nuevo, numero.slice(0, nuevo.digitos))
  }

  function cambiarNumero(evento) {
    const digitos = evento.target.value.replace(/\D/g, '').slice(0, pais.digitos)
    emitir(onChange, pais, digitos)
  }

  const borde = error
    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
    : 'border-slate-300 focus:border-marca-500 focus:ring-marca-100'
  const base = `rounded-lg border bg-white py-2 text-sm shadow-xs transition outline-none focus:ring-4 disabled:bg-slate-50 disabled:text-slate-500 ${borde}`

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {etiqueta}
      </label>
      <div className="flex gap-2">
        <select
          aria-label="País del teléfono"
          value={pais.codigo}
          onChange={cambiarPais}
          onBlur={() => emitir(onBlur, pais, numero)}
          disabled={disabled}
          className={`${base} w-36 shrink-0 px-2`}
        >
          {PAISES.map((p) => (
            <option key={p.codigo} value={p.codigo}>
              {p.bandera} {p.nombre} +{p.prefijo}
            </option>
          ))}
        </select>
        <input
          id={id}
          name={name}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          pattern="[0-9]*"
          maxLength={pais.digitos}
          placeholder={pais.ejemplo}
          value={numero}
          onChange={cambiarNumero}
          onBlur={() => emitir(onBlur, pais, numero)}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? idError : idAyuda}
          className={`${base} block w-full min-w-0 px-3 placeholder:text-slate-400`}
        />
      </div>
      {!error && (
        <p id={idAyuda} className="mt-1 text-xs text-slate-500">
          Solo números: {pais.digitos} dígitos para {pais.nombre}.
        </p>
      )}
      {error && (
        <p id={idError} className="mt-1 flex items-start gap-1 text-sm text-red-600">
          <span aria-hidden="true">⚠</span>
          {error}
        </p>
      )}
    </div>
  )
}
