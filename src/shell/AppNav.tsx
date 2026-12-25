import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { Menu, X } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import Logo from '../components/Logo';
import { Button, XpBadge, cx } from '../ui';
import { isGuest } from '../lib/session';
import { VIEW_PATHS } from '../routes';

const LINKS = [
  { label: 'Missions', to: VIEW_PATHS['practice-tests'] },
  { label: 'Explorer', to: VIEW_PATHS.explorer },
  { label: 'Vocabulary', to: VIEW_PATHS.vocabulary },
  { label: 'Pricing', to: VIEW_PATHS.pricing },
] as const;

const SIGNUP = '/auth?mode=signup';

function linkClass({ isActive }: { isActive: boolean }, large = false) {
  return cx(
    'inline-flex min-h-11 items-center rounded-btn border-2 px-3 font-bold transition-colors',
    large ? 'text-lg' : 'text-base',
    isActive ? 'border-ink bg-sun text-ink shadow-brutal-sm' : 'border-transparent text-ink hover:bg-ink/5',
  );
}

function displayName(session: Session): string {
  const meta = session.user.user_metadata as { full_name?: string } | undefined;
  return meta?.full_name || session.user.email?.split('@')[0] || 'My account';
}

type AppNavProps = {
  session: Session | null;
  xp: number;
  onSignOut: () => void;
};

export function AppNav({ session, xp, onSignOut }: AppNavProps) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const registered = !!session && !isGuest(session);

  useEffect(() => setOpen(false), [pathname]);

  const account = (stacked: boolean) =>
    registered ? (
      <div className={cx('flex gap-3', stacked ? 'flex-col items-stretch' : 'items-center')}>
        <XpBadge xp={xp} />
        <NavLink
          to={VIEW_PATHS.dashboard}
          data-testid="account-name"
          className={(s) => cx(linkClass(s, stacked), 'block max-w-[12rem] truncate')}
        >
          {displayName(session!)}
        </NavLink>
        <Button variant="ghost" size="sm" onClick={onSignOut} className={stacked ? 'justify-start' : undefined}>
          Sign out
        </Button>
      </div>
    ) : (
      <div className={cx('flex gap-3', stacked ? 'flex-col items-stretch' : 'items-center')}>
        <Button variant="ghost" size="sm" to={VIEW_PATHS.auth}>
          Log in
        </Button>
        <Button variant="primary" size="sm" to={SIGNUP}>
          {session ? 'Save progress' : 'Start free'}
        </Button>
      </div>
    );

  return (
    <nav aria-label="Main" className="fixed top-0 z-50 w-full border-b-[3px] border-ink bg-paper">
      <div className="mx-auto flex h-[77px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <NavLink to={VIEW_PATHS.home} className="rounded-btn" aria-label="PolyGo home">
          <Logo />
        </NavLink>

        <ul className="hidden items-center gap-1 xl:flex">
          {LINKS.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} className={(s) => linkClass(s)}>
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="hidden xl:block">{account(false)}</div>

        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-btn border-[3px] border-ink bg-card shadow-brutal-sm xl:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t-[3px] border-ink bg-paper xl:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6">
            <ul className="flex flex-col gap-1">
              {LINKS.map((l) => (
                <li key={l.to}>
                  <NavLink to={l.to} className={(s) => cx(linkClass(s, true), 'w-full')}>
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="border-t-2 border-ink/20 pt-4">{account(true)}</div>
          </div>
        </div>
      )}
    </nav>
  );
}
