import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PATHS } from '../data/combat';
import { PATH_LOOK } from './pathLooks';

// A look for every path (roadmap stage 43, release 2): each path's blow leaves a mark of its own on
// the foe and you move your own way to strike, both drawn in layout.css.

const css = readFileSync(new URL('./layout.css', import.meta.url), 'utf8');

describe('every path its own look', () => {
  it('every path has a mark and a motion, and every one is drawn', () => {
    expect(Object.keys(PATH_LOOK).sort()).toEqual(Object.keys(PATHS).sort());
    for (const [path, look] of Object.entries(PATH_LOOK)) {
      expect(css, `${path}: .look-${look.mark}`).toMatch(new RegExp(`\\.look-${look.mark}\\b[^{]*\\{`));
      expect(css, `${path}: .self-strike.${look.motion}`).toMatch(new RegExp(`\\.self-strike\\.${look.motion}\\s*\\{`));
    }
  });

  it('the weapon paths each look different from one another', () => {
    const weapons = ['jian', 'dao', 'qiang', 'gun', 'bian', 'shan', 'quan', 'gong', 'kuilei', 'hua', 'shu'] as const;
    const marks = weapons.map((p) => PATH_LOOK[p].mark);
    expect(new Set(marks).size).toBe(weapons.length);
  });
});
