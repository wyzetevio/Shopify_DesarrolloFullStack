/** Indicador de carga para las páginas que se descargan bajo demanda (React.lazy). */
export default function Cargando() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Cargando">
      <span className="size-8 animate-spin rounded-full border-4 border-marca-200 border-t-marca-600" />
    </div>
  )
}
