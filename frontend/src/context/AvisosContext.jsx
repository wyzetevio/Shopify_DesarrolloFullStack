import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

const AvisosContext = createContext(null)

const DURACION_MS = 4000

const ESTILOS = {
  exito: { icono: '✓', color: 'bg-marca-600 text-white', borde: 'border-marca-200' },
  error: { icono: '!', color: 'bg-red-600 text-white', borde: 'border-red-200' },
  info: { icono: 'i', color: 'bg-sky-600 text-white', borde: 'border-sky-200' },
}

/**
 * Avisos flotantes ("toasts") para confirmar acciones sin mover el contenido de la página.
 *   const avisar = useAvisos()
 *   avisar('Cambios guardados.')            // éxito
 *   avisar('No se pudo guardar.', 'error')
 */
export function AvisosProvider({ children }) {
  const [avisos, setAvisos] = useState([])
  const siguienteId = useRef(0)

  const cerrar = useCallback((id) => setAvisos((actuales) => actuales.filter((a) => a.id !== id)), [])

  const avisar = useCallback(
    (texto, tipo = 'exito') => {
      const id = ++siguienteId.current
      // Como máximo tres a la vez: el más antiguo sale primero.
      setAvisos((actuales) => [...actuales.slice(-2), { id, texto, tipo }])
      setTimeout(() => cerrar(id), DURACION_MS)
    },
    [cerrar],
  )

  const valor = useMemo(() => avisar, [avisar])

  return (
    <AvisosContext.Provider value={valor}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-4 sm:items-end"
      >
        {avisos.map((aviso) => {
          const estilo = ESTILOS[aviso.tipo] ?? ESTILOS.info
          return (
            <div
              key={aviso.id}
              role={aviso.tipo === 'error' ? 'alert' : 'status'}
              className={`pointer-events-auto flex w-full max-w-sm animate-aparecer items-center gap-3 rounded-xl border bg-white px-4 py-3 text-sm text-slate-800 shadow-xl shadow-slate-900/10 ${estilo.borde}`}
            >
              <span
                className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${estilo.color}`}
                aria-hidden="true"
              >
                {estilo.icono}
              </span>
              <p className="flex-1">{aviso.texto}</p>
              <button
                type="button"
                onClick={() => cerrar(aviso.id)}
                aria-label="Cerrar aviso"
                className="rounded-md px-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>
          )
        })}
      </div>
    </AvisosContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useAvisos() {
  const contexto = useContext(AvisosContext)
  if (!contexto) throw new Error('useAvisos debe usarse dentro de AvisosProvider')
  return contexto
}
