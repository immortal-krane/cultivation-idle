import { afterEach, describe, expect, it, vi } from 'vitest';
import { PATHS, REGIONS } from '../data/combat';
import { RIVAL_BY_ID } from '../data/rivals';
import { newSimGame } from './balance/sim';
import { Game } from './game';
import { saveToStorage, serialize, upgradeRaw } from './save';
import { createInitialState } from './state';
import { courtCheck } from './systems/companions';
import { newCombatState } from './systems/combat';
import { duelOddsAgainst, livingRivals, playerDuelStats, rivalGone, rivalStats, rivalsNearPlayer, simulateDuel } from './systems/rivals';
import { steleOrder } from './systems/stele';

// The fixes from a review of the game (2026-11-10): saves, duels, formations and the story.

afterEach(() => vi.unstubAllGlobals());

describe('saving to this device', () => {
  it('says when the save could not be written, and again when it can', () => {
    const store = new Map<string, string>();
    let full = false;
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => {
        if (full) throw new Error('QuotaExceededError');
        store.set(k, v);
      },
      getItem: (k: string) => store.get(k) ?? null,
      removeItem: (k: string) => store.delete(k),
    });
    const g = new Game(createInitialState(1, 0), 'test-key');
    g.createCharacter({ name: 'Saver', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    const results: boolean[] = [];
    g.onSaved = (_s, ok) => results.push(ok);
    g.save();
    expect(g.saveFailed).toBe(false);
    full = true;
    expect(saveToStorage(g.state, 'test-key')).toBe(false);
    g.save();
    expect(g.saveFailed).toBe(true);
    full = false;
    g.save();
    expect(g.saveFailed).toBe(false);
    expect(results).toEqual([true, false, true]);
  });
});

describe('a save that names things the game no longer has', () => {
  it('is put right and said, and the game runs', () => {
    const raw = JSON.parse(serialize(newSimGame(3).state));
    raw.player.manual = 'aManualThatWasRemoved';
    raw.player.activePath = 'noSuchPath';
    raw.player.learnedTechniques = [...raw.player.learnedTechniques, 'aLostArt'];
    raw.player.loadout = ['aLostArt', null, null, null];
    raw.equipment.weapon = 'aLostSword';
    raw.action = { type: 'skill', actionId: 'aLostRecipe', progressSec: 0 };
    raw.activityQueue = [{ kind: 'craft', actionId: 'aLostRecipe', qty: 3, made: 0 }];
    const s = upgradeRaw(raw);
    expect(s.player.manual).toBe('basicBreathing');
    expect(PATHS[s.player.activePath]).toBeTruthy();
    expect(s.player.learnedTechniques).not.toContain('aLostArt');
    expect(s.player.loadout[0]).toBeNull();
    expect(s.equipment.weapon).toBeNull();
    expect(s.action).toEqual({ type: 'meditate' });
    expect(s.activityQueue).toEqual([]);
    expect(s.log.at(-1)?.text).toMatch(/put right/);
    const g = Game.fromState(s, 'test');
    g.save = () => {};
    expect(() => g.simulate(30, 1)).not.toThrow();
  });

  it('a sound save is left exactly as it was', () => {
    const before = newSimGame(3).state;
    const logs = before.log.length;
    const s = upgradeRaw(JSON.parse(serialize(before)));
    expect(s.log.length).toBe(logs);
  });
});

describe('duels', () => {
  it('the odds change when only the opponent\'s attack does', () => {
    const g = newSimGame(5);
    g.state.player.realm = 6;
    g.invalidate();
    const them = rivalStats(g.state, RIVAL_BY_ID.moQingyu);
    const me = playerDuelStats(g);
    const weak = { ...them, maxHp: me.maxHp, attack: 1 };
    const strong = { ...weak, attack: me.maxHp * 10 };
    const a = duelOddsAgainst(g, 'moQingyu', weak, 60);
    const b = duelOddsAgainst(g, 'moQingyu', strong, 60);
    expect(a).toBeGreaterThan(b);
  });

  it('suppression softens the blows of either side, not only yours', () => {
    const g = newSimGame(5);
    g.state.player.realm = 6;
    g.invalidate();
    const me = playerDuelStats(g);
    const mirror = { ...me };
    const pressed = { ...me, presses: 0.25 };
    let plain = 0;
    let against = 0;
    for (let i = 0; i < 200; i++) {
      if (simulateDuel({ seed: i + 1 }, me, mirror, 50).won) plain++;
      if (simulateDuel({ seed: i + 1 }, me, pressed, 50).won) against++;
    }
    expect(against).toBeLessThan(plain);
  });
});

describe('a path\'s resource between foes', () => {
  it('gathers once a tick while the next foe comes, not twice', () => {
    const g = newSimGame(5);
    const s = g.state;
    const region = REGIONS[0];
    s.player.activePath = 'formation';
    s.action = { type: 'combat', regionId: region.id, monsterId: region.monsters[0] };
    s.combat = { ...newCombatState(region.monsters[0]), resource: 0, respawnSec: 1 };
    g.invalidate();
    g.simulate(0.25, 0.25);
    expect(s.combat!.resource).toBeCloseTo(PATHS.formation.resourceRegenPerSec! * 0.25, 5);
  });
});

describe('a rival the story has killed', () => {
  it('is gone from the slab, the near rivals and courting, this life', () => {
    const g = newSimGame(5);
    const s = g.state;
    s.player.realm = 5;
    expect(rivalGone(s, 'xueWuhen')).toBe(false);
    s.story.seen.push('a2_wuhen_fate');
    s.story.choices.a2_wuhen_fate = 'strike';
    expect(rivalGone(s, 'xueWuhen')).toBe(true);
    expect(livingRivals(s).some((r) => r.id === 'xueWuhen')).toBe(false);
    expect(rivalsNearPlayer(s).some((r) => r.id === 'xueWuhen')).toBe(false);
    expect(steleOrder(s, g)).not.toContain('xueWuhen');
    expect(courtCheck(s, 'xueWuhen').ok).toBe(false);
  });

  it('spared, he is still there', () => {
    const s = newSimGame(5).state;
    s.story.seen.push('a2_wuhen_fate');
    s.story.choices.a2_wuhen_fate = 'spare';
    expect(rivalGone(s, 'xueWuhen')).toBe(false);
  });
});
