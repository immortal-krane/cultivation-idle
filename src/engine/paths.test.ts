import { describe, expect, it } from 'vitest';
import { PATHS, TECHNIQUE_LIST, TECHNIQUE_SLOTS } from '../data/combat';
import type { PathId } from '../data/types';
import { Game } from './game';
import { playerStats } from './stats';
import { createInitialState } from './state';

// Every path, measured rather than assumed. Three separate bugs have now been found by counting
// what actually came out in a fight — Quan casting nothing with a sword in hand, Soul's execution
// never affording itself, Formation's two best arrays never firing — and in every case the types
// checked, the tests passed and the screen said "Ready".

/** A cultivator of `path`, at a realm where the whole kit is unlocked, belt full, supplies in. */
const ALL = Object.keys(PATHS) as PathId[];

function adept(path: PathId, seed = 3) {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({
    name: 'T', gender: 'male',
    // A water root: its gift (insight, calmer qi) is not a combat stat, so no path is favoured by the root.
    root: { grade: 'human', elements: [{ element: 'water', purity: 60 }] },
    physique: null, luck: 50, manual: 'azureWoodScripture', path: 'quan',
  });
  g.state.player.activePath = path;
  g.state.player.realm = 2;
  g.state.paths[path] = { xp: 5_000_000 };
  g.state.equipment.weapon = PATHS[path].starterWeapon ?? null;
  // Formation spends crafted flags. Running out is a supply problem, not a balance one, and this
  // test is about whether the technique can ever fire at all.
  g.state.bank.array_flag = 100_000;
  g.state.bank.jade_array_flag = 100_000;
  // And the bow looses forged arrows (roadmap stage 41), the same kind of supply.
  g.state.bank.bamboo_arrow = 100_000;
  g.state.bank.wooden_parts = 100_000;
  g.state.bank.xuan_sheet = 100_000;
  g.state.bank.pine_soot_inkstick = 100_000;
  const own = TECHNIQUE_LIST.filter((t) => t.path === path);
  for (const t of own) if (!g.state.player.learnedTechniques.includes(t.id)) g.state.player.learnedTechniques.push(t.id);
  g.invalidate();
  for (let i = 0; i < TECHNIQUE_SLOTS; i++) g.setLoadoutSlot(i, null);
  own.slice(0, TECHNIQUE_SLOTS).forEach((t, i) => g.setLoadoutSlot(i, t.id));
  return g;
}

/** One long fight against something that will not fall over, healing as a player with pills would. */
function bossFight(g: Game, seconds: number) {
  // Raising the realm inflates maxHp but not hp, and startCombat refuses below 10% vitality.
  g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
  g.startCombat('blackwindMarsh', 'blackwaterCrocKing');
  expect(g.state.combat, 'the fight never started').not.toBeNull();
  for (let i = 0; i < seconds; i++) {
    g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
    g.simulate(1, 0.25);
  }
}

describe('every path can actually use what it equips', () => {
  it('each damaging technique on the belt lands at least once in a four-minute fight', () => {
    // Heals and situational buffs are allowed not to fire — a heal should not go off at full
    // health. Anything that deals damage has no such excuse.
    for (const path of ALL) {
      const g = adept(path);
      const belt = g.state.player.loadout.filter(Boolean) as string[];
      expect(belt.length, `${path} could not fill a belt`).toBeGreaterThan(0);
      bossFight(g, 240);
      for (const id of belt) {
        const t = TECHNIQUE_LIST.find((x) => x.id === id)!;
        if (!t.damageMult && !t.dot && !t.detonatePerStack) continue;
        expect(g.state.techniqueMastery[id] ?? 0, `${path}: ${id} never fired in four minutes`).toBeGreaterThan(0);
      }
    }
    // A long simulation: past the 5 s default when the machine is busy.
  }, 20_000);

  it('no path is starved of its own resource by its own cheaper techniques', () => {
    // Formation has exactly four arrays and exactly four belt slots, so the player cannot leave the
    // cheap ones off to save charges for the expensive ones. If income cannot carry the whole set,
    // the top of the path is unreachable by construction.
    for (const path of ALL) {
      const def = PATHS[path];
      const own = TECHNIQUE_LIST.filter((t) => t.path === path).slice(0, TECHNIQUE_SLOTS);
      const demand = own.reduce((sum, t) => {
        if (typeof t.resourceCost !== 'number') return sum; // an "all" finisher is a dump, not a drain
        if (t.healPctMaxHp && !t.damageMult) return sum; // a heal only fires when hurt, so it is not steady demand
        return sum + (t.resourceCost / t.cooldownSec) * 60;
      }, 0);
      if (demand === 0) continue;
      const income = (def.resourceRegenPerSec ?? 0) * 60 + (def.basicGain ?? 0) * 20;
      expect(income, `${path} wants ${demand.toFixed(1)} resource a minute and earns ${income.toFixed(1)}`).toBeGreaterThan(demand * 0.8);
    }
  });
});


describe('no path runs away with a fight', () => {
  const SEEDS = [3, 11, 29, 47, 83, 101, 157, 199, 233, 271, 313, 359];
  const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

  /** One long fight, healing as a player with pills would, reported as damage dealt. */
  function damage(path: PathId, seed: number, monster: string, secs: number) {
    const g = adept(path, seed);
    g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
    g.startCombat('blackwindMarsh', monster);
    for (let i = 0; i < secs; i++) {
      if (!g.state.combat) {
        g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
        g.startCombat('blackwindMarsh', monster);
      }
      g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
      g.simulate(1, 0.25);
    }
    return g.state.stats.damageDealt ?? 0;
  }

  it('the best boss path does not lead the second by more than a tenth', () => {
    // One seed is not a measurement: across twelve, the same build swings by 15%, and an earlier
    // pass tuned a value up and down on differences that were pure noise. Medians, or nothing.
    //
    // Formation used to sit 11% clear of Poison here, which is Poison's own speciality. It is now
    // level with it, and pays roughly eleven hundred array flags an hour for the privilege.
    const ranked = ALL.map((path) => ({ path, dmg: median(SEEDS.map((s) => damage(path, s, 'blackwaterCrocKing', 240))) }))
      .sort((a, b) => b.dmg - a.dmg);
    const [first, second] = ranked;
    const lead = first.dmg / second.dmg;
    expect(lead, `${first.path} leads ${second.path} — ${JSON.stringify(ranked.map((r) => `${r.path}:${Math.round(r.dmg)}`))}`).toBeLessThan(1.1);
    // Eleven paths, twelve seeds, four minutes of fight each: about two seconds alone, and past the
    // default five beside the other sixty-nine files, where it timed out twice on a busy machine.
  }, 20_000);
});
