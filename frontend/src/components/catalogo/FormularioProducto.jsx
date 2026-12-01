import { useState } from 'react'
import { vaciosANull } from '../../utils/tienda'
import { maximo, numero, obligatorio } from '../../utils/validacion'
import Alerta from '../ui/Alerta'
import Boton from '../ui/Boton'
import Campo from '../ui/Campo'
import Casilla from '../ui/Casilla'
import { useAvisos } from '../../context/AvisosContext'
import { useValidacion } from '../../hooks/useValidacion'

function datosIniciales(producto) {
  return {
    nombre: producto?.nombre ?? '',
    descripcion: producto?.descripcion ?? '',
    categoriaId: producto?.categoriaId ? String(producto.categoriaId) : '',
    sku: producto?.sku ?? '',
    precio: producto?.precio != null ? String(producto.precio) : '',
    destacado: producto?.destacado ?? false,
  }
}

const ESQUEMA_PRODUCTO = {
  nombre: [obligatorio('el nombre del producto'), maximo(150)],
  precio: [obligatorio('el precio'), numero({ min: 0 })],
  sku: [maximo(100)],
}

/**
 * Datos básicos de un producto. `onGuardar` recibe el cuerpo listo para la API y puede lanzar
 * un ErrorApi: sus errores por campo se muestran bajo cada input.
 * `categorias` son las activas: el backend solo acepta categorías activas.
 */
export default function FormularioProducto({ producto, categorias, textoBoton, onGuardar, deshabilitado = false }) {
  const [datos, setDatos] = useState(() => datosIniciales(producto))
  const avisar = useAvisos()
  const { errores, setErrores, revisar, revisarSiHayError, revisarTodo } = useValidacion(ESQUEMA_PRODUCTO)
  const [aviso, setAviso] = useState({ tipo: 'error', texto: '' })
  const [enviando, setEnviando] = useState(false)

  // Si su categoría fue desactivada, se muestra igual para que se entienda por qué no se puede guardar.
  const categoriaDesactivada =
    producto?.categoriaId && !categorias.some((c) => c.id === producto.categoriaId)
      ? { id: producto.categoriaId, nombre: `${producto.categoriaNombre} (desactivada)` }
      : null

  function cambiar(evento) {
    const { name, value, type, checked } = evento.target
    const nuevos = { ...datos, [name]: type === 'checkbox' ? checked : value }
    setDatos(nuevos)
    revisarSiHayError(evento.target.name, nuevos)
  }

  const alSalir = (evento) => revisar(evento.target.name, datos)

  async function enviar(evento) {
    evento.preventDefault()
    setAviso({ tipo: 'error', texto: '' })
    // El backend solo acepta categorías activas y respondería un 404 poco claro.
    if (categoriaDesactivada && datos.categoriaId === String(categoriaDesactivada.id)) {
      setErrores({ categoriaId: 'Esta categoría está desactivada. Elige otra, elige "Sin categoría" o reactívala.' })
      return
    }
    if (!revisarTodo(datos)) {
      setAviso({ tipo: 'error', texto: 'Revisa los campos marcados.' })
      return
    }
    setEnviando(true)
    try {
      await onGuardar(
        vaciosANull({
          ...datos,
          categoriaId: datos.categoriaId ? Number(datos.categoriaId) : null,
        }),
      )
      if (producto) avisar('Cambios guardados.')
    } catch (error) {
      setErrores(error.errores ?? {})
      setAviso({
        tipo: 'error',
        texto: Object.keys(error.errores ?? {}).length > 0 ? 'Revisa los campos marcados.' : error.message,
      })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={enviar} noValidate className="space-y-4">
      <Alerta tipo={aviso.tipo}>{aviso.texto}</Alerta>
      <Campo
        etiqueta="Nombre"
        name="nombre"
        required
        maxLength={150}
        value={datos.nombre}
        onChange={cambiar}
        onBlur={alSalir}
        error={errores.nombre}
        disabled={deshabilitado}
      />
      <Campo
        etiqueta="Descripción"
        name="descripcion"
        multilinea
        value={datos.descripcion}
        onChange={cambiar}
        onBlur={alSalir}
        error={errores.descripcion}
        disabled={deshabilitado}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Campo
          etiqueta="Precio (S/)"
          name="precio"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          required
          value={datos.precio}
          onChange={cambiar}
          onBlur={alSalir}
          error={errores.precio}
          disabled={deshabilitado}
        />
        <Campo
          etiqueta="Categoría"
          name="categoriaId"
          seleccion
          value={datos.categoriaId}
          onChange={cambiar}
          onBlur={alSalir}
          error={errores.categoriaId}
          disabled={deshabilitado}
        >
          <option value="">Sin categoría</option>
          {categoriaDesactivada && <option value={categoriaDesactivada.id}>{categoriaDesactivada.nombre}</option>}
          {categorias.map((categoria) => (
            <option key={categoria.id} value={categoria.id}>
              {categoria.nombre}
            </option>
          ))}
        </Campo>
        <Campo
          etiqueta="SKU (opcional)"
          name="sku"
          maxLength={100}
          value={datos.sku}
          onChange={cambiar}
          onBlur={alSalir}
          error={errores.sku}
          ayuda="Código interno. No se repite en la tienda."
          disabled={deshabilitado}
        />
      </div>
      <Casilla
        etiqueta="Producto destacado"
        ayuda="Se muestra primero en la tienda."
        name="destacado"
        checked={datos.destacado}
        onChange={cambiar}
        onBlur={alSalir}
        disabled={deshabilitado}
      />
      <div className="flex justify-end">
        <Boton type="submit" cargando={enviando} disabled={deshabilitado}>
          {textoBoton}
        </Boton>
      </div>
    </form>
  )
}
