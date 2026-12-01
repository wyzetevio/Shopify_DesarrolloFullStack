import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Campo from '../../components/ui/Campo'
import { useAuth } from '../../context/AuthContext'
import FuerzaContrasena from '../../components/ui/FuerzaContrasena'
import { useValidacion } from '../../hooks/useValidacion'
import { correo, maximo, minimo, obligatorio, soloLetras } from '../../utils/validacion'
import PasoCodigo from './PasoCodigo'
import TarjetaAuth from './TarjetaAuth'

const ESQUEMA = {
  nombre: [obligatorio('tu nombre'), soloLetras, maximo(100)],
  correoElectronico: [obligatorio('tu correo electrónico'), correo, maximo(150)],
  contrasena: [obligatorio('una contraseña'), minimo(8), maximo(100)],
}

export default function Registro() {
  const { autenticado, crearCuenta } = useAuth()
  const navegar = useNavigate()

  const [datos, setDatos] = useState({ nombre: '', correoElectronico: '', contrasena: '' })
  const { errores, setErrores, revisar, revisarSiHayError, revisarTodo } = useValidacion(ESQUEMA)
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)
  // Segundo paso: { desafioId, correoEnmascarado } mientras se espera el código del correo.
  const [desafio, setDesafio] = useState(null)

  if (autenticado && !enviando) {
    return <Navigate to="/panel" replace />
  }

  if (desafio) {
    return (
      <PasoCodigo
        motivo="registro"
        desafio={desafio}
        onVolver={() => setDesafio(null)}
        onListo={() => navegar('/panel', { replace: true })}
      />
    )
  }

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
      // Normalmente pide el código del correo; la cuenta se crea al confirmarlo.
      const resultado = await crearCuenta({ ...datos, nombre: datos.nombre.trim(), correoElectronico: datos.correoElectronico.trim() })
      if (resultado.requiereCodigo) {
        setDesafio(resultado)
        setEnviando(false)
        return
      }
      navegar('/panel', { replace: true })
    } catch (error) {
      setErrores(error.errores ?? {})
      // Con errores por campo, cada uno se muestra bajo su input.
      setMensaje(Object.keys(error.errores ?? {}).length > 0 ? '' : error.message)
      setEnviando(false)
    }
  }

  return (
    <TarjetaAuth
      titulo="Crea tu cuenta"
      subtitulo="Después eliges un plan y pruebas tu tienda 7 días gratis"
      pie={
        <>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-medium text-marca-700 hover:underline">
            Inicia sesión
          </Link>
        </>
      }
    >
      <form onSubmit={enviar} noValidate className="space-y-4">
        <Alerta>{mensaje}</Alerta>
        <Campo
          etiqueta="Nombre"
          name="nombre"
          autoComplete="name"
          required
          maxLength={100}
          value={datos.nombre}
          onChange={cambiar}
          onBlur={alSalir}
          error={errores.nombre}
        />
        <Campo
          etiqueta="Correo electrónico"
          name="correoElectronico"
          type="email"
          autoComplete="email"
          required
          maxLength={150}
          value={datos.correoElectronico}
          onChange={cambiar}
          onBlur={alSalir}
          error={errores.correoElectronico}
        />
        <Campo
          etiqueta="Contraseña"
          name="contrasena"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={100}
          value={datos.contrasena}
          onChange={cambiar}
          onBlur={alSalir}
          error={errores.contrasena}
          ayuda="Mínimo 8 caracteres."
        />
        <FuerzaContrasena contrasena={datos.contrasena} />
        <Boton type="submit" cargando={enviando} className="w-full">
          Crear cuenta
        </Boton>
      </form>
    </TarjetaAuth>
  )
}
