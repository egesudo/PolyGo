import React from 'react';
import { Card } from './Card';
import { Poly } from './Poly';
import { cx } from './cx';

/** A one-line hint from Poly that sits in the page (never floats over content). */
export function PolyTip({ level, children, className }: { level: number; children: React.ReactNode; className?: string }) {
  return (
    <Card tone="win" className={cx('flex items-center gap-3 px-3 py-2 shadow-brutal-sm', className)}>
      <Poly level={level} size={48} className="shrink-0" />
      <p className="min-w-0 font-medium">{children}</p>
    </Card>
  );
}
