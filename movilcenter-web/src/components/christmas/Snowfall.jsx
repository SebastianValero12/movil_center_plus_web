// src/components/christmas/Snowfall.jsx
import { useEffect, useRef, useState } from 'react'
import { Snowflake } from 'lucide-react'

const STORAGE_KEY = 'mc-christmas-snow-enabled'

export default function Snowfall() {
  const canvasRef = useRef(null)
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === 'undefined') return true
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (reduced) return false
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return saved === null ? true : saved === 'true'
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(enabled))
    } catch {
      // Ignore storage errors in private browsing
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const count = Math.min(75, Math.max(32, Math.floor(width / 22)))
    const flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.6 + 1.1,
      speedY: Math.random() * 0.85 + 0.35,
      swayAmp: Math.random() * 0.7 + 0.2,
      swayFreq: Math.random() * 0.015 + 0.005,
      phase: Math.random() * Math.PI * 2,
      opacity: Math.random() * 0.5 + 0.3,
      sparkle: Math.random() > 0.78,
    }))

    function handleResize() {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }

    window.addEventListener('resize', handleResize, { passive: true })

    let tick = 0
    function render() {
      tick += 1
      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]
        f.y += f.speedY
        f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp

        if (f.y > height + 8) {
          f.y = -8
          f.x = Math.random() * width
        }
        if (f.x > width + 8) f.x = -8
        if (f.x < -8) f.x = width + 8

        const alpha = f.sparkle
          ? f.opacity * (0.65 + 0.35 * Math.sin(tick * 0.06 + f.phase))
          : f.opacity

        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fillStyle = f.sparkle
          ? `rgba(253, 230, 138, ${alpha.toFixed(3)})`
          : `rgba(255, 255, 255, ${alpha.toFixed(3)})`
        ctx.shadowColor = f.sparkle ? 'rgba(251, 191, 36, 0.55)' : 'rgba(186, 230, 253, 0.5)'
        ctx.shadowBlur = f.r * 2.2
        ctx.fill()
      }

      animationId = window.requestAnimationFrame(render)
    }

    render()

    return () => {
      window.cancelAnimationFrame(animationId)
      window.removeEventListener('resize', handleResize)
    }
  }, [enabled])

  return (
    <>
      {enabled && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 z-40 pointer-events-none"
        />
      )}

      <button
        type="button"
        onClick={() => setEnabled((prev) => !prev)}
        title={enabled ? 'Pausar nieve navideña' : 'Activar nieve navideña'}
        aria-label={enabled ? 'Pausar nieve navideña' : 'Activar nieve navideña'}
        className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-3.5 py-2.5 rounded-full text-xs font-semibold shadow-lg transition-all duration-200 backdrop-blur-md border ${
          enabled
            ? 'bg-[#011a3d]/85 text-amber-200 border-amber-300/30 hover:bg-[#022659] shadow-blue-950/30'
            : 'bg-white/90 text-slate-500 border-slate-200 hover:text-[#022659] hover:border-slate-300 shadow-slate-900/10'
        }`}
      >
        <Snowflake
          size={15}
          className={enabled ? 'text-sky-300 animate-spin [animation-duration:9s]' : 'text-slate-400'}
        />
        <span className="hidden sm:inline">{enabled ? 'Nieve ON' : 'Nieve OFF'}</span>
      </button>
    </>
  )
}
