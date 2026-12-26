import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..');
const pub = join(root, 'public');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

describe('public assets', () => {
  it('every file in public/ is under 100 KB', () => {
    for (const file of walk(pub)) {
      expect(statSync(file).size, file).toBeLessThan(100 * 1024);
    }
  });

  it('the 3.8 MB raster logo is gone and nothing references it', () => {
    expect(existsSync(join(pub, 'Polygo-logo.png'))).toBe(false);
    const sources = [...walk(join(root, 'src')).filter((f) => !f.endsWith('.test.ts')), join(root, 'index.html'), join(pub, 'site.webmanifest')];
    for (const file of sources) {
      expect(readFileSync(file, 'utf8').includes('Polygo-logo'), file).toBe(false);
    }
  });

  it('the manifest lists 192 and 512 icons that exist', () => {
    const manifest = JSON.parse(readFileSync(join(pub, 'site.webmanifest'), 'utf8'));
    const sizes = manifest.icons.map((i: { sizes: string }) => i.sizes);
    expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
    for (const icon of manifest.icons) {
      expect(existsSync(join(pub, icon.src.replace(/^\//, ''))), icon.src).toBe(true);
    }
    expect(manifest.theme_color).toBe('#FDE047');
  });
});
