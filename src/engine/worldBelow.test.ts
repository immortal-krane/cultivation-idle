import { describe, expect, it } from 'vitest';
import { BEAST_BY_ID } from '../data/beasts';
import { MONSTERS, REGIONS, regionFloor } from '../data/combat';
import { ITEMS } from '../data/items';
import { REALMS } from '../data/realms';
import { readdirSync, readFileSync } from 'node:fs';
import { RACE_BY_ID, RACE_NUMBERS, RACES, raceExtras, raceOf, type RaceId } from '../data/races';
import { CARD_RACES } from '../data/profileCard';
import { computeTotals } from './modifiers';
import { BELOW_GATE_REGION, BELOW_OPENS, BELOW_SPECIES, DEMONIC_KARMA } from '../data/worldBelow';
import { Game } from './game';
import { collectSources } from './modifiers';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import { eggCheck } from './systems/beasts';
import { changeAffinity } from './systems/companions';
import { dayNightCultivation } from './systems/time';
import { belowBlocker } from './systems/worldBelow';
import { COMPANIONS } from '../data/companions';
import { xpForLevel } from './xp';

// The world below and the races (roadmap stage 12).

function born(race: RaceId, seed = 3): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({
    name: 'Born', gender: 'female',
    root: { grade: 'human', elements: [{ element: 'water', purity: 60 }, { element: 'wood', purity: 60 }, { element: 'fire', purity: 60 }] },
    physique: null, luck: 50, manual: 'basicBreathing', path: 'jian', race,
  });
  g.state.action = null;
  return g;
}

describe('the races', () => {
  it('give a strength and a cost each, the human none, so a save from before races is unchanged', () => {
    expect(RACE_BY_ID.human.modifiers).toEqual([]);
    for (const r of RACES.filter((x) => x.id !== 'human')) {
      // A race found in the world (stage 63) has a mechanic for its strength (systems/races.ts), not a number.
      if (!r.find) expect(r.modifiers.some((m) => m.value > 0), `${r.id} has a strength`).toBe(true);
      expect(r.modifiers.some((m) => m.value < 0), `${r.id} has a cost`).toBe(true);
    }
    expect(collectSources(born('human').state).some((x) => x.source.startsWith('Born'))).toBe(false);
    expect(collectSources(born('fox').state).some((x) => x.source === 'Born a fox spirit')).toBe(true);
  });

  it('start a demon low in karma and the divine high, and is human when nothing is said', () => {
    expect(born('demon').state.player.karma).toBe(RACE_BY_ID.demon.karma);
    expect(born('divine').state.player.karma).toBe(RACE_BY_ID.divine.karma);
    const g = new Game(createInitialState(2, 0), 'test');
    g.createCharacter({ name: 'Old', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' });
    expect(g.state.player.race).toBe('human');
  });

  it('quickens a demon’s cultivation in the dark, and only then', () => {
    const human = born('human');
    const demon = born('demon');
    const atSameHour = (sec: number) => {
      human.state.time.worldSec = demon.state.time.worldSec = sec;
      return dayNightCultivation(demon.state).pct - dayNightCultivation(human.state).pct;
    };
    const diffs = new Set(Array.from({ length: 48 }, (_, i) => atSameHour(i * 5)));
    expect([...diffs].sort()).toEqual([0, RACE_BY_ID.demon.nightCultivationPct]);
  });

  it('gives a fox spirit’s companions their warmth faster, and their coldness no faster', () => {
    const fox = born('fox');
    const man = born('human');
    const id = COMPANIONS[0].id;
    changeAffinity(fox, id, 10, false);
    changeAffinity(man, id, 10, false);
    expect(fox.state.companions.affinity[id]).toBeGreaterThan(man.state.companions.affinity[id]);
    changeAffinity(fox, id, -4, false);
    changeAffinity(man, id, -4, false);
    expect(fox.state.companions.affinity[id] - man.state.companions.affinity[id]).toBe(5);
  });

  it('is kept through a save, and an old save is human', () => {
    const g = born('divine');
    expect(deserialize(serialize(g.state)).player.race).toBe('divine');
    const old = JSON.parse(serialize(g.state));
    delete old.player.race;
    old.version = 72;
    expect(deserialize(JSON.stringify(old)).player.race).toBe('human');
  });
});

describe('the races, life to life', () => {
  it('a later life born as another race takes its karma and modifiers, and none of the last', () => {
    const g = born('demon');
    g.state.player.realm = 3;
    g.state.player.karma = -80;
    g.endLife();
    g.reincarnate();
    g.createCharacter({
      name: 'Again', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian', race: 'divine',
    });
    const s = deserialize(serialize(g.state));
    expect(raceOf(s).id).toBe('divine');
    expect(s.player.karma).toBe(RACE_BY_ID.divine.karma);
    const birth = collectSources(s).filter((x) => x.source.startsWith('Born'));
    expect(birth.map((x) => x.source)).toEqual(['Born divine']);
    // Each race modifier counted once: the totals hold exactly the race's own share.
    expect(computeTotals(s).tribulationResistPct).toBe(computeTotals(born_('human')).tribulationResistPct + 20);
    expect(computeTotals(s).bloodQiGainPct).toBe(computeTotals(born_('human')).bloodQiGainPct);
  });

  it('reads a race this version does not know as human, and saves it so', () => {
    const g = born('fox');
    const raw = JSON.parse(serialize(g.state));
    raw.player.race = 'toString';
    const s = deserialize(JSON.stringify(raw));
    expect(s.player.race).toBe('human');
    expect(raceOf({ player: { race: 'nobody' as RaceId } }).id).toBe('human');
  });

  it('says on the card only numbers the race really has', () => {
    for (const r of RACES) {
      // The found races' mechanics say their own numbers (data/races.ts, RACE_NUMBERS).
      const nums = Object.values(RACE_NUMBERS).flat() as number[];
      const mechanic = [
        100 - RACE_NUMBERS.ghostPillHeal * 100,
        ...nums,
        ...nums.map((n) => Math.round(n * 100)),
        // A full dragon pearl: its power times the share of maximum qi it holds.
        RACE_NUMBERS.dragonPower * RACE_NUMBERS.dragonCapPct,
      ];
      const real = new Set([...RACES.flatMap((x) => x.modifiers.map((m) => Math.abs(m.value))), r.nightCultivationPct, ...mechanic]);
      for (const m of r.firstHours.matchAll(/(\d+)%/g)) expect(real.has(Number(m[1])), `${r.id}: ${m[0]}`).toBe(true);
      expect(raceExtras(r).length).toBe([r.karma, r.nightCultivationPct, r.charm - 1].filter(Boolean).length);
    }
  });

  it('every race the game knows is one the server accepts (the race-content stage needs a migration first)', () => {
    const dir = 'supabase/migrations';
    const lists = readdirSync(dir).sort().flatMap((f) => [...readFileSync(`${dir}/${f}`, 'utf8').matchAll(/race\s+(?:not\s+)?in\s*\(([^)]*)\)/g)].map((m) => m[1]));
    expect(lists.length).toBeGreaterThan(0);
    const allowed = new Set(lists.at(-1)!.match(/'([a-z]+)'/g)!.map((q) => q.slice(1, -1)));
    expect(CARD_RACES).toEqual(RACES.map((r) => r.id));
    for (const r of RACES) expect(allowed.has(r.id), `${r.id} is refused by the server`).toBe(true);
  });
});

function born_(race: RaceId) {
  return born(race).state;
}

describe('the world below', () => {
  const below = REGIONS.filter((r) => r.below);

  it('runs from Core Formation to the immortal ranks, every region with its boss', () => {
    expect(below).toHaveLength(8);
    expect(Math.min(...below.map(regionFloor))).toBe(BELOW_OPENS);
    for (const r of below) {
      expect(r.monsters.every((id) => MONSTERS[id]), r.id).toBe(true);
      expect(r.monsters.filter((id) => MONSTERS[id].boss), r.id).toHaveLength(1);
    }
    expect(new Set(below.flatMap((r) => r.monsters)).size).toBe(below.flatMap((r) => r.monsters).length);
  });

  it('opens through the Ghost Gate: Core Formation, and the Blackwind Marsh found', () => {
    const g = born('human');
    const first = below[0];
    expect(belowBlocker(g.state, first)).toMatch(/Ghost Gate opens/);
    g.state.player.realm = BELOW_OPENS;
    g.state.map.visited = g.state.map.visited.filter((id) => id !== BELOW_GATE_REGION);
    expect(belowBlocker(g.state, first)).toMatch(/Blackwind Marsh/);
    g.state.map.visited.push(BELOW_GATE_REGION);
    expect(belowBlocker(g.state, first)).toBeNull();
    expect(belowBlocker(g.state, REGIONS.find((r) => !r.below)!)).toBeNull();
  });

  it('drops Nether Essence, and every one of its beasts’ eggs from one of its own creatures', () => {
    const ids = new Set(below.flatMap((r) => r.monsters));
    for (const id of ids) expect(MONSTERS[id].loot.some((l) => l.itemId === 'nether_essence'), id).toBe(true);
    expect(ITEMS.nether_essence).toBeTruthy();
    for (const b of BELOW_SPECIES) {
      expect(ids.has(b.eggSource!.monsterId), b.id).toBe(true);
      expect(MONSTERS[b.eggSource!.monsterId].loot.some((l) => l.itemId === b.eggItem), b.id).toBe(true);
      expect(ITEMS[b.eggItem], b.eggItem).toBeTruthy();
    }
  });

  it('has beasts only the right kind of cultivator can bind', () => {
    const tamer = (g: Game) => {
      g.state.player.realm = 10;
      g.state.skills.beastTaming.xp = xpForLevel(99);
      for (const b of BELOW_SPECIES) g.state.bank[b.eggItem] = 1;
      return g;
    };
    const human = tamer(born('human'));
    expect(eggCheck(human.state, 'egg_netherHound').ok).toBe(true);
    expect(eggCheck(human.state, 'egg_bloodJiao').reason).toMatch(/demonic/);
    expect(eggCheck(human.state, 'egg_yinYangKoi').reason).toMatch(/heavenly/);
    expect(eggCheck(human.state, 'egg_baize').reason).toMatch(/divine/);
    // Deep enough demonic karma will do for a jiao, whatever the race.
    human.state.player.karma = DEMONIC_KARMA;
    expect(eggCheck(human.state, 'egg_bloodJiao').ok).toBe(true);
    expect(eggCheck(tamer(born('demon')).state, 'egg_bloodJiao').ok).toBe(true);
    expect(eggCheck(tamer(born('divine')).state, 'egg_baize').ok).toBe(true);
    const heavenly = tamer(born('human'));
    heavenly.state.player.root = { grade: 'heavenly', elements: [{ element: 'water', purity: 90 }] };
    expect(eggCheck(heavenly.state, 'egg_yinYangKoi').ok).toBe(true);
    expect(BEAST_BY_ID.netherHound.bindableBy).toBeUndefined();
  });
});

describe('every creature', () => {
  it('stands at a stage its realm has, so its card names one', () => {
    for (const m of Object.values(MONSTERS)) expect(m.stage, m.id).toBeLessThan(REALMS[m.realm].stageNames.length);
  });
});
