import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { amount, shortNumber } from './numText';

// Big numbers easy to read (roadmap stage 40; Aaru: "270000000000 in value is kinda hard to read").

describe('numbers a player reads', () => {
  it('groups small amounts and shortens big ones', () => {
    expect(amount(12_500)).toBe((12_500).toLocaleString());
    expect(amount(270_000_000_000)).toBe('270.0B');
    expect(shortNumber(4.3e21)).toBe('4.3Sx');
    expect(amount(-2_500_000)).toBe('-2.5M');
  });

  it('no Chronicle line prints stones, imprints or contribution as raw digits', () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const f of readdirSync(dir)) {
        const p = join(dir, f);
        if (statSync(p).isDirectory()) walk(p);
        else if (p.endsWith('.ts') && !p.endsWith('.test.ts')) files.push(p);
      }
    };
    walk('src/engine');
    const raw = /\$\{([^{}]+)\}\s?(spirit stones|stones|Dao Imprints|imprints|contribution)/g;
    const found: string[] = [];
    for (const f of files) {
      for (const m of readFileSync(f, 'utf8').matchAll(raw)) {
        if (!/fmt|toLocale|amount|Text\(/.test(m[1])) found.push(`${f}: ${m[0]}`);
      }
    }
    expect(found).toEqual([]);
  });
});
