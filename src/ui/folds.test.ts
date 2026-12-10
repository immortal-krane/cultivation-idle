import { describe, expect, it } from 'vitest';

/**
 * Every collapsible section in the game starts closed.
 *
 * Five places used to decide for you: the profession page opened the level band holding your
 * level, Techniques opened the path you walk, the pavilion opened its newest floor, a town opened
 * its market, and character creation opened the perk shop when you had imprints to spend. Each one
 * was defensible on its own and the set of them was not — you could not predict what a page would
 * look like when you arrived on it, which is the opposite of what folding is for.
 *
 * So the rule is "closed unless you asked", with no exceptions, and the fold that would have
 * opened is marked instead: see `.fold-here` in layout.css.
 *
 * This reads the source, because `open` on a `<details>` is a static attribute that no runtime
 * test of a single page would ever catch across eighteen call sites.
 */

const SOURCES = import.meta.glob('./**/*.tsx', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;

/** Where a `<details>` opening tag ends. Braces are counted, so `open={a > b}` does not stop it. */
function tagEnd(source: string, open: number): number {
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    const c = source[i];
    if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (c === '>' && depth === 0) return i;
  }
  return source.length;
}

/** Every `<details …>` in a file that carries an `open` attribute, whatever it is set to. */
export function foldsThatOpenThemselves(source: string): string[] {
  const found: string[] = [];
  for (const m of source.matchAll(/<\s*details/g)) {
    const start = m.index ?? 0;
    const attrs = source.slice(start + m[0].length, tagEnd(source, start));
    // `open` as its own attribute — not `onOpen`, not a className containing the word.
    // The one exception is a fold that remembers how you left it: `open={rememberedOpen()}` reads only
    // your own last choice on this device (asked for by a player on the Meridians page, 12-09). It
    // still starts closed until you open it, so it is "closed unless you asked".
    if (/(^|\s)open=\{rememberedOpen\(\)\}/.test(attrs)) continue;
    if (/(^|\s)open(\s|=|$)/.test(attrs)) found.push(`<details${attrs.replace(/\s+/g, ' ').slice(0, 80)}>`);
  }
  return found;
}

describe('every fold starts closed', () => {
  it('finds the UI source at all, so this cannot pass by looking at nothing', () => {
    const files = Object.keys(SOURCES);
    expect(files.length).toBeGreaterThan(20);
    const withFolds = files.filter((f) => SOURCES[f].includes('<details'));
    expect(withFolds.length, 'no file in the UI has a fold in it, which cannot be right').toBeGreaterThan(5);
    expect(withFolds.some((f) => f.endsWith('SkillPage.tsx'))).toBe(true);
  });

  it('has no <details> that opens itself', () => {
    const offenders: string[] = [];
    for (const [file, source] of Object.entries(SOURCES)) {
      for (const tag of foldsThatOpenThemselves(source)) offenders.push(`${file}: ${tag}`);
    }
    expect(offenders, 'folds that arrive already open').toEqual([]);
  });

  it('recognises the shapes it is looking for, and none that it is not', () => {
    // Guards the guard: if these stop matching, the check above passes for the wrong reason.
    expect(foldsThatOpenThemselves('<details>x</details>')).toEqual([]);
    expect(foldsThatOpenThemselves('<details className="panel venue mb-3">x</details>')).toEqual([]);
    // A className with "open" inside it is not the attribute.
    expect(foldsThatOpenThemselves('<details className="reopened">x</details>')).toEqual([]);
    // A fold that only remembers your own last choice.
    expect(foldsThatOpenThemselves('<details open={rememberedOpen()} onToggle={(e) => rememberOpen(e.currentTarget.open)}>x</details>')).toEqual([]);

    expect(foldsThatOpenThemselves('<details open>x</details>')).toHaveLength(1);
    expect(foldsThatOpenThemselves('<details className="x" open>y</details>')).toHaveLength(1);
    // The interesting case: an expression containing a `>`, which a naive scan stops at.
    expect(foldsThatOpenThemselves('<details open={s.legacy.imprints > 0}>x</details>')).toHaveLength(1);
    expect(foldsThatOpenThemselves('<details\n  className="art-fold"\n  open={n === floor}\n>x</details>')).toHaveLength(1);
  });
});
