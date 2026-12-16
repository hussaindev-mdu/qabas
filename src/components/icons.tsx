import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'square' as const, strokeLinejoin: 'miter' as const, 'aria-hidden': true, focusable: false }

/** Arrow points toward the reading direction (flipped by CSS in RTL via .flip). */
export const Arrow = (p: P) => (
  <svg viewBox="0 0 20 20" width="1.1em" height="1.1em" {...base} className={`flip ${p.className ?? ''}`} {...p}>
    <path d="M3 10h13M11 4.5 16.5 10 11 15.5" />
  </svg>
)
export const Plus = (p: P) => (
  <svg viewBox="0 0 20 20" width="1em" height="1em" {...base} {...p}>
    <path d="M10 3v14M3 10h14" className="plus-v" />
  </svg>
)
export const Check = (p: P) => (
  <svg viewBox="0 0 20 20" width="1em" height="1em" {...base} {...p}>
    <path d="M4 10.5 8.2 14.5 16 5.5" />
  </svg>
)
export const Dash = (p: P) => (
  <svg viewBox="0 0 20 20" width="1em" height="1em" {...base} {...p}>
    <path d="M5 10h10" />
  </svg>
)
export const MenuIcon = (p: P) => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...base} {...p}>
    <path d="M3 8h18M3 16h18" />
  </svg>
)
export const CloseIcon = (p: P) => (
  <svg viewBox="0 0 24 24" width="24" height="24" {...base} {...p}>
    <path d="M5 5l14 14M19 5 5 19" />
  </svg>
)
export const WhatsAppIcon = (p: P) => (
  <svg viewBox="0 0 24 24" width="1.15em" height="1.15em" fill="currentColor" aria-hidden focusable={false} {...p}>
    <path d="M12.04 2a9.9 9.9 0 0 0-8.48 15l-1.5 5 5.2-1.36A9.93 9.93 0 1 0 12.04 2Zm0 1.8a8.13 8.13 0 1 1-4.2 15.1l-.3-.18-3.08.8.83-3-.2-.31A8.13 8.13 0 0 1 12.04 3.8Zm-3.1 3.9c-.2 0-.52.07-.8.38-.27.3-1.04 1.02-1.04 2.5s1.07 2.9 1.22 3.1c.15.2 2.1 3.34 5.2 4.56 2.57 1.01 3.1.81 3.66.76.56-.05 1.8-.74 2.05-1.45.25-.7.25-1.3.18-1.45-.08-.13-.28-.2-.58-.35-.3-.15-1.8-.89-2.08-.99-.28-.1-.48-.15-.68.15-.2.3-.78.99-.96 1.19-.18.2-.35.23-.65.08-.3-.15-1.28-.47-2.43-1.5-.9-.8-1.5-1.8-1.68-2.1-.18-.3-.02-.47.13-.62.14-.13.3-.35.45-.53.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.68-1.65-.93-2.25-.25-.58-.5-.5-.68-.51h-.58Z" />
  </svg>
)

/** Faceted flame: three triangular facets. */
export const FlameMark = ({ size = 26, ...p }: P & { size?: number }) => (
  <svg viewBox="0 0 20 28" width={size * (20 / 28)} height={size} aria-hidden focusable={false} {...p}>
    <path d="M10 0 2.5 13 5 22l5 6Z" fill="#C4491B" />
    <path d="M10 0l7.5 13L15 22l-5 6Z" fill="#F2622E" />
    <path d="M10 11 6.7 19.6 10 24l3.3-4.4Z" fill="#FFC9A8" />
  </svg>
)

/** Stepped crown with triangular facets, taken from the torch. Used twice: divider and footer. */
export const Crown = ({ facets = true, ...p }: P & { facets?: boolean }) => (
  <svg viewBox="0 0 240 48" aria-hidden focusable={false} fill="none" stroke="currentColor" strokeWidth="1" {...p}>
    <path d="M60 47V39H80V31H100V23H140V31H160V39H180V47Z" />
    {facets && <path d="M80 47 100 31 120 47 140 31 160 47M100 47l20-24 20 24M60 47l20-8M180 47l-20-8" />}
  </svg>
)

export function CrownDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`crown-divider ${className}`} aria-hidden>
      <span className="crown-divider__line" />
      <Crown width={150} height={30} />
      <span className="crown-divider__line" />
    </div>
  )
}
