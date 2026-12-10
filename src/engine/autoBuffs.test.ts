import { describe, expect, it } from 'vitest';
import { ITEMS } from '../data/items';
import { RESISTANCE_PER_DOSE } from '../data/resistance';
import { Game } from './game';
import { deserialize, serialize, upgradeRaw } from './save';
import { toxicityThreshold } from './stats';
import { createInitialState, SAVE_VERSION } from './state';
import {
  AUTO_BUFFS_MAX,
  autoBuffPaused,
  autoBuffStatus,
  autoBuffWaiting,
  canPauseAutoBuff,
  setAutoBuffPause,
  tickAutoBuffs,
  toggleAutoBuff,
} from './systems/autoBuffs';
import { addItem, itemCount } from './systems/inventory';
import { INCENSE_ID } from '../data/soul';
import { SECLUSION_TERMS } from '../data/seclusion';

// Durendal, 2026-11-20: keep cultivation pills and talismans up while meditating, by themselves.

function game(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.state.created = true;
  g.state.action = { type: 'meditate' };
  return g;
}

const talisman = 'qi_gathering_talisman';
const pill = Object.values(ITEMS).find((i) => i.pill?.buff?.modifiers.some((m) => m.key === 'cultivationPct') && !i.pill.stability && !i.pill.book)!.id;

/** Two grades of one pill: different items, the same bonus. */
function twoGrades(): [string, string] {
  const byBuff = new Map<string, string[]>();
  for (const i of Object.values(ITEMS)) {
    if (!i.pill?.buff || i.pill.book || !i.baseId) continue;
    const list = byBuff.get(i.pill.buff.id) ?? [];
    list.push(i.id);
    byBuff.set(i.pill.buff.id, list);
  }
  const pair = [...byBuff.values()].find((l) => l.length >= 2)!;
  return [pair[0], pair[1]];
}

/** Clear the bonus so the next tick wants to take the item again. */
function runOut(g: Game): void {
  g.state.buffs = [];
}

describe('keeping a bonus up while meditating', () => {
  it('takes a marked talisman again when its bonus runs out, and only while meditating', () => {
    const g = game();
    const s = g.state;
    addItem(s, talisman, 3);
    expect(toggleAutoBuff(g, talisman)).toBe(true);
    tickAutoBuffs(g);
    expect(itemCount(s, talisman)).toBe(2);
    expect(autoBuffStatus(g, talisman).label).toBe('Buff active');
    tickAutoBuffs(g);
    // Its bonus is still up: nothing more taken.
    expect(itemCount(s, talisman)).toBe(2);
    runOut(g);
    s.action = { type: 'nurtureSoul' };
    tickAutoBuffs(g);
    expect(itemCount(s, talisman)).toBe(2);
    expect(autoBuffStatus(g, talisman).label).toBe('Waits for meditation');
    // A talisman builds no resistance, so it takes no cutoff.
    expect(canPauseAutoBuff(talisman)).toBe(false);
    expect(setAutoBuffPause(g, talisman, 30)).toBe(false);
  });

  it('never takes a pill past your toxicity limit', () => {
    const g = game();
    const s = g.state;
    addItem(s, pill, 5);
    toggleAutoBuff(g, pill);
    s.player.toxicity = toxicityThreshold(g.mods());
    tickAutoBuffs(g);
    expect(itemCount(s, pill)).toBe(5);
    expect(autoBuffWaiting(g, pill)).toMatch(/toxicity/i);
    expect(autoBuffStatus(g, pill).label).toBe('Toxicity too high');
    s.player.toxicity = 0;
    tickAutoBuffs(g);
    expect(itemCount(s, pill)).toBe(4);
  });

  it('keeps a profession bonus up while working a profession, not while meditating', () => {
    const g = game();
    const s = g.state;
    addItem(s, 'craft_treatise', 2);
    toggleAutoBuff(g, 'craft_treatise');
    tickAutoBuffs(g);
    expect(itemCount(s, 'craft_treatise')).toBe(2);
    expect(autoBuffStatus(g, 'craft_treatise').label).toBe('Waits for a profession');
    s.action = { type: 'skill', skillId: 'alchemy', recipeId: '' } as unknown as typeof s.action;
    tickAutoBuffs(g);
    expect(itemCount(s, 'craft_treatise')).toBe(1);
    expect(autoBuffStatus(g, 'craft_treatise').label).toBe('Buff active');
  });

  it('counts a seclusion sealed in for the soul as nurturing it, so kept-up incense is lit there', () => {
    const g = game();
    const s = g.state;
    s.soul.rank = 1;
    s.soul.stage = 0;
    s.soul.force = 0;
    addItem(s, INCENSE_ID, 2);
    expect(toggleAutoBuff(g, INCENSE_ID)).toBe(true);
    // Sealed in for qi: still waits for the soul.
    s.seclusion.termId = SECLUSION_TERMS[0].id;
    s.seclusion.focus = 'qi';
    expect(autoBuffStatus(g, INCENSE_ID).label).toBe('Waits for soul nurturing');
    s.seclusion.focus = 'soul';
    expect(autoBuffStatus(g, INCENSE_ID).label).toBe('Lit now');
    tickAutoBuffs(g);
    expect(s.soul.incense).toBe(true);
    expect(itemCount(s, INCENSE_ID)).toBe(1);
  });

  it('lights kept-up incense again as each stage of the soul begins (Juria)', () => {
    const g = game();
    const s = g.state;
    s.soul.rank = 1;
    s.soul.stage = 0;
    s.soul.force = 0;
    addItem(s, INCENSE_ID, 2);
    expect(toggleAutoBuff(g, INCENSE_ID)).toBe(true);
    tickAutoBuffs(g);
    expect(itemCount(s, INCENSE_ID)).toBe(2);
    expect(autoBuffStatus(g, INCENSE_ID).label).toBe('Waits for soul nurturing');
    s.action = { type: 'nurtureSoul' } as typeof s.action;
    tickAutoBuffs(g);
    expect(s.soul.incense).toBe(true);
    expect(itemCount(s, INCENSE_ID)).toBe(1);
    expect(autoBuffStatus(g, INCENSE_ID).label).toBe('Burning');
    tickAutoBuffs(g);
    expect(itemCount(s, INCENSE_ID)).toBe(1);
    // The stage ends: the stick burns out, and the next is lit.
    s.soul.incense = false;
    s.soul.stage = 1;
    tickAutoBuffs(g);
    expect(itemCount(s, INCENSE_ID)).toBe(0);
    s.soul.incense = false;
    expect(autoBuffStatus(g, INCENSE_ID).label).toBe('Out of stock');
  });

  it('says when one is out of stock', () => {
    const g = game();
    addItem(g.state, talisman, 1);
    toggleAutoBuff(g, talisman);
    tickAutoBuffs(g);
    runOut(g);
    expect(autoBuffStatus(g, talisman).label).toBe('Out of stock');
  });

  it(`keeps up to ${AUTO_BUFFS_MAX}, and nothing that gives no timed bonus`, () => {
    expect(AUTO_BUFFS_MAX).toBe(8);
    const g = game();
    expect(toggleAutoBuff(g, 'spirit_grass')).toBe(false);
    const buffs = Object.values(ITEMS).filter((i) => i.talisman?.buff).map((i) => i.id);
    expect(buffs.length).toBeGreaterThan(AUTO_BUFFS_MAX);
    for (const id of buffs.slice(0, AUTO_BUFFS_MAX)) expect(toggleAutoBuff(g, id)).toBe(true);
    expect(g.state.autoBuffs).toHaveLength(8);
    expect(toggleAutoBuff(g, buffs[AUTO_BUFFS_MAX])).toBe(false);
    // Unticking one frees its slot.
    expect(toggleAutoBuff(g, buffs[0])).toBe(true);
    expect(toggleAutoBuff(g, buffs[AUTO_BUFFS_MAX])).toBe(true);
  });

  it('keeps a pill up to the resistance cap as before when no cutoff is set', () => {
    const g = game();
    const s = g.state;
    addItem(s, pill, 40);
    toggleAutoBuff(g, pill);
    for (let i = 0; i < 30; i++) {
      s.player.toxicity = 0;
      runOut(g);
      tickAutoBuffs(g);
    }
    // Taken until the body stopped answering it (cap 90 at 6 a dose: 15 doses), never paused.
    expect(itemCount(s, pill)).toBe(40 - Math.ceil(90 / RESISTANCE_PER_DOSE));
    expect(autoBuffPaused(s, pill)).toBe(false);
    expect(autoBuffStatus(g, pill).label).toBe('Resistance at its limit');
    expect(s.autoBuffPause).toEqual({});
  });

  it('pauses a pill at its cutoff and resumes only at full potency', () => {
    const g = game();
    const s = g.state;
    addItem(s, pill, 20);
    toggleAutoBuff(g, pill);
    expect(setAutoBuffPause(g, pill, 30)).toBe(true);
    const doses = () => 20 - itemCount(s, pill);
    for (let i = 0; i < 10; i++) {
      s.player.toxicity = 0;
      runOut(g);
      tickAutoBuffs(g);
    }
    // 0, 6, 12, 18, 24 -> 30: five doses, then it stops.
    expect(doses()).toBe(5);
    expect(s.resistance.byPill[pill]).toBe(30);
    expect(s.autoBuffPause[pill].paused).toBe(true);
    expect(autoBuffStatus(g, pill).label).toBe('Recovering potency');
    // Resistance fading back under the cutoff does not resume it.
    s.resistance.byPill[pill] = 6;
    runOut(g);
    tickAutoBuffs(g);
    expect(doses()).toBe(5);
    expect(autoBuffStatus(g, pill).kind).toBe('paused');
    // At full potency (no resistance left) it is taken again.
    delete s.resistance.byPill[pill];
    runOut(g);
    tickAutoBuffs(g);
    expect(doses()).toBe(6);
    expect(s.autoBuffPause[pill].paused).toBe(false);
    // Clearing the cutoff keeps it up as before.
    expect(setAutoBuffPause(g, pill, null)).toBe(true);
    expect(s.autoBuffPause[pill]).toBeUndefined();
  });

  it('resumes through the calendar while away, as resistance fades', () => {
    const g = game();
    const s = g.state;
    addItem(s, pill, 20);
    toggleAutoBuff(g, pill);
    setAutoBuffPause(g, pill, 10);
    s.resistance.byPill[pill] = 12;
    tickAutoBuffs(g);
    expect(s.autoBuffPause[pill].paused).toBe(true);
    const before = itemCount(s, pill);
    // Twelve in-game days of meditation away: 12 resistance fades at 1.2 a day.
    g.simulate(12 * 240 + 60, 1, true);
    expect(s.resistance.byPill[pill] ?? 0).toBeGreaterThan(0);
    expect(itemCount(s, pill)).toBeLessThan(before);
  });

  it('keeps a pause through save and load', () => {
    const g = game();
    const s = g.state;
    addItem(s, pill, 5);
    toggleAutoBuff(g, pill);
    setAutoBuffPause(g, pill, 30);
    s.resistance.byPill[pill] = 30;
    tickAutoBuffs(g);
    s.resistance.byPill[pill] = 12;
    const loaded = deserialize(serialize(s));
    expect(loaded.autoBuffs).toEqual([pill]);
    expect(loaded.autoBuffPause[pill]).toEqual({ at: 30, paused: true });
    expect(autoBuffPaused(loaded, pill)).toBe(true);
    const g2 = new Game(loaded, 'test');
    g2.state.action = { type: 'meditate' };
    g2.state.buffs = [];
    tickAutoBuffs(g2);
    expect(itemCount(g2.state, pill)).toBe(5);
  });

  it('takes one grade only when two grades share a bonus, and the other when one pauses', () => {
    const [a, b] = twoGrades();
    expect(ITEMS[a].pill!.buff!.id).toBe(ITEMS[b].pill!.buff!.id);
    const g = game();
    const s = g.state;
    addItem(s, a, 5);
    addItem(s, b, 5);
    toggleAutoBuff(g, a);
    toggleAutoBuff(g, b);
    tickAutoBuffs(g);
    expect(itemCount(s, a) + itemCount(s, b)).toBe(9);
    expect(autoBuffStatus(g, b).label).toBe('Buff active');
    // The first grade paused: the second keeps the bonus up.
    setAutoBuffPause(g, a, 10);
    s.resistance.byPill[a] = 10;
    s.player.toxicity = 0;
    runOut(g);
    tickAutoBuffs(g);
    expect(itemCount(s, a)).toBe(4);
    expect(itemCount(s, b)).toBe(4);
  });

  it('starts with none marked in a save from before Keep up', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(5, 0)));
    delete raw.autoBuffs;
    delete raw.autoBuffPause;
    raw.version = 127;
    const up = upgradeRaw(raw);
    expect(up.autoBuffs).toEqual([]);
    expect(up.autoBuffPause).toEqual({});
  });

  it('keeps the selections of a version 138 save, with no cutoff', () => {
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(139);
    const raw = JSON.parse(JSON.stringify(createInitialState(5, 0)));
    raw.version = 138;
    raw.autoBuffs = [talisman, pill, 'craft_treatise', 'spirit_grass'];
    delete raw.autoBuffPause;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.autoBuffs).toEqual([talisman, pill, 'craft_treatise', 'spirit_grass']);
    expect(up.autoBuffPause).toEqual({});
  });
});
