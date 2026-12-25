import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));

describe('deployment config', () => {
  it('SPA rewrite does not capture /api routes', () => {
    const rule = vercel.rewrites[0];
    const re = new RegExp('^' + rule.source + '$');
    expect(re.test('/explorer')).toBe(true);
    expect(re.test('/missions/abc')).toBe(true);
    expect(re.test('/api/ai')).toBe(false);
    expect(rule.destination).toBe('/index.html');
  });

  it('CSP no longer allows direct Gemini calls', () => {
    const csp = vercel.headers[0].headers.find((h: { key: string }) => h.key === 'Content-Security-Policy').value;
    expect(csp).not.toContain('generativelanguage');
    expect(csp).not.toContain('firebaseio');
    expect(csp).toContain('https://*.supabase.co');
  });

  it('vite config does not inject the Gemini key into the client bundle', () => {
    expect(readFileSync('vite.config.ts', 'utf8')).not.toMatch(/GEMINI_API_KEY/);
  });

  it('.env.example documents a server-only key', () => {
    const env = readFileSync('.env.example', 'utf8');
    expect(env).not.toContain('VITE_GEMINI_API_KEY');
    expect(env).toMatch(/^GEMINI_API_KEY=/m);
  });
});
