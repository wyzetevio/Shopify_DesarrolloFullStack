/** Contenedor común del login y el registro. */
export default function TarjetaAuth({ titulo, subtitulo, pie, children }) {
  return (
    <div className="relative overflow-hidden">
      <div className="fondo-cuadricula absolute inset-0" aria-hidden="true" />
      <div className="absolute -top-32 left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-marca-300/30 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto w-full max-w-md animate-aparecer px-4 py-12 md:py-20">
        <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-900/5 backdrop-blur md:p-8">
          <img src="/favicon.svg" alt="" className="size-10 rounded-xl shadow-md shadow-marca-600/30" />
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">{titulo}</h1>
          {subtitulo && <p className="mt-1 text-sm text-slate-500">{subtitulo}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {pie && <p className="mt-6 text-center text-sm text-slate-600">{pie}</p>}
      </div>
    </div>
  )
}
