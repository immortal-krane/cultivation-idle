import { describe, expect, it } from 'vitest';

/**
 * Anything you can click must be something you can reach with a keyboard.
 *
 * axe cannot catch this. It reads the accessibility tree, and a `<div onClick=…>` looks exactly
 * like a decorative div in that tree — no role, no name, nothing to flag. So the whole
 * accessibility suite passed while the primary control on all twelve profession pages could not be
 * reached by Tab: a keyboard user could not gather, mine, forge or cook, and could not choose a
 * cultivation manual at character creation, which meant they could not start the game at all.
 *
 * This reads the source instead, which is the only place that truth lives. The glob is eager and
 * raw, the same mechanism the art loader uses, so it is typechecked and needs no node APIs.
 */

const SOURCES = import.meta.glob('./**/*.tsx', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;

const INERT = /^(div|span|li|p|section|article|td|tr|img)$/;

/**
 * Where an opening tag ends.
 *
 * Not simply the next `>`: an arrow function in an attribute (`onClick={(e) => …}`) contains one,
 * and a naive scan stops there and reads half the attributes. Braces are counted so the tag ends
 * where it actually ends.
 */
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

/** Opening tags, with attributes, for elements that are not interactive to begin with. */
export function inertTagsWithClickHandlers(source: string): string[] {
  const found: string[] = [];
  for (const m of source.matchAll(/<\s*([A-Za-z][\w.]*)/g)) {
    const name = m[1];
    if (!INERT.test(name)) continue;
    const open = m.index ?? 0;
    const attrs = source.slice(open + m[0].length, tagEnd(source, open));
    if (!/\bonClick=/.test(attrs)) continue;
    // Swallowing a click so it does not reach a parent is not a control.
    if (/onClick=\{\(e\) => e\.stopPropagation\(\)\}/.test(attrs)) continue;
    // An explicit, reasoned exemption written into the source. Used only where the click
    // duplicates a control that IS reachable — a modal backdrop beside a Close button.
    if (/\/\* a11y: /.test(attrs)) continue;
    // Otherwise it needs a role AND a way in from the keyboard.
    const reachable =
      /\brole="(button|tab|link|menuitem|option|switch|checkbox|radio)"/.test(attrs) && /\btabIndex=/.test(attrs);
    if (!reachable) found.push(`<${name}${attrs.replace(/\s+/g, ' ').slice(0, 90)}>`);
  }
  return found;
}

describe('everything clickable is reachable', () => {
  it('finds the UI source at all, so this cannot pass by looking at nothing', () => {
    const files = Object.keys(SOURCES);
    expect(files.length).toBeGreaterThan(20);
    expect(files.some((f) => f.endsWith('SkillPage.tsx')), 'the profession pages were not scanned').toBe(true);
    expect(files.some((f) => f.endsWith('CharacterCreation.tsx'))).toBe(true);
  });

  it('has no click handler on an element a keyboard cannot reach', () => {
    const offenders: string[] = [];
    for (const [file, source] of Object.entries(SOURCES)) {
      for (const tag of inertTagsWithClickHandlers(source)) offenders.push(`${file}: ${tag}`);
    }
    expect(offenders, 'click handlers on elements with no role and no tabIndex').toEqual([]);
  });

  it('recognises every shape that is allowed, and none that is not', () => {
    // Guards the guard: if these stop matching, the test above passes for the wrong reason.
    expect(inertTagsWithClickHandlers('<button onClick={f}>x</button>')).toEqual([]);
    expect(inertTagsWithClickHandlers('<div role="button" tabIndex={0} onClick={f}>x</div>')).toEqual([]);
    expect(inertTagsWithClickHandlers('<div onClick={(e) => e.stopPropagation()}>x</div>')).toEqual([]);
    expect(inertTagsWithClickHandlers('<div /* a11y: duplicates the Close button */ onClick={f}>x</div>')).toEqual([]);

    expect(inertTagsWithClickHandlers('<div onClick={f}>x</div>')).toHaveLength(1);
    expect(inertTagsWithClickHandlers('<div\n  className="card"\n  onClick={f}\n>x</div>')).toHaveLength(1);
    // A role with no way in from the keyboard is not enough.
    expect(inertTagsWithClickHandlers('<div role="button" onClick={f}>x</div>')).toHaveLength(1);
  });
});
