import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/** The stylesheets a file brings in, as full paths. */
const styles = (file: string) => [...readFileSync(file, 'utf8').matchAll(/^import '(\.[^']+\.css)';/gm)].map((m) => resolve(dirname(file), m[1]));

describe('the stylesheets', () => {
  it('are all in the list the page opens with, so none arrives later with a page and changes the order', () => {
    const listed = new Set(styles('src/ui/styles.ts'));
    const files = readdirSync('src/ui', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.tsx'));
    expect(files.length).toBeGreaterThan(50);
    for (const f of files) for (const css of styles(join('src/ui', f))) expect([f, listed.has(css)]).toEqual([f, true]);
  });
});
