import { describe, it, expect } from 'vitest';
import { VIEW_PATHS, VIEW_TITLES, viewForPath } from './routes';
import type { View } from './types';

const views = Object.keys(VIEW_PATHS) as View[];

describe('routes', () => {
  it('covers all 12 views', () => {
    expect(views).toHaveLength(12);
  });

  it('maps every view path back to its view', () => {
    for (const v of views) expect(viewForPath(VIEW_PATHS[v])).toBe(v);
  });

  it('ignores a trailing slash', () => {
    expect(viewForPath('/missions/')).toBe('practice-tests');
  });

  it('returns null for unknown paths', () => {
    expect(viewForPath('/nope')).toBeNull();
  });

  it('uses unique paths', () => {
    expect(new Set(Object.values(VIEW_PATHS)).size).toBe(views.length);
  });

  it('titles pages as "<Page> · PolyGo", with a tagline for home', () => {
    expect(VIEW_TITLES['practice-tests']).toBe('Missions · PolyGo');
    expect(VIEW_TITLES.home).toBe('PolyGo — Speak it. Play it. Level up.');
    for (const v of views) expect(VIEW_TITLES[v]).toMatch(/PolyGo/);
  });
});
