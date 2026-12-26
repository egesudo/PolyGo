import React from 'react';
import { cx } from './cx';

type CardProps = {
  interactive?: boolean;
  as?: 'div' | 'section' | 'article' | 'li';
  tone?: 'card' | 'sun' | 'sky' | 'grape' | 'pop' | 'paper' | 'win';
  className?: string;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLElement>;

const TONES = {
  card: 'bg-card text-ink',
  paper: 'bg-paper text-ink',
  sun: 'bg-sun text-ink',
  pop: 'bg-pop text-ink',
  sky: 'bg-sky text-white',
  grape: 'bg-grape text-white',
  win: 'bg-win-soft text-ink',
} as const;

export function Card({ interactive = false, as = 'div', tone = 'card', className, children, ...rest }: CardProps) {
  const Tag = as as React.ElementType;
  return (
    <Tag
      className={cx(
        'rounded-card border-[3px] border-ink shadow-brutal',
        TONES[tone],
        interactive &&
          'transition-[transform,box-shadow] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal-lg',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}
