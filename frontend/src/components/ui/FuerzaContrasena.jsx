/**
 * Indicador de qué tan segura es una contraseña. Es solo una guía: el backend exige 8 caracteres como mínimo.
 */
const NIVELES = [
  { texto: 'Muy débil', color: 'bg-red-500', textoColor: 'text-red-600' },
  { texto: 'Débil', color: 'bg-orange-500', textoColor: 'text-orange-600' },
  { texto: 'Aceptable', color: 'bg-amber-500', textoColor: 'text-amber-700' },
  { texto: 'Buena', color: 'bg-lime-500', textoColor: 'text-lime-700' },
  { texto: 'Muy segura', color: 'bg-marca-600', textoColor: 'text-marca-700' },
]

function revisarContrasena(contrasena) {
  const criterios = [
    { cumple: contrasena.length >= 8, texto: '8 caracteres o más' },
    { cumple: /[a-z]/.test(contrasena) && /[A-Z]/.test(contrasena), texto: 'Mayúsculas y minúsculas' },
    { cumple: /\d/.test(contrasena), texto: 'Al menos un número' },
    { cumple: /[^A-Za-z0-9]/.test(contrasena), texto: 'Un símbolo (!, @, #…)' },
  ]
  let puntos = criterios.filter((c) => c.cumple).length
  if (contrasena.length >= 12 && puntos >= 3) puntos += 1
  // Sin el largo mínimo, no pasa de "Débil".
  if (contrasena.length < 8) puntos = Math.min(puntos, 1)
  return { nivel: Math.min(puntos, 4), criterios }
}

export default function FuerzaContrasena({ contrasena }) {
  if (!contrasena) return null
  const { nivel, criterios } = revisarContrasena(contrasena)
  const actual = NIVELES[nivel]

  return (
    <div className="-mt-1 space-y-2" aria-live="polite">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i < Math.max(nivel, 1) ? actual.color : 'bg-slate-200'}`}
            />
          ))}
        </div>
        <span className={`text-xs font-semibold ${actual.textoColor}`}>{actual.texto}</span>
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
        {criterios.map((c) => (
          <li key={c.texto} className={`flex items-center gap-1.5 ${c.cumple ? 'text-marca-700' : 'text-slate-500'}`}>
            <span aria-hidden="true">{c.cumple ? '✓' : '○'}</span>
            <span>
              {c.texto}
              <span className="sr-only">{c.cumple ? ' (cumple)' : ' (falta)'}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
