// Original flat-style SVG vegetable icons, drawn for INJAZ.
// Simple shapes, 2-3 colours each, no gradients, no emoji.
import type { JSX } from 'react'

type IconProps = { size?: number; className?: string }

function Svg({ size = 48, className, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      {children}
    </svg>
  )
}

export function VegetableIcon({ id, size, className }: { id: string } & IconProps): JSX.Element {
  switch (id) {
    case 'cucumber':
      return (
        <Svg size={size} className={className}>
          <rect x="12" y="22" width="40" height="20" rx="10" fill="#22c55e" transform="rotate(-18 32 32)" />
          <rect x="18" y="27" width="28" height="10" rx="5" fill="#86efac" transform="rotate(-18 32 32)" />
          <circle cx="24" cy="30" r="2" fill="#166534" />
          <circle cx="34" cy="33" r="2" fill="#166534" />
          <circle cx="44" cy="29" r="2" fill="#166534" />
        </Svg>
      )
    case 'lemon':
      return (
        <Svg size={size} className={className}>
          <ellipse cx="32" cy="36" rx="20" ry="15" fill="#facc15" />
          <circle cx="14" cy="36" r="3" fill="#eab308" />
          <circle cx="50" cy="36" r="3" fill="#eab308" />
          <path d="M40 22 Q48 12 56 14 Q50 22 42 24 Z" fill="#22c55e" />
        </Svg>
      )
    case 'olive':
      return (
        <Svg size={size} className={className}>
          <ellipse cx="32" cy="38" rx="14" ry="17" fill="#4d7c0f" />
          <ellipse cx="28" cy="34" rx="4" ry="7" fill="#65a30d" />
          <path d="M32 20 Q34 12 42 10 Q38 18 32 22 Z" fill="#22c55e" />
          <path d="M32 20 L32 12" stroke="#166534" strokeWidth="3" strokeLinecap="round" />
        </Svg>
      )
    case 'carrot':
      return (
        <Svg size={size} className={className}>
          <path d="M34 24 L46 26 L30 56 Q28 60 25 56 L20 30 Z" fill="#f97316" />
          <path d="M28 34 L36 36" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" />
          <path d="M26 44 L32 45" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" />
          <path d="M34 24 Q30 12 24 10 Q28 20 30 24 Z" fill="#22c55e" />
          <path d="M38 24 Q42 12 48 10 Q44 20 42 24 Z" fill="#16a34a" />
        </Svg>
      )
    case 'tomato':
      return (
        <Svg size={size} className={className}>
          <circle cx="32" cy="38" r="18" fill="#ef4444" />
          <circle cx="26" cy="32" r="5" fill="#fca5a5" />
          <path d="M32 20 L36 14 L38 20 L44 16 L42 23 L48 24 L41 27 L42 33 L36 29 L32 34 L28 29 L22 33 L23 27 L16 24 L22 23 L20 16 L26 20 Z" fill="#22c55e" />
        </Svg>
      )
    case 'bell-pepper':
      return (
        <Svg size={size} className={className}>
          <path d="M20 26 Q18 52 32 54 Q46 52 44 26 Q44 18 36 18 Q32 22 28 18 Q20 18 20 26 Z" fill="#f59e0b" />
          <path d="M26 28 Q25 44 32 48" stroke="#d97706" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M32 18 Q32 10 38 8" stroke="#16a34a" strokeWidth="3" fill="none" strokeLinecap="round" />
        </Svg>
      )
    case 'cabbage':
      return (
        <Svg size={size} className={className}>
          <circle cx="32" cy="36" r="19" fill="#4ade80" />
          <path d="M32 20 Q40 28 40 38 Q40 48 32 52 Q24 48 24 38 Q24 28 32 20 Z" fill="#86efac" />
          <path d="M32 24 L32 50" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" />
          <path d="M32 34 L26 30 M32 40 L38 36" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" />
        </Svg>
      )
    case 'beet':
      return (
        <Svg size={size} className={className}>
          <path d="M32 22 Q46 22 46 34 Q46 48 32 56 Q18 48 18 34 Q18 22 32 22 Z" fill="#a21caf" />
          <circle cx="26" cy="34" r="4" fill="#d946ef" />
          <path d="M32 22 Q28 10 20 8 Q24 18 28 22 Z" fill="#22c55e" />
          <path d="M32 22 Q36 10 44 8 Q40 18 36 22 Z" fill="#16a34a" />
        </Svg>
      )
    case 'avocado':
      return (
        <Svg size={size} className={className}>
          <path d="M32 10 Q44 10 46 24 Q48 40 40 50 Q32 56 24 50 Q16 40 18 24 Q20 10 32 10 Z" fill="#65a30d" />
          <path d="M32 18 Q40 18 41 28 Q42 40 36 47 Q32 50 28 47 Q22 40 23 28 Q24 18 32 18 Z" fill="#d9f99d" />
          <circle cx="32" cy="38" r="7" fill="#92400e" />
          <circle cx="30" cy="36" r="2" fill="#b45309" />
        </Svg>
      )
    default:
      return (
        <Svg size={size} className={className}>
          <circle cx="32" cy="32" r="18" fill="#2dd4bf" />
        </Svg>
      )
  }
}

// Star with fill 0 / 0.5 / 1. Half fill starts from the left in both languages.
export function StarIcon({ fill, size = 28 }: { fill: 0 | 0.5 | 1; size?: number }): JSX.Element {
  const id = `star-${fill}-${size}`
  const x1 = '0'
  const x2 = '1'
  const fillUrl = fill === 0.5 ? `url(#${id})` : fill === 1 ? '#facc15' : 'none'
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1={x1} y1="0" x2={x2} y2="0">
          <stop offset="50%" stopColor="#facc15" />
          <stop offset="50%" stopColor="transparent" />
        </linearGradient>
      </defs>
      <path
        d="M12 2.5 L14.9 8.6 L21.5 9.3 L16.7 13.9 L18.1 20.5 L12 17.2 L5.9 20.5 L7.3 13.9 L2.5 9.3 L9.1 8.6 Z"
        fill={fillUrl}
        stroke="#facc15"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Navigation / brand icons (original line icons, stroke = currentColor) */
/* ------------------------------------------------------------------ */
export type NavIconName = 'home' | 'activities' | 'statistics' | 'settings' | 'about'

export function NavIcon({ name, size = 22 }: { name: NavIconName; size?: number }): JSX.Element {
  const paths: Record<NavIconName, React.ReactNode> = {
    home: (
      <>
        <path d="M5 11.5 12 5l7 6.5" />
        <path d="M7.5 10v9h9v-9" />
        <path d="M10.5 19v-5h3v5" />
      </>
    ),
    activities: (
      <>
        <path d="M9 6h10M9 12h10M9 18h10" />
        <path d="m4.5 6 1.2 1.2L8 4.8M4.5 12l1.2 1.2L8 10.8M4.5 18l1.2 1.2L8 16.8" />
      </>
    ),
    statistics: (
      <>
        <path d="M5 20V10M12 20V4M19 20v-7" />
        <path d="M3.5 20h17" />
      </>
    ),
    settings: (
      <>
        <path d="M5 7h9M18 7h1M5 12h3M12 12h7M5 17h11M20 17h-1" />
        <circle cx="16" cy="7" r="2.2" />
        <circle cx="10" cy="12" r="2.2" />
        <circle cx="18" cy="17" r="2.2" />
      </>
    ),
    about: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 11v5" />
        <circle cx="12" cy="8" r="0.6" fill="currentColor" />
      </>
    ),
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

// INJAZ logo: teal timer ring around a salad bowl, gold achievement star.
// Same mark as public/logo.svg (favicon, README, PWA icon).
export function LogoMark({ size = 40 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true">
      <rect width="512" height="512" rx="112" fill="#0A1424" />
      <circle cx="256" cy="256" r="168" fill="none" stroke="#17344A" strokeWidth="26" />
      <circle
        cx="256" cy="256" r="168" fill="none" stroke="#14B8A6" strokeWidth="26"
        strokeLinecap="round" strokeDasharray="800 256" transform="rotate(-52 256 256)"
      />
      <path d="M402 92l7 22 22 7-22 7-7 22-7-22-22-7 22-7z" fill="#FACC15" />
      <ellipse cx="192" cy="204" rx="27" ry="54" fill="#0D9488" transform="rotate(-38 192 204)" />
      <ellipse cx="320" cy="204" rx="27" ry="54" fill="#0D9488" transform="rotate(38 320 204)" />
      <path d="M256 124c34 38 34 82 0 112-34-30-34-74 0-112z" fill="#34D399" />
      <circle cx="206" cy="258" r="19" fill="#FB7185" />
      <circle cx="256" cy="246" r="17" fill="#FB923C" />
      <circle cx="306" cy="258" r="19" fill="#A3E635" />
      <rect x="132" y="282" width="248" height="22" rx="11" fill="#14B8A6" />
      <path d="M148 304h216c-8 48-48 82-108 82s-100-34-108-82z" fill="#F8FAFC" />
      <rect x="204" y="402" width="104" height="14" rx="7" fill="#14B8A6" />
    </svg>
  )
}

export function FlameIcon({ size = 16 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3c1 3.2-1.2 4.7-2.6 6.2C8 10.7 7 12.1 7 14a5 5 0 0 0 10 0c0-1.5-.7-2.8-1.6-4-.4 1-1.1 1.8-2.1 2.2.4-3-.2-6.2-1.3-9.2Z"
        fill="#fb923c"
      />
    </svg>
  )
}

export function PlayPauseIcon({ paused, size = 18 }: { paused: boolean; size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {paused ? (
        <path d="M8 5.5v13l11-6.5-11-6.5Z" />
      ) : (
        <>
          <rect x="6.5" y="5" width="4" height="14" rx="1.2" />
          <rect x="13.5" y="5" width="4" height="14" rx="1.2" />
        </>
      )}
    </svg>
  )
}

// Original break icon: a cup with a leaf (no emoji), for Pomodoro breaks.
export function BreakIcon({ size = 64 }: { size?: number }): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M40 8c3-4 9-5 12-4-1 5-4 9-9 10" fill="#22c55e" />
      <path d="M14 24h32l-3 24c-.4 3.4-3 6-6.4 6H23.4c-3.4 0-6-2.6-6.4-6L14 24Z" fill="#38bdf8" />
      <path d="M46 29h3a7 7 0 0 1 0 14h-4" fill="none" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
      <path d="M14 24h32" stroke="#bae6fd" strokeWidth="3" strokeLinecap="round" />
      <path d="M24 34c2 3 2 6 0 9M34 34c2 3 2 6 0 9" stroke="#e0f2fe" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  )
}
