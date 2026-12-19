// src/components/christmas/ChristmasCountdown.jsx
import { useEffect, useState } from 'react'
import { Gift, Sparkles } from 'lucide-react'

function getChristmasState() {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() // 0-indexed (11 = December)
  const day = now.getDate()

  // On Christmas Day (Dec 25)
  if (month === 11 && day === 25) {
    return { mode: 'christmas' }
  }

  // Between Dec 26 and Jan 6, celebrate holiday season
  if ((month === 11 && day > 25) || (month === 0 && day <= 6)) {
    return { mode: 'holidays' }
  }

  const targetYear = month === 11 && day > 25 ? year + 1 : year
  const target = new Date(targetYear, 11, 25, 0, 0, 0)
  const diff = Math.max(0, target.getTime() - now.getTime())

  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const minutes = Math.floor((diff / (1000 * 60)) % 60)
  const seconds = Math.floor((diff / 1000) % 60)

  return { mode: 'countdown', days, hours, minutes, seconds }
}

export default function ChristmasCountdown() {
  const [state, setState] = useState(getChristmasState)

  useEffect(() => {
    const id = window.setInterval(() => {
      setState(getChristmasState())
    }, 1000)
    return () => window.clearInterval(id)
  }, [])

  if (state.mode === 'christmas' || state.mode === 'holidays') {
    return (
      <div className="inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-red-700/35 via-amber-500/20 to-emerald-700/35 border border-amber-300/30 px-5 py-3 backdrop-blur-md">
        <Gift size={18} className="text-amber-300 shrink-0" />
        <span className="text-sm font-semibold text-amber-100">
          {state.mode === 'christmas'
            ? '¡Feliz Navidad! Disfruta nuestras ofertas especiales de temporada'
            : '¡Felices Fiestas! Gracias por confiar en Movilcenter Plus'}
        </span>
      </div>
    )
  }

  const units = [
    { label: 'Días', value: state.days },
    { label: 'Horas', value: state.hours },
    { label: 'Min', value: state.minutes },
    { label: 'Seg', value: state.seconds },
  ]

  return (
    <div className="inline-flex flex-wrap items-center gap-4 rounded-2xl bg-white/[0.06] border border-amber-300/25 px-5 py-3.5 backdrop-blur-md shadow-lg shadow-black/20">
      <div className="flex items-center gap-2 text-amber-200">
        <Sparkles size={16} className="text-amber-300 animate-pulse shrink-0" />
        <span className="text-xs font-bold uppercase tracking-[0.12em]">Falta para Navidad</span>
      </div>

      <div className="flex items-center gap-2">
        {units.map((u) => (
          <div
            key={u.label}
            className="min-w-[46px] rounded-xl bg-[#022659]/85 border border-white/10 px-2.5 py-1.5 text-center"
          >
            <div className="text-base font-black text-white tabular-nums leading-none">
              {String(u.value).padStart(2, '0')}
            </div>
            <div className="text-[10px] font-medium text-amber-200/80 uppercase mt-1 leading-none">
              {u.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
