import { useEffect, useState } from 'react'
import { reenviarCodigo } from '../../api/auth'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Campo from '../../components/ui/Campo'
import { useAuth } from '../../context/AuthContext'
import TarjetaAuth from './TarjetaAuth'

const ESPERA_REENVIO = 30

/**
 * Segundo paso del login o del registro (`motivo`: 'login' | 'registro'):
 * el código de 6 dígitos que llegó al correo.
 */
export default function PasoCodigo({ motivo, desafio, onVolver, onListo }) {
  const { confirmarCodigo } = useAuth()
  const [codigo, setCodigo] = useState('')
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [espera, setEspera] = useState(ESPERA_REENVIO)
  const [vencido, setVencido] = useState(false)

  useEffect(() => {
    if (espera <= 0) return
    const id = setTimeout(() => setEspera((s) => s - 1), 1000)
    return () => clearTimeout(id)
  }, [espera])

  async function enviar(evento) {
    evento.preventDefault()
    setAviso('')
    if (!/^\d{6}$/.test(codigo)) {
      setError('El código tiene 6 dígitos.')
      return
    }
    setError('')
    setEnviando(true)
    try {
      await confirmarCodigo(motivo, desafio.desafioId, codigo)
      onListo()
    } catch (e) {
      setError(e.errores?.codigo ?? e.message)
      if (e.codigo === 'CODIGO_VENCIDO' || e.codigo === 'CODIGO_BLOQUEADO') setVencido(true)
      setCodigo('')
      setEnviando(false)
    }
  }

  async function reenviar() {
    setError('')
    setAviso('')
    try {
      await reenviarCodigo(desafio.desafioId)
      setAviso('Te enviamos un código nuevo.')
      setEspera(ESPERA_REENVIO)
    } catch (e) {
      setError(e.message)
      if (e.codigo === 'CODIGO_VENCIDO') setVencido(true)
    }
  }

  return (
    <TarjetaAuth
      titulo={motivo === 'registro' ? 'Confirma tu correo' : 'Revisa tu correo'}
      subtitulo={`Enviamos un código de 6 dígitos a ${desafio.correoEnmascarado}`}
      pie={
        <button type="button" onClick={onVolver} className="font-medium text-marca-700 hover:underline">
          {motivo === 'registro' ? '← Corregir mis datos' : '← Usar otra cuenta'}
        </button>
      }
    >
      <form onSubmit={enviar} noValidate className="space-y-4">
        <Alerta>{error}</Alerta>
        <Alerta tipo="exito">{aviso}</Alerta>
        {vencido ? (
          <Boton onClick={onVolver} className="w-full">
            {motivo === 'registro' ? 'Volver al registro' : 'Volver a iniciar sesión'}
          </Boton>
        ) : (
          <>
            <Campo
              etiqueta="Código de verificación"
              name="codigo"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              required
              maxLength={6}
              placeholder="123456"
              className="[&_input]:text-center [&_input]:font-mono [&_input]:text-2xl [&_input]:tracking-[0.5em]"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.replace(/\D/g, '').slice(0, 6))}
              ayuda="Vence en 10 minutos. Si no lo ves, revisa la carpeta de spam."
            />
            <Boton type="submit" cargando={enviando} disabled={codigo.length !== 6} className="w-full">
              {motivo === 'registro' ? 'Confirmar y crear cuenta' : 'Verificar e ingresar'}
            </Boton>
            <p className="text-center text-sm text-slate-600">
              ¿No te llegó?{' '}
              {espera > 0 ? (
                <span className="text-slate-500">Puedes pedir otro en {espera} s</span>
              ) : (
                <button type="button" onClick={reenviar} className="font-medium text-marca-700 hover:underline">
                  Reenviar código
                </button>
              )}
            </p>
          </>
        )}
      </form>
    </TarjetaAuth>
  )
}
