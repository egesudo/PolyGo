import { describe, it, expect } from 'vitest';
import { LEGACY_REDIRECTS, VIEW_PATHS, VIEW_TITLES, pageOwnsTitle, viewForPath } from './routes';
import type { View } from './types';

const views = Object.keys(VIEW_PATHS) as View[];

describe('routes', () => {
  it('covers all 9 views', () => {
    expect(views).toHaveLength(9);
  });

  it('no longer has marketplace pages', () => {
    for (const path of ['/tutors', '/packages', '/gifts']) expect(viewForPath(path)).toBeNull();
  });

  it('redirects old marketplace links to live pages', () => {
    expect(LEGACY_REDIRECTS).toEqual({ '/tutors': '/', '/packages': '/pricing', '/gifts': '/pricing' });
    const live = new Set(Object.values(VIEW_PATHS));
    for (const [from, to] of Object.entries(LEGACY_REDIRECTS)) {
      expect(live.has(from), from).toBe(false);
      expect(live.has(to), to).toBe(true);
    }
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

  it('maps a mission address to the missions view', () => {
    expect(viewForPath('/missions/11111111-1111-4111-8111-111111111111')).toBe('practice-tests');
    expect(viewForPath('/missions/ai-123')).toBe('practice-tests');
    expect(viewForPath('/missions/a/b')).toBeNull();
  });

  it('lets the mission page set its own title', () => {
    expect(pageOwnsTitle('/missions/x')).toBe(true);
    expect(pageOwnsTitle('/missions/x/')).toBe(true);
    expect(pageOwnsTitle('/missions')).toBe(false);
    expect(pageOwnsTitle('/missions/')).toBe(false);
    expect(pageOwnsTitle('/explorer')).toBe(false);
  });
});
