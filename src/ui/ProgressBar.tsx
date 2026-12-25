import { cx } from './cx';

export function ProgressBar({ value, max, label, className }: { value: number; max: number; label: string; className?: string }) {
  const clamped = Math.min(Math.max(value, 0), max);
  const pct = max > 0 ? (clamped / max) * 100 : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(clamped)}
      className={cx('h-3 w-full overflow-hidden rounded-chip border-2 border-ink bg-card', className)}
    >
      <div className="h-full bg-win transition-[width] duration-300" style={{ width: `${pct}%` }} />
    </div>
  );
}
