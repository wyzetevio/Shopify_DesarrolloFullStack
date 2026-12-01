import { useEffect, useState } from 'react'

const CLAVE = 'shopcloud.tema'

/** Tema actual: el que eligió la persona o, si nunca eligió, el del sistema operativo. */
function temaInicial() {
  return document.documentElement.classList.contains('dark') ? 'oscuro' : 'claro'
}

/**
 * Alterna entre modo claro y oscuro. La elección se guarda en localStorage;
 * index.html la aplica antes de pintar la página para que no parpadee.
 */
export default function BotonTema({ className = '' }) {
  const [tema, setTema] = useState(temaInicial)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', tema === 'oscuro')
  }, [tema])

  function alternar() {
    const nuevo = tema === 'oscuro' ? 'claro' : 'oscuro'
    setTema(nuevo)
    try {
      localStorage.setItem(CLAVE, nuevo)
    } catch {
      // Sin localStorage (modo privado estricto): el tema dura hasta recargar.
    }
  }

  const oscuro = tema === 'oscuro'
  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={oscuro ? 'Modo claro' : 'Modo oscuro'}
      className={`flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5"
        aria-hidden="true"
      >
        {oscuro ? (
          <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.4-6.4-.7.7M6.3 17.7l-.7.7m12.8 0-.7-.7M6.3 6.3l-.7-.7M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        ) : (
          <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
        )}
      </svg>
    </button>
  )
}
