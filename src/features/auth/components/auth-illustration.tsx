import { useState, useSyncExternalStore } from 'react'

import { cn } from '@/lib/utils'
import './auth-illustration.css'

/**
 * YOUR ILLUSTRATION GOES HERE.
 *
 * 1. Drop the file in `public/`, for example `public/auth-illustration.mp4`.
 * 2. Put its path below, for example '/auth-illustration.mp4'.
 *
 * Works with svg, gif, webp, png, mp4 and webm. Leave it empty to keep the
 * built-in drawing, which is also shown when the file cannot be loaded.
 */
const ILLUSTRATION_SRC: string = ''

const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src)

function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
  )
}

/** The animated picture beside every sign-in form. Decorative only. */
export function AuthIllustration({ className }: { className?: string }) {
  const [failed, setFailed] = useState(false)
  const calm = useMedia('(prefers-reduced-motion: reduce)')
  // The panel is hidden below this width: don't download a video for nothing.
  const visible = useMedia('(min-width: 1024px)')
  if (!visible) return null

  const media = cn('h-full w-full object-contain', className)

  if (ILLUSTRATION_SRC && !failed) {
    if (isVideo(ILLUSTRATION_SRC)) {
      return (
        <video
          key={String(calm)}
          src={ILLUSTRATION_SRC}
          className={media}
          autoPlay={!calm}
          loop
          muted
          playsInline
          preload={calm ? 'metadata' : 'auto'}
          aria-hidden
          onError={() => setFailed(true)}
        />
      )
    }
    // An image cannot be paused, so reduced motion gets the still drawing.
    if (!calm) {
      return (
        <img
          src={ILLUSTRATION_SRC}
          alt=""
          className={media}
          onError={() => setFailed(true)}
        />
      )
    }
  }
  return <TableScene className={media} />
}

const CREAM = 'hsl(var(--champagne))'
const INK = 'hsl(var(--champagne-foreground))'

/** A laid table under a lamp: the lid lifts, dinner steams, the order is ticked. */
function TableScene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 420" fill="none" aria-hidden className={cn('auth-art', className)}>
      <defs>
        <linearGradient id="auth-light" x1="240" y1="112" x2="240" y2="330" gradientUnits="userSpaceOnUse">
          <stop stopColor={CREAM} stopOpacity="0.34" />
          <stop offset="1" stopColor={CREAM} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Lamp and its light */}
      <g className="lamp">
        <path className="glow" d="M196 112h88l96 218H100z" fill="url(#auth-light)" />
        <path d="M240 0v66" stroke={CREAM} strokeOpacity="0.6" strokeWidth="2.5" />
        <path d="M190 112c0-28 22-48 50-48s50 20 50 48z" fill={CREAM} />
        <path d="M206 100c4-14 13-22 26-25" stroke={INK} strokeOpacity="0.25" strokeWidth="3" strokeLinecap="round" />
        <circle cx="240" cy="114" r="9" fill={CREAM} />
      </g>

      {/* Table */}
      <path d="M232 322h16l6 74h-28z" fill={CREAM} fillOpacity="0.45" />
      <ellipse cx="240" cy="398" rx="62" ry="9" fill={CREAM} fillOpacity="0.45" />
      <ellipse cx="240" cy="320" rx="186" ry="26" fill={CREAM} fillOpacity="0.3" />
      <ellipse cx="240" cy="313" rx="186" ry="26" fill={CREAM} />
      <ellipse cx="240" cy="312" rx="170" ry="21" stroke={INK} strokeOpacity="0.14" strokeWidth="2" />

      {/* Plate and what is on it */}
      <ellipse cx="240" cy="306" rx="78" ry="12" fill={INK} fillOpacity="0.16" />
      <ellipse cx="240" cy="302" rx="78" ry="12" fill="hsl(var(--paper))" />
      <path d="M202 300c2-20 18-31 38-31s36 11 38 31c-20 6-56 6-76 0z" fill="hsl(var(--chart-1))" />
      <path d="M216 292c5-9 13-13 24-13" stroke={CREAM} strokeOpacity="0.7" strokeWidth="4" strokeLinecap="round" />

      {/* Steam */}
      <g stroke={CREAM} strokeWidth="4" strokeLinecap="round">
        <path className="steam" d="M216 252c-8-10 8-16 0-28" opacity="0.5" />
        <path className="steam steam-2" d="M240 246c-8-10 8-18 0-32" opacity="0.5" />
        <path className="steam steam-3" d="M264 252c-8-10 8-16 0-28" opacity="0.5" />
      </g>

      {/* Lid */}
      <g className="cloche">
        <circle cx="240" cy="232" r="6" fill={INK} stroke={CREAM} strokeWidth="2" />
        <path d="M172 300c0-38 30-62 68-62s68 24 68 62z" fill={INK} stroke={CREAM} strokeWidth="2.5" />
        <path d="M190 288c3-19 14-30 30-35" stroke={CREAM} strokeOpacity="0.55" strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* Glass and cutlery */}
      <path d="M356 246h34c1 25-5 36-17 36s-18-11-17-36z" fill="hsl(var(--paper))" fillOpacity="0.92" />
      <path d="M358 260h31c-1 14-6 20-16 20s-15-6-15-20z" fill="hsl(var(--chart-1))" fillOpacity="0.85" />
      <path d="M373 282v26m-12 1h24" stroke={INK} strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
      <path d="M88 310h40m0 0h16m-18-5h18m-18 10h18M92 324h50" stroke={INK} strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />

      {/* The order, ticked off */}
      <g className="float">
        <rect x="34" y="132" width="104" height="122" rx="14" fill="hsl(var(--paper))" />
        <rect x="50" y="150" width="44" height="8" rx="4" fill={INK} fillOpacity="0.75" />
        <path d="M50 176h72M50 194h56M50 212h64" stroke={INK} strokeOpacity="0.22" strokeWidth="6" strokeLinecap="round" />
        <circle cx="122" cy="238" r="17" fill="hsl(var(--chart-1))" />
        <path className="tick" d="M114 238l6 6 11-12" stroke={CREAM} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Scan to order */}
      <g className="float float-2">
        <rect x="364" y="116" width="78" height="78" rx="14" fill="hsl(var(--paper))" />
        <g fill={INK}>
          <path d="M378 130h18v18h-18zm5 5v8h8v-8zM410 130h18v18h-18zm5 5v8h8v-8zM378 162h18v18h-18zm5 5v8h8v-8z" fillRule="evenodd" />
          <path d="M402 130h4v8h-4zm0 14h4v10h-4zm-24 10h14v4h-14zm24 6h8v8h-8zm14-6h12v6h-12zm4 12h8v14h-8zm-18 10h12v4h-12z" />
        </g>
      </g>

      {/* Coin */}
      <g className="float float-3">
        <circle cx="336" cy="216" r="15" fill={CREAM} />
        <circle cx="336" cy="216" r="9.5" stroke={INK} strokeOpacity="0.4" strokeWidth="2.5" />
      </g>
    </svg>
  )
}
