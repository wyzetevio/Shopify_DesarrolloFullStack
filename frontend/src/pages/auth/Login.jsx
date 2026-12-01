import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Campo from '../../components/ui/Campo'
import { useAuth } from '../../context/AuthContext'
import { useValidacion } from '../../hooks/useValidacion'
import { correo, obligatorio } from '../../utils/validacion'
import PasoCodigo from './PasoCodigo'
import TarjetaAuth from './TarjetaAuth'

const ESQUEMA = {
  correoElectronico: [obligatorio('tu correo electrónico'), correo],
  contrasena: [obligatorio('tu contraseña')],
}

export default function Login() {
  const { autenticado, entrar } = useAuth()
  const navegar = useNavigate()
  const destino = useLocation().state?.desde ?? '/panel'

  const [datos, setDatos] = useState({ correoElectronico: '', contrasena: '' })
  const { errores, setErrores, revisar, revisarSiHayError, revisarTodo } = useValidacion(ESQUEMA)
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)
  // Segundo paso: { desafioId, correoEnmascarado } cuando el backend pide el código del correo.
  const [desafio, setDesafio] = useState(null)

  if (autenticado && !enviando) {
    return <Navigate to={destino} replace />
  }

  if (desafio) {
    return (
      <PasoCodigo
        motivo="login"
        desafio={desafio}
        onVolver={() => {
          setDesafio(null)
          setDatos((d) => ({ ...d, contrasena: '' }))
        }}
        onListo={() => navegar(destino, { replace: true })}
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
      const resultado = await entrar({ ...datos, correoElectronico: datos.correoElectronico.trim() })
      if (resultado.requiereCodigo) {
        setDesafio(resultado)
        setEnviando(false)
        return
      }
      navegar(destino, { replace: true })
    } catch (error) {
      setErrores(error.errores ?? {})
      setMensaje(error.status === 401 ? 'Correo o contraseña incorrectos.' : error.message)
      setEnviando(false)
    }
  }

  return (
    <TarjetaAuth
      titulo="Inicia sesión"
      subtitulo="Administra tus tiendas"
      pie={
        <>
          ¿No tienes cuenta?{' '}
          <Link to="/registro" className="font-medium text-marca-700 hover:underline">
            Crea una gratis
          </Link>
        </>
      }
    >
      <form onSubmit={enviar} noValidate className="space-y-4">
        <Alerta>{mensaje}</Alerta>
        <Campo
          etiqueta="Correo electrónico"
          name="correoElectronico"
          type="email"
          autoComplete="email"
          required
          value={datos.correoElectronico}
          onChange={cambiar}
          onBlur={alSalir}
          error={errores.correoElectronico}
        />
        <Campo
          etiqueta="Contraseña"
          name="contrasena"
          type="password"
          autoComplete="current-password"
          required
          value={datos.contrasena}
          onChange={cambiar}
          onBlur={alSalir}
          error={errores.contrasena}
        />
        <Boton type="submit" cargando={enviando} className="w-full">
          Iniciar sesión
        </Boton>
      </form>
    </TarjetaAuth>
  )
}
