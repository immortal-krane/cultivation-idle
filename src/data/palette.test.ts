import { describe, expect, it } from 'vitest';
import { ELEMENT_COLOR, RANK, VALENCE, rank } from './palette';
import { AFFINITY_STAGES } from './companions';
import { EQUIP_GRADES, PILL_GRADES } from './crafting';
import { GRADE_INFO } from './manuals';
import { ELEMENT_INFO } from './roots';
import { ALIGNMENT_INFO } from './sects';
import { ALMANAC } from './time';
import { relationLabel } from './rivals';

/**
 * One palette, and no exceptions to it.
 *
 * "Too many different colours" was one of the two things people said about this game. There were
 * around thirty hand-picked hexadecimals across eight unrelated ladders, and a card could show
 * four of them standing for four different things. The fix was one ramp; this is what stops a
 * ninth ladder inventing a ninth set of hues six months from now.
 *
 * The scan is over source text, because that is the only place the truth lives: a value computed
 * at runtime can be checked by a unit test, but a literal somebody typed into a style prop cannot.
 */

const SOURCES = import.meta.glob(['../data/**/*.ts', '../ui/**/*.tsx', '../ui/**/*.ts'], {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

/**
 * Where a raw colour is legitimate.
 *
 * The generated art is genuinely made of colours — an illustration of a mountain is not a design
 * token — and the tribulation effects paint with them. Everything else uses the palette.
 */
const EXEMPT = /\/(art|fx)\/|palette\.(ts|test\.ts)$/;

/** A six-digit hex literal inside a string, which is how every offending colour was written. */
const HEX = /'(#[0-9a-fA-F]{6})'/g;

function strays(): { file: string; colors: string[] }[] {
  const out: { file: string; colors: string[] }[] = [];
  for (const [file, source] of Object.entries(SOURCES)) {
    if (EXEMPT.test(file)) continue;
    const colors = [...new Set([...source.matchAll(HEX)].map((m) => m[1]))];
    if (colors.length) out.push({ file, colors });
  }
  return out;
}

describe('one palette', () => {
  it('scans the source at all, so the check below cannot pass by looking at nothing', () => {
    const files = Object.keys(SOURCES);
    expect(files.length).toBeGreaterThan(40);
    expect(files.some((f) => f.endsWith('manuals.ts'))).toBe(true);
    expect(files.some((f) => f.endsWith('CompanionsPage.tsx'))).toBe(true);
    // And the exemption is narrow: it must not be swallowing ordinary pages.
    expect(EXEMPT.test('../ui/pages/CompanionsPage.tsx')).toBe(false);
    expect(EXEMPT.test('../ui/art/gameArt.ts')).toBe(true);
  });

  it('has no colour written outside it', () => {
    const found = strays().map((s) => `${s.file}: ${s.colors.join(', ')}`);
    expect(found, 'raw colours that should come from src/data/palette.ts').toEqual([]);
  });

  it('spreads a short ladder across the whole ramp rather than crowding its bottom', () => {
    const four = [0, 1, 2, 3].map((i) => rank(i, 4));
    expect(new Set(four).size, 'two rungs of a four-step ladder are the same colour').toBe(4);
    expect(four[0]).toBe(RANK[0]);
    expect(four[3]).toBe(RANK[RANK.length - 1]);

    const five = [0, 1, 2, 3, 4].map((i) => rank(i, 5));
    expect(new Set(five).size).toBe(5);

    // Degenerate inputs must not index off the end of the ramp.
    expect(rank(0, 1)).toBe(RANK[0]);
    expect(rank(99, 4)).toBe(RANK[RANK.length - 1]);
    expect(rank(-5, 4)).toBe(RANK[0]);
  });

  it('gives every ladder in the game a direction you can read', () => {
    const ladders: [string, string[]][] = [
      ['manual grades', Object.values(GRADE_INFO).map((g) => g.color)],
      ['pill quality', PILL_GRADES.map((g) => g.color)],
      ['gear quality', EQUIP_GRADES.map((g) => g.color)],
      // Affinity is stored highest-first, so it is reversed to read as a ladder.
      ['affinity', [...AFFINITY_STAGES].reverse().map((a) => a.color)],
    ];
    for (const [name, colors] of ladders) {
      const steps = colors.map((c) => RANK.indexOf(c as (typeof RANK)[number]));
      expect(steps, `${name} uses a colour that is not on the ramp`).not.toContain(-1);
      // A ladder longer than the ramp shares its colours in order, two to a step (the twelve technique
      // grades); one that fits must rise at every step.
      const ascending = colors.length > RANK.length ? steps.every((v, i) => i === 0 || v >= steps[i - 1]) && steps[0] < steps[steps.length - 1] : steps.every((v, i) => i === 0 || v > steps[i - 1]);
      expect(ascending, `${name} does not run low to high: ${steps.join(' -> ')}`).toBe(true);
    }
  });

  it('keeps diverging scales off the ladder, so good and bad are not both "high"', () => {
    const valence = Object.values(VALENCE);
    expect(relationLabel(100).color).toBe(VALENCE.good);
    expect(relationLabel(-100).color).toBe(VALENCE.hostile);
    expect(relationLabel(0).color).toBe(VALENCE.neutral);
    // Nothing in the diverging scale reuses violet or gold, which mean "top of a ladder".
    expect(valence).not.toContain(RANK[4]);
    expect(valence).not.toContain(RANK[5]);
  });

  it('draws every remaining scale from the palette and nowhere else', () => {
    const known = new Set<string>([...RANK, ...Object.values(VALENCE), ...Object.values(ELEMENT_COLOR)]);
    const scales: [string, string[]][] = [
      ['alignment', Object.values(ALIGNMENT_INFO).map((a) => a.color)],
      ['almanac bands', ALMANAC.map((f) => f.color)],
      ['elements', Object.values(ELEMENT_INFO).map((e) => e.color)],
    ];
    for (const [name, colors] of scales) {
      const off = colors.filter((c) => !known.has(c));
      expect(off, `${name} uses colours from outside the palette`).toEqual([]);
    }
  });

  it('gives the eight elements eight distinguishable colours', () => {
    // The one place hue carries meaning a rank cannot: fire is not better than water, it is
    // different from water, and the player has to tell them apart across three pages.
    expect(new Set(Object.values(ELEMENT_COLOR)).size).toBe(Object.keys(ELEMENT_COLOR).length);
  });
});
