// Mirror of the colour tokens in src/index.css (@theme). Used by the contrast test;
// components use Tailwind token classes (bg-sun, text-ink, ...) and never raw hex.
export const COLORS = {
  ink: '#0A0A0A',
  paper: '#FFFBEB',
  card: '#FFFFFF',
  muted: '#475569',
  sun: '#FDE047',
  sky: '#1A56DB',
  pop: '#EC4899',
  popStrong: '#DB2777',
  grape: '#7C3AED',
  win: '#22C55E',
  winSoft: '#86EFAC',
  danger: '#DC2626',
} as const;

export type ColorName = keyof typeof COLORS;

/** Text/background pairs components may use. White on pop is deliberately absent (3.5:1). */
export const TEXT_PAIRS: ReadonlyArray<[fg: ColorName | 'white', bg: ColorName]> = [
  ['ink', 'paper'],
  ['ink', 'card'],
  ['muted', 'paper'],
  ['muted', 'card'],
  ['ink', 'sun'],
  ['white', 'sky'],
  ['sky', 'paper'],
  ['sky', 'card'],
  ['ink', 'pop'],
  ['white', 'popStrong'],
  ['white', 'grape'],
  ['ink', 'win'],
  ['ink', 'winSoft'],
  ['white', 'danger'],
  ['white', 'ink'],
  ['sun', 'ink'],
];

/** Poly's skin per level band (decorative SVG fills, flat colours, no gradients). */
export const POLY_SKINS = {
  grey: '#9CA3AF',
  green: '#22C55E',
  blue: '#3B82F6',
  purple: '#A855F7',
  orange: '#F97316',
  gold: '#FACC15',
} as const;

export type PolySkinName = keyof typeof POLY_SKINS;
