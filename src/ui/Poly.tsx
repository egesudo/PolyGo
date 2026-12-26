import { motion, useReducedMotion, type TargetAndTransition } from 'motion/react';
import { polySkin, type PolyMood } from './poly';
import { POLY_SKINS } from './tokens';

export interface PolyProps {
  level: number;
  mood?: PolyMood;
  variant?: 'head' | 'full';
  size?: number;
  label?: string;
  className?: string;
}

const INK = '#0A0A0A';

/** Poly's head, drawn in a 64×64 box (same shape as the PolyMark logo). */
function Head({ skin, mood }: { skin: string; mood: PolyMood }) {
  const look = mood === 'thinking' ? -2 : 0;
  const mouth =
    mood === 'happy' || mood === 'celebrate'
      ? 'M23 46 Q32 56 41 46'
      : mood === 'gentle'
        ? 'M26 48 Q32 51 38 48'
        : 'M25 47 Q32 53 39 47';
  return (
    <g stroke={INK} strokeLinejoin="round" transform={mood === 'gentle' ? 'rotate(-6 32 40)' : undefined}>
      <path d="M19 27 Q24 1 32 1 Q40 1 45 27 Z" fill={skin} strokeWidth="4" />
      <path d="M32 5 V21" fill="none" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="32" cy="39" rx="23" ry="18" fill={skin} strokeWidth="4" />
      <circle cx="21" cy="45" r="2.6" fill="#EC4899" stroke="none" />
      <circle cx="43" cy="45" r="2.6" fill="#EC4899" stroke="none" />
      <circle cx="12" cy="30" r="9.5" fill={skin} strokeWidth="3" />
      <circle cx="52" cy="30" r="9.5" fill={skin} strokeWidth="3" />
      <circle cx="13.5" cy="30.5" r="5.2" fill="#FFFFFF" strokeWidth="2" />
      <circle cx="50.5" cy="30.5" r="5.2" fill="#FFFFFF" strokeWidth="2" />
      <circle cx="14.5" cy={31 + look} r="2.8" fill={INK} stroke="none" />
      <circle cx="49.5" cy={31 + look} r="2.8" fill={INK} stroke="none" />
      <circle cx="13.4" cy={29.8 + look} r="1" fill="#FFFFFF" stroke="none" />
      <circle cx="48.4" cy={29.8 + look} r="1" fill="#FFFFFF" stroke="none" />
      <path d={mouth} fill="none" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

function ThinkingDots({ x, y }: { x: number; y: number }) {
  return (
    <g fill={INK}>
      <circle cx={x} cy={y} r="2.2" />
      <circle cx={x + 6} cy={y - 3} r="2.6" />
      <circle cx={x + 13} cy={y - 7} r="3" />
    </g>
  );
}

function Star({ x, y, r = 6 }: { x: number; y: number; r?: number }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    return `${(x + rad * Math.cos(a)).toFixed(1)},${(y + rad * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  return <polygon points={pts} fill="#FDE047" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />;
}

const MOTION: Record<PolyMood, TargetAndTransition> = {
  idle: { y: [0, -2, 0], transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' } },
  thinking: { rotate: [0, -2, 2, 0], transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' } },
  happy: { y: [0, -8, 0], transition: { duration: 0.5, ease: 'easeOut' } },
  gentle: { y: 0 },
  celebrate: { y: [0, -10, 0], scale: [1, 1.05, 1], transition: { duration: 0.6, repeat: 3, ease: 'easeOut' } },
};

/** Poly the chameleon. Decorative unless `label` is given. Colour follows the level. */
export function Poly({ level, mood = 'idle', variant = 'head', size = 64, label, className }: PolyProps) {
  const reduce = useReducedMotion();
  const skin = POLY_SKINS[polySkin(level)];
  const full = variant === 'full';
  const viewBox = full ? '0 0 110 132' : '0 0 64 64';
  const height = full ? Math.round((size * 132) / 110) : size;

  return (
    <svg
      data-poly=""
      width={size}
      height={height}
      viewBox={viewBox}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      style={{ overflow: 'visible' }}
    >
      <motion.g
        key={mood}
        animate={reduce ? undefined : MOTION[mood]}
        style={{ transformOrigin: '50% 90%', transformBox: 'fill-box' }}
      >
        {full ? (
          <g stroke={INK} strokeLinejoin="round" strokeLinecap="round">
            <path d="M78 96 q26 -4 24 18 q-2 16 -16 14 q-10 -2 -8 -10 q2 -7 9 -5" fill="none" strokeWidth="7" />
            <path d="M78 96 q26 -4 24 18 q-2 16 -16 14 q-10 -2 -8 -10 q2 -7 9 -5" fill="none" stroke={skin} strokeWidth="3" />
            <ellipse cx="54" cy="100" rx="28" ry="22" fill={skin} strokeWidth="4" />
            <path d="M40 96 q14 10 28 0" fill="none" strokeWidth="3" opacity="0.35" />
            <rect x="30" y="114" width="12" height="14" rx="5" fill={skin} strokeWidth="3.5" />
            <rect x="46" y="116" width="10" height="12" rx="4" fill={skin} strokeWidth="3.5" />
            <rect x="60" y="114" width="12" height="14" rx="5" fill={skin} strokeWidth="3.5" />
            <g transform="translate(22 14)">
              <Head skin={skin} mood={mood} />
            </g>
          </g>
        ) : (
          <Head skin={skin} mood={mood} />
        )}
        {mood === 'thinking' && (full ? <ThinkingDots x={86} y={24} /> : <ThinkingDots x={48} y={10} />)}
        {mood === 'celebrate' && (
          <g>
            <Star x={full ? 12 : 4} y={full ? 30 : 10} />
            <Star x={full ? 98 : 60} y={full ? 22 : 6} r={7} />
            <Star x={full ? 100 : 62} y={full ? 70 : 54} r={5} />
          </g>
        )}
      </motion.g>
    </svg>
  );
}
