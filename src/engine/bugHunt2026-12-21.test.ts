import { describe, expect, it } from 'vitest';
import { BLOODLINES, INHERITANCES } from '../data/bodyRoad';
import { MONSTERS, TECHNIQUES } from '../data/combat';
import { ABILITY_LEVEL } from '../data/daoAbilities';
import { ITEMS } from '../data/items';
import { SECRET_REALMS } from '../data/secretRealms';
import { DUNGEONS } from '../data/dungeons';
import { newSimGame } from './balance/sim';
import type { Game } from './game';
import { addGifts } from './systems/bodyRoad';
import { killSpoils } from './systems/combat';
import { abilityFromBirth } from './systems/daoAbilities';
import { markable } from './systems/fortuneMarks';
import { endLife, rebirthState } from './systems/legacy';
import { enterSecretRealm, realmSchedule } from './systems/secretRealm';
import { joinSect } from './systems/sect';
import { sitForce } from './systems/soul';
import { SOUL_STAGES, stageForce } from '../data/soul';

// The bug hunt of 2026-12-21: each fault as it was found, on a disposable character.

const HOUR = 3_600_000;
const first = DUNGEONS[0];

function strong(seed = 7): Game {
  const g = newSimGame(seed);
  g.state.player.realm = 6;
  g.state.spiritStones = 1e9;
  g.state.player.hp = 1e12;
  g.invalidate();
  return g;
}

function seal(g: Game): void {
  g.state.seclusion.termId = 'month';
}

describe('time away and sealed doors', () => {
  it('a perilous mission whose work was done in time is not failed by coming back late', () => {
    const g = strong();
    expect(joinSect(g, 'hundredPills')).toBe(true);
    const s = g.state;
    const m = { ...s.sect.missions[0], type: 'cultivate' as const, stat: 'qiCultivated', base: s.stats.qiCultivated ?? 0, qty: 1, perilous: true, deadline: s.lastUpdate + 2 * HOUR };
    s.sect.missions = [m];
    s.action = { type: 'meditate' };
    g.catchUp(s.lastUpdate + 3 * HOUR);
    expect(s.sect.missions.some((x) => x.uid === m.uid)).toBe(true);
    expect(s.buffs.some((b) => b.id === 'perilFailed')).toBe(false);
  });

  it('a perilous mission left undone still fails while you are away', () => {
    const g = strong();
    joinSect(g, 'hundredPills');
    const s = g.state;
    const m = { ...s.sect.missions[0], type: 'cultivate' as const, stat: 'neverCounted', base: 0, qty: 1, perilous: true, deadline: s.lastUpdate + 2 * HOUR };
    s.sect.missions = [m];
    g.catchUp(s.lastUpdate + 3 * HOUR);
    expect(s.sect.missions.some((x) => x.uid === m.uid)).toBe(false);
  });

  it('a dungeon cannot be entered, or paid for, from behind the sealed door', () => {
    const g = strong();
    seal(g);
    const stones = g.state.spiritStones;
    g.startDungeon(first.id, 1);
    expect(g.state.spiritStones).toBe(stones);
    expect(g.state.action?.type).not.toBe('dungeon');
  });

  it('no Dao is contemplated from behind the sealed door', () => {
    const g = strong();
    seal(g);
    g.contemplate('sword');
    expect(g.state.action?.type).not.toBe('contemplate');
  });
});

describe('what is paid for is kept', () => {
  it('entering a secret realm keeps your place in the dungeon you left', () => {
    const g = strong();
    g.startDungeon(first.id, 1);
    expect(g.state.action?.type).toBe('dungeon');
    // The first realm and hour that would have you.
    let entered = false;
    for (const def of SECRET_REALMS) {
      for (let h = 0; h < 72 && !entered; h++) {
        const now = 1_700_000_000_000 + h * HOUR;
        if (!realmSchedule(def, now).open) continue;
        g.state.player.realm = def.minRealm;
        entered = enterSecretRealm(g, def.id, now);
      }
      if (entered) break;
    }
    expect(entered).toBe(true);
    expect(g.state.dungeonRecords[first.id].paused).toMatchObject({ index: 0 });
  });

  it('a soul at its peak burns no Soul Essence', () => {
    const g = strong();
    const s = g.state;
    s.soul.rank = 3;
    s.soul.stage = SOUL_STAGES.length - 1;
    s.soul.force = stageForce(3);
    const bank = { ...s.bank };
    expect(sitForce(g, 1e6)).toBe(0);
    expect(s.bank).toEqual(bank);
    s.soul.force = 0;
    expect(sitForce(g, 60)).toBeGreaterThan(0);
  });

  it('changing a queued dungeon changes the runs already under way', () => {
    const g = strong();
    g.queueDungeon(first.id, 10);
    g.runQueue();
    expect(g.state.action).toMatchObject({ type: 'dungeon', runs: 9 });
    g.editQueued(0, { qty: 2 });
    expect(g.state.action).toMatchObject({ type: 'dungeon', runs: 1 });
    g.editQueued(0, { qty: 5 });
    expect(g.state.action).toMatchObject({ type: 'dungeon', runs: 4 });
  });

  it('rebirth keeps your place on the ranking, your story and your status line', () => {
    const g = strong();
    g.setBio('Raised by wolves, mostly.');
    g.state.player.profileStatus = 2;
    g.state.online.ranked = true;
    endLife(g, 'voluntary');
    const next = rebirthState(g.state)!;
    expect(next.online.ranked).toBe(true);
    expect(next.player).toMatchObject({ bio: 'Raised by wolves, mostly.', profileStatus: 2 });
  });
});

describe('perks and gifts do what they say', () => {
  it('Enlightened Soul holds The Wheel and Where Roads Begin from birth, outside the slots', () => {
    const g = newSimGame(3);
    const s = g.state;
    for (const id of ['samsara', 'origin'] as const) {
      s.legacy.remembered = { ...s.legacy.remembered, daos: { [id]: ABILITY_LEVEL } };
      delete s.legacy.perks.enlightenedSoul;
      expect(abilityFromBirth(s, id)).toBe(0);
      s.legacy.perks.enlightenedSoul = 1;
      expect(abilityFromBirth(s, id)).toBeGreaterThan(0);
    }
  });

  it('the Hunter’s List follows you to the beast you go hunting', () => {
    const g = newSimGame(42);
    const s = g.state;
    s.legacy.perks.huntersList = 1;
    g.invalidate();
    const [a, b] = Object.values(MONSTERS).filter((m) => !m.boss && m.loot.some((l) => markable(m, l) && l.chance <= 0.1));
    const hunt = (id: string) => (s.action = { type: 'combat', regionId: 'x', monsterId: id });
    hunt(a.id);
    killSpoils(g, a);
    expect(s.legacy.carry!.life.hunt!.monsterId).toBe(a.id);
    hunt(b.id);
    killSpoils(g, b);
    expect(s.legacy.carry!.life.hunt!.monsterId).toBe(b.id);
  });

  it('of two once-a-trial recoveries the better one counts, whichever came first', () => {
    const taotie = BLOODLINES.find((b) => b.id === 'taotie')!;
    const both = { below: 0.3, share: 0.15 };
    expect(addGifts(taotie.traitGifts, taotie.awakenedGifts).second).toEqual(both);
    expect(addGifts(taotie.awakenedGifts, taotie.traitGifts).second).toEqual(both);
    const wind = INHERITANCES.find((d) => d.id === 'secondWind')!;
    expect(addGifts(addGifts(wind.gifts, taotie.traitGifts), taotie.awakenedGifts).second).toEqual(both);
  });
});

describe('numbers a card shows', () => {
  it('no technique or item prints a raw machine number', () => {
    const raw = [...Object.values(TECHNIQUES), ...Object.values(ITEMS)].filter((x) => /\de\+|\d\.\d{4,}|\d{7,}/.test(x.description));
    expect(raw.map((x) => `${x.id}: ${x.description}`)).toEqual([]);
  });
});
