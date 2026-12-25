/** Poly's head as an inline SVG (brand mark). Colours are the brand palette, mirrored from src/ui/tokens.ts. */
export function PolyMark({ size = 36, title }: { size?: number; title?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      className="shrink-0"
    >
      <g stroke="#0A0A0A" strokeLinejoin="round">
        <line x1="32" y1="5" x2="32" y2="14" strokeWidth="4" strokeLinecap="round" />
        <circle cx="32" cy="5" r="4" fill="#EC4899" strokeWidth="3" />
        <rect x="3" y="27" width="7" height="14" rx="3.5" fill="#22C55E" strokeWidth="3" />
        <rect x="54" y="27" width="7" height="14" rx="3.5" fill="#22C55E" strokeWidth="3" />
        <rect x="9" y="14" width="46" height="40" rx="15" fill="#22C55E" strokeWidth="4" />
        <circle cx="23" cy="31" r="8" fill="#FFFFFF" strokeWidth="3" />
        <circle cx="41" cy="31" r="8" fill="#FFFFFF" strokeWidth="3" />
        <circle cx="24.5" cy="32" r="4" fill="#0A0A0A" stroke="none" />
        <circle cx="42.5" cy="32" r="4" fill="#0A0A0A" stroke="none" />
        <circle cx="23" cy="30" r="1.4" fill="#FFFFFF" stroke="none" />
        <circle cx="41" cy="30" r="1.4" fill="#FFFFFF" stroke="none" />
        <path d="M24 43 Q32 50 40 43" fill="none" strokeWidth="4" strokeLinecap="round" />
      </g>
    </svg>
  );
}
