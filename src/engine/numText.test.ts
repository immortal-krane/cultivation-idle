import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { amount, an, andList, sentence, shortNumber, theName } from './numText';

// Big numbers easy to read (roadmap stage 40; Aaru: "270000000000 in value is kinda hard to read").

describe('numbers a player reads', () => {
  it('groups small amounts and shortens big ones', () => {
    expect(amount(12_500)).toBe((12_500).toLocaleString());
    expect(amount(270_000_000_000)).toBe('270.0B');
    expect(shortNumber(8.747106444164172e224)).toBe('8.7e224');
    expect(shortNumber(Number.MAX_VALUE, 2)).toBe('1.80e308');
    expect(shortNumber(2e63)).toBe('2.0Vg');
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

describe('names in a sentence', () => {
  it('a or an, by the sound of the name or number', () => {
    expect(['Mist Hare', 'Azure Drake', 'Universe Lord', 'Unawakened root', '8%', '11%', '18%', '80%', '5%', '110%', '1.8%'].map(an)).toEqual([
      'a Mist Hare', 'an Azure Drake', 'a Universe Lord', 'an Unawakened root', 'an 8%', 'an 11%', 'an 18%', 'an 80%', 'a 5%', 'a 110%', 'a 1.8%',
    ]);
    // A name with its own article keeps it.
    expect(an('The Last Abbot’s Blood')).toBe('The Last Abbot’s Blood');
    expect(an('A Piece of the Nameless')).toBe('A Piece of the Nameless');
  });

  it('never says "the The", and joins a list once', () => {
    expect(theName('The Hollow Tomb')).toBe('The Hollow Tomb');
    expect(sentence(theName('Jade Mine'))).toBe('The Jade Mine');
    expect(andList(['poison'])).toBe('poison');
    expect(andList(['poison', 'fear', 'burns'])).toBe('poison, fear and burns');
  });
});
