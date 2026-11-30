import { useCallback, useState } from 'react'
import { validar } from '../utils/validacion'

/**
 * Errores de un formulario con validación "en vivo":
 *  - al salir de un campo (onBlur) se revisa ese campo;
 *  - si un campo ya muestra un error, se vuelve a revisar mientras se escribe, para que desaparezca al corregirlo;
 *  - al enviar, `revisarTodo` revisa el formulario completo.
 *
 * `esquema` es un objeto { campo: [reglas] } o una función (datos) => esquema, si depende de otros campos.
 */
export function useValidacion(esquema) {
  const [errores, setErrores] = useState({})

  const esquemaDe = useCallback((datos) => (typeof esquema === 'function' ? esquema(datos) : esquema), [esquema])

  const revisar = useCallback(
    (campo, datos) => {
      const reglas = esquemaDe(datos)[campo]
      if (!reglas) return
      const mensaje = validar(datos, { [campo]: reglas })[campo]
      setErrores((actuales) => {
        if ((actuales[campo] ?? '') === (mensaje ?? '')) return actuales
        const nuevos = { ...actuales }
        if (mensaje) nuevos[campo] = mensaje
        else delete nuevos[campo]
        return nuevos
      })
    },
    [esquemaDe],
  )

  /** Para el onChange: solo revisa si el campo ya tenía un error. */
  const revisarSiHayError = useCallback(
    (campo, datos) => {
      if (errores[campo]) revisar(campo, datos)
    },
    [errores, revisar],
  )

  /** Revisa todo; devuelve true si el formulario es válido. */
  const revisarTodo = useCallback(
    (datos) => {
      const nuevos = validar(datos, esquemaDe(datos))
      setErrores(nuevos)
      return Object.keys(nuevos).length === 0
    },
    [esquemaDe],
  )

  return { errores, setErrores, revisar, revisarSiHayError, revisarTodo }
}
