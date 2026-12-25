import { PolyMark } from '../ui/PolyMark';
import { cx } from '../ui/cx';

interface LogoProps {
  /** Light text for dark backgrounds. */
  light?: boolean;
  size?: 'sm' | 'md';
}

export default function Logo({ light = false, size = 'md' }: LogoProps) {
  const sm = size === 'sm';
  return (
    <span role="img" aria-label="PolyGo" className="inline-flex items-center gap-2">
      <PolyMark size={sm ? 30 : 38} />
      <span aria-hidden="true" className={cx('flex items-center font-bold tracking-tight', sm ? 'text-xl' : 'text-2xl')}>
        <span className={light ? 'text-white' : 'text-ink'}>Poly</span>
        <span className="ml-1 -rotate-3 rounded-chip border-[3px] border-ink bg-sun px-1.5 leading-tight text-ink shadow-brutal-sm">
          Go
        </span>
      </span>
    </span>
  );
}
