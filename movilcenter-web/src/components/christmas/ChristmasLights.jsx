// src/components/christmas/ChristmasLights.jsx
const BULB_COLORS = [
  { fill: '#ef4444', glow: 'rgba(239, 68, 68, 0.85)' },   // Crimson red
  { fill: '#fbbf24', glow: 'rgba(251, 191, 36, 0.85)' },  // Warm gold
  { fill: '#22c55e', glow: 'rgba(34, 197, 94, 0.85)' },   // Pine green
  { fill: '#38bdf8', glow: 'rgba(56, 189, 248, 0.85)' },  // Ice blue
  { fill: '#fef08a', glow: 'rgba(254, 240, 138, 0.9)' },  // Warm white
]

const BULBS = Array.from({ length: 24 }, (_, idx) => {
  const palette = BULB_COLORS[idx % BULB_COLORS.length]
  return {
    id: idx,
    fill: palette.fill,
    glow: palette.glow,
    delay: `${(idx % 5) * 0.45}s`,
    duration: `${2.1 + (idx % 3) * 0.45}s`,
  }
})

export default function ChristmasLights({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden pointer-events-none select-none relative h-7 ${className}`}
    >
      {/* Draped garland cord */}
      <svg
        viewBox="0 0 1200 28"
        preserveAspectRatio="none"
        className="w-full h-4 absolute top-0 left-0"
      >
        <path
          d="M0,4 Q50,16 100,4 T200,4 T300,4 T400,4 T500,4 T600,4 T700,4 T800,4 T900,4 T1000,4 T1100,4 T1200,4"
          fill="none"
          stroke="rgba(15, 23, 42, 0.35)"
          strokeWidth="2"
        />
      </svg>

      {/* Twinkling bulbs */}
      <div className="max-w-7xl mx-auto px-2 flex justify-between items-start relative pt-1">
        {BULBS.map((bulb, i) => (
          <div
            key={bulb.id}
            className={`flex flex-col items-center ${i % 2 === 1 ? 'mt-1.5' : 'mt-0.5'} ${
              i >= 12 ? 'hidden sm:flex' : 'flex'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-t-sm bg-slate-700" />
            <span
              className="w-2.5 h-3.5 rounded-full animate-twinkle"
              style={{
                backgroundColor: bulb.fill,
                boxShadow: `0 0 8px 2px ${bulb.glow}`,
                animationDelay: bulb.delay,
                animationDuration: bulb.duration,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
