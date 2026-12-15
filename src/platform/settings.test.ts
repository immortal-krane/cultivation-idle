import { describe, expect, it } from 'vitest';
import { reconcile } from './settings';
import { rankedFolded } from '../ui/auth/rankedEntry';
import { DETAIL_OPTIONS, detailId } from '../data/detail';

/**
 * How a settings file becomes a live setting.
 *
 * Two rules live here and both are the kind that cause quiet harm rather than a crash:
 *
 * 1. Standard is the default for everybody, and a file from before the setting existed keeps every
 *    other thing its player chose.
 * 2. Whatever a file says, the level has to be one the stylesheet has a rule for. A level of 7
 *    keys the document to `data-detail="standard"` at worst — never to nothing, and never to a
 *    value that could hide the whole game.
 */

describe('device settings', () => {
  it('folds Ranked Ascent away only for a player not taking part, and remembers it', () => {
    expect(reconcile(null).rankedHidden).toBe(false);
    const kept = reconcile({ rankedHidden: true }).rankedHidden;
    expect(rankedFolded(kept, false)).toBe(true);
    expect(rankedFolded(kept, true)).toBe(false);
  });

  it('draws the planet picture until a player switches it off', () => {
    expect(reconcile({}).planetHidden).toBe(false);
    expect(reconcile({ planetHidden: true }).planetHidden).toBe(true);
  });

  it('walks the world by default, and keeps a player who turned walking off', () => {
    expect(reconcile(null).walking).toBe(true);
    // A file from before the setting existed walks, like a newcomer.
    expect(reconcile({ muted: true }).walking).toBe(true);
    expect(reconcile({ walking: false }).walking).toBe(false);
  });

  it('starts a newcomer on the Chronicle line, and keeps the column for a player who had it', () => {
    expect(reconcile(null).chronicleView).toBe('line');
    // From before the line: the column they had stays, and a folded Chronicle becomes the line.
    expect(reconcile({ muted: true }).chronicleView).toBe('column');
    expect(reconcile({ chronicleFolded: false }).chronicleView).toBe('column');
    expect(reconcile({ chronicleFolded: true }).chronicleView).toBe('line');
    expect(reconcile({ chronicleView: 'column' }).chronicleView).toBe('column');
    expect(reconcile({ chronicleView: 'scroll' as never }).chronicleView).toBe('column');
  });

  it('keeps a theme and accent it knows, and falls back to the default for one it does not', () => {
    expect(reconcile(null).theme).toBe('lacquer');
    expect(reconcile(null).accent).toBe('theme');
    expect(reconcile({ theme: 'indigo', accent: 'violet' })).toMatchObject({ theme: 'indigo', accent: 'violet' });
    // A file from a later version, or edited by hand: never a theme the stylesheet has no rules for.
    expect(reconcile({ theme: 'neon' as never, accent: 'pink' as never })).toMatchObject({ theme: 'lacquer', accent: 'theme' });
  });

  it('starts a newcomer in the middle, and asks them', () => {
    const fresh = reconcile(null);
    expect(fresh.detail).toBe(2);
    expect(fresh.detailChosen, 'a newcomer is treated as having already answered').toBe(false);
  });

  it('puts an existing player on Standard too, and keeps the rest of their settings', () => {
    // A file written before this feature existed: audio settings and nothing else. Standard is the
    // default for everybody (see reconcile); what must survive is everything they DID set.
    const old = reconcile({ masterVolume: 0.3, muted: true });
    expect(old.detail).toBe(2);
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

describe('the Draw/Sheathe key', () => {
  it('is X until changed, and only takes a key the walk does not use', async () => {
    const { reconcile, freeSwordKey, keyName } = await import('./settings');
    expect(reconcile(null).swordKey).toBe('KeyX');
    expect(reconcile({ swordKey: 'KeyG' }).swordKey).toBe('KeyG');
    // A key the walk already uses, or nonsense, falls back to X.
    expect(reconcile({ swordKey: 'KeyJ' }).swordKey).toBe('KeyX');
    expect(reconcile({ swordKey: 'Banana' }).swordKey).toBe('KeyX');
    expect(freeSwordKey('Digit1')).toBe(false);
    expect(freeSwordKey('Digit5')).toBe(true);
    expect(keyName('KeyX')).toBe('X');
    expect(keyName('Digit7')).toBe('7');
  });
});
