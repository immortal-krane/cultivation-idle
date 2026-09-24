import { describe, expect, it } from 'vitest';
import { reconcile } from './settings';
import { DETAIL_OPTIONS, detailId } from '../data/detail';

/**
 * How a settings file becomes a live setting.
 *
 * Two rules live here and both are the kind that cause quiet harm rather than a crash:
 *
 * 1. An existing player's interface must not be cut down by an update. They have been playing the
 *    full thing; a file with no `detail` in it is by definition theirs.
 * 2. Whatever a file says, the level has to be one the stylesheet has a rule for. A level of 7
 *    keys the document to `data-detail="standard"` at worst — never to nothing, and never to a
 *    value that could hide the whole game.
 */

describe('device settings', () => {
  it('starts a newcomer in the middle, and asks them', () => {
    const fresh = reconcile(null);
    expect(fresh.detail).toBe(2);
    expect(fresh.detailChosen, 'a newcomer is treated as having already answered').toBe(false);
  });

  it('leaves an existing player on the full interface, without asking', () => {
    // A file written before this feature existed: audio settings and nothing else.
    const old = reconcile({ masterVolume: 0.3, muted: true });
    expect(old.detail, 'an established player was quietly cut down').toBe(3);
    expect(old.detailChosen, 'an established player is asked a question they already answered').toBe(true);
    // And their own settings survive the reconciliation.
    expect(old.masterVolume).toBe(0.3);
    expect(old.muted).toBe(true);
  });

  it('keeps a choice that was actually made', () => {
    for (const o of DETAIL_OPTIONS) {
      const kept = reconcile({ detail: o.level, detailChosen: true });
      expect(kept.detail).toBe(o.level);
      expect(kept.detailChosen).toBe(true);
    }
  });

  it('never leaves the document keyed to a level no rule matches', () => {
    // Hand-edited files, files from a future version, and files from a browser that stored a
    // string. Each one has to land on a level the stylesheet knows.
    const wrong = [0, 4, 7, -1, 1.5, NaN, 'full', null, undefined];
    for (const value of wrong) {
      const fixed = reconcile({ detail: value as never });
      expect([1, 2, 3], `detail ${String(value)} survived as ${fixed.detail}`).toContain(fixed.detail);
      expect(['simple', 'standard', 'full']).toContain(detailId(fixed.detail));
    }
  });

  it('describes exactly three levels, in order, each with something to read', () => {
    expect(DETAIL_OPTIONS.map((o) => o.level)).toEqual([1, 2, 3]);
    for (const o of DETAIL_OPTIONS) {
      expect(o.name.length, `${o.id} has no name`).toBeGreaterThan(2);
      expect(o.blurb.length, `${o.id} has nothing to read`).toBeGreaterThan(20);
      expect(o.who.length).toBeGreaterThan(10);
    }
    // The ids are what `data-detail` carries, so they are not free to drift.
    expect(DETAIL_OPTIONS.map((o) => o.id)).toEqual(['simple', 'standard', 'full']);
  });
});
