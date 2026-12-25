import type { View } from './types';

export const VIEW_PATHS: Record<View, string> = {
  home: '/',
  auth: '/auth',
  dashboard: '/dashboard',
  'practice-tests': '/missions',
  vocabulary: '/vocabulary',
  pricing: '/pricing',
  about: '/about',
  contact: '/contact',
  explorer: '/explorer',
};

const suffix = ' · PolyGo';
export const VIEW_TITLES: Record<View, string> = {
  home: 'PolyGo — Speak it. Play it. Level up.',
  auth: 'Log in' + suffix,
  dashboard: 'Dashboard' + suffix,
  'practice-tests': 'Missions' + suffix,
  vocabulary: 'Vocabulary' + suffix,
  pricing: 'Pricing' + suffix,
  about: 'About' + suffix,
  contact: 'Contact' + suffix,
  explorer: 'World Explorer' + suffix,
};

/** Old marketplace URLs that may still be bookmarked or linked. */
export const LEGACY_REDIRECTS: Record<string, string> = {
  '/tutors': '/',
  '/packages': '/pricing',
  '/gifts': '/pricing',
};

const BY_PATH = new Map(Object.entries(VIEW_PATHS).map(([v, p]) => [p, v as View]));

/** The view for a URL path ("/missions/" → "practice-tests"), or null if none matches. */
export function viewForPath(pathname: string): View | null {
  const p = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return BY_PATH.get(p || '/') ?? null;
}
