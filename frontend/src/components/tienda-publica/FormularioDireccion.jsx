import { useState } from 'react'
import { vaciosANull } from '../../utils/tienda'
import { maximo, obligatorio, soloLetras } from '../../utils/validacion'
import Alerta from '../ui/Alerta'
import Campo from '../ui/Campo'
import { useAvisos } from '../../context/AvisosContext'
import { useValidacion } from '../../hooks/useValidacion'

const VACIA = { lineaDireccion: '', distrito: '', ciudad: '', departamento: '', codigoPostal: '', referencia: '' }

function desde(direccion) {
  if (!direccion) return VACIA
  return Object.fromEntries(Object.keys(VACIA).map((campo) => [campo, direccion[campo] ?? '']))
}

const ESQUEMA_DIRECCION = {
  lineaDireccion: [obligatorio('la dirección'), maximo(255)],
  ciudad: [obligatorio('la ciudad'), soloLetras, maximo(100)],
  distrito: [soloLetras, maximo(100)],
  departamento: [soloLetras, maximo(100)],
  codigoPostal: [
    (v) => (v.trim() && !/^[0-9A-Za-z -]+$/.test(v.trim()) ? 'Usa solo números y letras.' : ''),
    maximo(20),
  ],
  referencia: [maximo(255)],
}

/**
 * Dirección de envío del cliente: nueva o, con `inicial`, para editar.
 * `onGuardar` recibe el cuerpo listo para la API y puede lanzar un ErrorApi.
 */
export default function FormularioDireccion({ inicial, textoBoton = 'Guardar dirección', onGuardar, onCancelar }) {
  const [datos, setDatos] = useState(() => desde(inicial))
  const { errores, setErrores, revisar, revisarSiHayError, revisarTodo } = useValidacion(ESQUEMA_DIRECCION)
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)
  const avisar = useAvisos()

  function cambiar(evento) {
    const nuevos = { ...datos, [evento.target.name]: evento.target.value }
    setDatos(nuevos)
    revisarSiHayError(evento.target.name, nuevos)
  }

  const alSalir = (evento) => revisar(evento.target.name, datos)

  async function enviar(evento) {
    evento.preventDefault()
    setMensaje('')
    if (!revisarTodo(datos)) return
    setEnviando(true)
    try {
      await onGuardar(vaciosANull(datos))
      avisar('Dirección guardada.')
    } catch (e) {
      setErrores(e.errores ?? {})
      setMensaje(Object.keys(e.errores ?? {}).length > 0 ? '' : e.message)
    } finally {
      setEnviando(false)
    }
  }

  const props = (nombre) => ({ name: nombre, value: datos[nombre], onChange: cambiar, onBlur: alSalir, error: errores[nombre] })

  return (
    <form onSubmit={enviar} noValidate className="space-y-3">
      <Alerta>{mensaje}</Alerta>
      <Campo etiqueta="Dirección" placeholder="Av. Larco 123, dpto. 401" required maxLength={255} autoComplete="street-address" {...props('lineaDireccion')} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Campo etiqueta="Distrito" maxLength={100} {...props('distrito')} />
        <Campo etiqueta="Ciudad" required maxLength={100} autoComplete="address-level2" {...props('ciudad')} />
        <Campo etiqueta="Departamento" maxLength={100} autoComplete="address-level1" {...props('departamento')} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Campo etiqueta="Código postal" maxLength={20} inputMode="numeric" placeholder="15074" autoComplete="postal-code" {...props('codigoPostal')} />
        <Campo className="sm:col-span-2" etiqueta="Referencia" placeholder="Frente al parque" maxLength={255} {...props('referencia')} />
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={enviando}
          className="rounded-lg bg-(--tienda) px-4 py-2 text-sm font-medium text-(--tienda-texto) hover:brightness-95 disabled:opacity-60"
        >
          {enviando ? 'Guardando…' : textoBoton}
        </button>
        {onCancelar && (
          <button type="button" onClick={onCancelar} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}
