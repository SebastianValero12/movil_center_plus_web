// src/components/christmas/SantaHatIcon.jsx
export default function SantaHatIcon({ className = 'w-7 h-7' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Red cap */}
      <path
        d="M12 40C14 23 26 12 42 13C49 13.5 54 18 55 24C48 21 43 22 40 27C37 32 39 37 42 40H12Z"
        fill="#DC2626"
      />
      {/* Highlight */}
      <path
        d="M22 21C27 16 34 14 41 15"
        stroke="#FCA5A5"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Pom-pom */}
      <circle cx="54" cy="25" r="6" fill="#FFFFFF" />
      <circle cx="52.5" cy="23.5" r="2" fill="#E2E8F0" />
      {/* White fur trim */}
      <rect x="8" y="38" width="38" height="10" rx="5" fill="#FFFFFF" />
      <rect x="11" y="44" width="32" height="3" rx="1.5" fill="#E2E8F0" />
    </svg>
  )
}
