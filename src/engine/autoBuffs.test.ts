import { describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { Game } from './game';
import { upgradeRaw } from './save';
import { toxicityThreshold } from './stats';
import { createInitialState, SAVE_VERSION } from './state';
import { AUTO_BUFFS_MAX, autoBuffWaiting, tickAutoBuffs, toggleAutoBuff } from './systems/autoBuffs';
import { addItem, itemCount } from './systems/inventory';

// Durendal, 2026-11-20: keep cultivation pills and talismans up while meditating, by themselves.

function game(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.state.created = true;
  g.state.action = { type: 'meditate' };
  return g;
}

const talisman = 'qi_gathering_talisman';
const pill = Object.values(ITEMS).find((i) => i.pill?.buff?.modifiers.some((m) => m.key === 'cultivationPct') && !i.pill.stability)!.id;

describe('keeping a bonus up while meditating', () => {
  it('takes a marked talisman again when its bonus runs out, and only while meditating', () => {
    const g = game();
    const s = g.state;
    addItem(s, talisman, 3);
    expect(toggleAutoBuff(g, talisman)).toBe(true);
    tickAutoBuffs(g);
    expect(itemCount(s, talisman)).toBe(2);
    tickAutoBuffs(g);
    // Its bonus is still up: nothing more taken.
    expect(itemCount(s, talisman)).toBe(2);
    s.buffs = [];
    s.action = { type: 'nurtureSoul' };
    tickAutoBuffs(g);
    expect(itemCount(s, talisman)).toBe(2);
  });

  it('never takes a pill past your toxicity limit', () => {
    const g = game();
    const s = g.state;
    addItem(s, pill, 5);
    toggleAutoBuff(g, pill);
    s.player.toxicity = toxicityThreshold(g.mods());
    tickAutoBuffs(g);
    expect(itemCount(s, pill)).toBe(5);
    expect(autoBuffWaiting(g, pill)).toMatch(/toxicity/);
    s.player.toxicity = 0;
    tickAutoBuffs(g);
    expect(itemCount(s, pill)).toBe(4);
  });

  it('keeps no more than four, and nothing that gives no timed bonus', () => {
    const g = game();
    expect(toggleAutoBuff(g, 'spirit_grass')).toBe(false);
    const buffs = Object.values(ITEMS).filter((i) => i.talisman?.buff).map((i) => i.id);
    for (const id of buffs.slice(0, AUTO_BUFFS_MAX)) expect(toggleAutoBuff(g, id)).toBe(true);
    expect(toggleAutoBuff(g, buffs[AUTO_BUFFS_MAX])).toBe(false);
  });

  it('starts with none marked in an older save', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(5, 0)));
    delete raw.autoBuffs;
    raw.version = SAVE_VERSION - 1;
    expect(upgradeRaw(raw).autoBuffs).toEqual([]);
  });
});
