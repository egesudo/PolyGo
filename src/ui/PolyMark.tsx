/** Poly the chameleon's head as an inline SVG (brand mark). Colours are the brand palette, mirrored from src/ui/tokens.ts. */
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
        <path d="M19 27 Q24 1 32 1 Q40 1 45 27 Z" fill="#22C55E" strokeWidth="4" />
        <path d="M32 5 V21" fill="none" strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="32" cy="39" rx="23" ry="18" fill="#22C55E" strokeWidth="4" />
        <circle cx="21" cy="45" r="2.6" fill="#EC4899" stroke="none" />
        <circle cx="43" cy="45" r="2.6" fill="#EC4899" stroke="none" />
        <circle cx="12" cy="30" r="9.5" fill="#22C55E" strokeWidth="3" />
        <circle cx="52" cy="30" r="9.5" fill="#22C55E" strokeWidth="3" />
        <circle cx="13.5" cy="30.5" r="5.2" fill="#FFFFFF" strokeWidth="2" />
        <circle cx="50.5" cy="30.5" r="5.2" fill="#FFFFFF" strokeWidth="2" />
        <circle cx="14.5" cy="31" r="2.8" fill="#0A0A0A" stroke="none" />
        <circle cx="49.5" cy="31" r="2.8" fill="#0A0A0A" stroke="none" />
        <circle cx="13.4" cy="29.8" r="1" fill="#FFFFFF" stroke="none" />
        <circle cx="48.4" cy="29.8" r="1" fill="#FFFFFF" stroke="none" />
        <path d="M25 47 Q32 53 39 47" fill="none" strokeWidth="4" strokeLinecap="round" />
      </g>
    </svg>
  );
}
