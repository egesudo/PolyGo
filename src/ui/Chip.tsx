import React from 'react';
import { cx } from './cx';

type ChipVariant = 'default' | 'level' | 'xp' | 'soon';

const VARIANTS: Record<ChipVariant, string> = {
  default: 'bg-card text-ink',
  level: 'bg-sky text-white',
  xp: 'bg-sun text-ink',
  soon: 'bg-pop text-ink',
};

export function Chip({ variant = 'default', className, children }: { variant?: ChipVariant; className?: string; children: React.ReactNode }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-chip border-2 border-ink px-2 py-0.5 font-pixel text-xs uppercase leading-5 whitespace-nowrap',
        VARIANTS[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
