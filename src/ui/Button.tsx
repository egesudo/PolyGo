import React from 'react';
import { Link } from 'react-router';
import { Loader2 } from 'lucide-react';
import { cx } from './cx';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

export type ButtonProps = {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  /** Render as a router link to this path instead of a <button>. */
  to?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-sun text-ink border-ink shadow-brutal',
  secondary: 'bg-card text-ink border-ink shadow-brutal',
  danger: 'bg-danger text-white border-ink shadow-brutal',
  ghost: 'bg-transparent text-ink border-transparent shadow-none hover:bg-ink/5',
};

const SIZES: Record<Size, string> = {
  sm: 'min-h-11 px-3 text-sm border-2',
  md: 'min-h-11 px-5 text-base border-[3px]',
  lg: 'min-h-12 px-7 text-lg border-[3px]',
};

export function buttonClasses(variant: Variant = 'primary', size: Size = 'md', extra?: string): string {
  return cx(
    'inline-flex items-center justify-center gap-2 rounded-btn font-bold select-none',
    'transition-[transform,box-shadow] duration-150 ease-out',
    variant !== 'ghost' &&
      'hover:-translate-x-px hover:-translate-y-px active:translate-x-[2px] active:translate-y-[2px] active:shadow-brutal-sm',
    'disabled:opacity-60 disabled:cursor-not-allowed disabled:translate-x-0 disabled:translate-y-0 disabled:shadow-none',
    VARIANTS[variant],
    SIZES[size],
    extra,
  );
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading = false, to, className, children, disabled, type, ...rest },
  ref,
) {
  const classes = buttonClasses(variant, size, className);
  const content = (
    <>
      {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
      {children}
    </>
  );
  if (to && !disabled) {
    return (
      <Link to={to} className={classes} aria-label={rest['aria-label']} onClick={rest.onClick as unknown as React.MouseEventHandler<HTMLAnchorElement>}>
        {content}
      </Link>
    );
  }
  return (
    <button
      ref={ref}
      type={type ?? 'button'}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {content}
    </button>
  );
});
