import { describe, expect, it } from 'vitest';
import { Game } from './game';
import { breakdown, layersOf } from './modifiers';
import { upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION, type GameState } from './state';
import { CRIT_KNEE, critCounted, playerStats } from './stats';
import { gainSkillXp } from './systems/skills';
import { skillCatchUp } from './systems/memory';
import { effectiveLifespan, rebirthState, wisdomOfAge } from './systems/legacy';
import { LIFE_BURN_BY_ID } from '../data/lifespan';
import { RIVAL_COURT_RELATION } from '../data/companions';
import { effectiveInterval } from './systems/skills';
import { SKILL_ACTIONS } from '../data/skills';

// mrityunjay's report (2026-11-01): every bonus added into one pile, so a late +15% was worth 2%
// and a past life's perks almost nothing; crit past 100% was thrown away; and Muscle Memory's share
// of old XP left a level-80 craft to grind again every life.

function game(): Game {
  const g = new Game(createInitialState(3, 0), 'test');
  g.state.created = true;
  return g;
}

function buff(s: GameState, key: 'cultivationPct' | 'critChancePct' | 'lootChancePct', value: number) {
  s.buffs.push({ id: `test-${key}`, name: `Test ${key}`, kind: 'state', modifiers: [{ key, value }], remainingSec: 1e9 });
}

describe('bonuses from past lives and killer moves', () => {
  it('multiply the pile of every other bonus instead of joining it', () => {
    const g = game();
    const s = g.state;
    buff(s, 'cultivationPct', 600);
    g.invalidate();
    const pile = g.mods().cultivationPct;
    s.legacy.perks.cultivationMemory = 2;
    g.invalidate();
    const mods = g.mods();
    expect(mods.cultivationPct).toBeCloseTo((100 + pile) * 1.1 - 100);
    const { pile: shown, layers } = layersOf(mods, 'cultivationPct');
    expect(shown).toBeCloseTo(pile);
    expect(layers).toEqual([{ layer: 'pastLives', name: 'Past lives', pct: 10 }]);
  });

  it('say what each bonus really adds: a layer its own number, a bonus on a big pile less', () => {
    const g = game();
    const s = g.state;
    buff(s, 'cultivationPct', 600);
    s.legacy.perks.cultivationMemory = 3;
    g.invalidate();
    const rows = breakdown(s, 'cultivationPct');
    const perk = rows.find((r) => r.layer === 'pastLives')!;
    expect(perk.effect).toBeCloseTo(15);
    const big = rows.find((r) => r.source === 'Test cultivationPct')!;
    // Losing the +600% would cost most of the pile, so it is worth a good deal more than +600%.
    expect(big.effect!).toBeGreaterThan(100);
  });

  it('leave chances adding, so a chance cannot be multiplied past certainty', () => {
    const g = game();
    const s = g.state;
    buff(s, 'lootChancePct', 50);
    g.invalidate();
    const before = g.mods().lootChancePct;
    s.legacy.perks.lootMemory = 2;
    g.invalidate();
    expect(g.mods().lootChancePct).toBeCloseTo(before + 10);
  });
});

describe('crit chance past 100%', () => {
  it('goes into crit damage, a point of damage for each point over', () => {
    const g = game();
    buff(g.state, 'critChancePct', 155);
    g.invalidate();
    const stats = playerStats(g.state, g.mods());
    expect(stats.critChance).toBe(100);
    // 5 base + 155 = 160 raw, counted 80 + 80/2 = 120 (the knee at 80%, 2026-12-05): twenty over.
    expect(stats.critMult).toBeCloseTo(1.7);
  });

  it('counts whole to 80%, then each point half: 100% takes 120% raw (2026-12-05)', () => {
    const g = game();
    buff(g.state, 'critChancePct', CRIT_KNEE - 5);
    g.invalidate();
    expect(playerStats(g.state, g.mods()).critChance).toBe(CRIT_KNEE);
    g.state.buffs = [];
    buff(g.state, 'critChancePct', 115);
    g.invalidate();
    const stats = playerStats(g.state, g.mods());
    expect(stats.critChance).toBe(100);
    expect(stats.critMult).toBeCloseTo(1.5);
    expect(critCounted(100)).toBe(90);
  });

  it('changes nothing for crit chance under 100%', () => {
    const g = game();
    expect(playerStats(g.state, g.mods()).critMult).toBeCloseTo(1.5);
  });
});

describe('Muscle Memory and Dao Memory', () => {
  it('remember how far each skill and Dao got, the best of every life', () => {
    const g = game();
    const s = g.state;
    s.legacy.remembered.skills.mining = 50_000;
    s.skills.mining.xp = 10_000;
    s.skills.alchemy.xp = 20_000;
    s.daos.fire.level = 3;
    s.player.realm = 2;
    g.endLife();
    const next = rebirthState(g.state)!;
    expect(next.legacy.remembered.skills.mining).toBe(50_000);
    expect(next.legacy.remembered.skills.alchemy).toBe(20_000);
    expect(next.legacy.remembered.daos.fire).toBe(3);
    expect(next.skills.alchemy.xp).toBe(0);
  });

  it('hurry a skill back to where it was, and only that far', () => {
    const g = game();
    const s = g.state;
    s.legacy.remembered.skills.alchemy = 1_000;
    expect(skillCatchUp(s, 'alchemy')).toBe(1);
    s.legacy.perks.skillRetention = 6;
    expect(skillCatchUp(s, 'alchemy')).toBe(13);
    gainSkillXp(g, 'alchemy', 10);
    expect(s.skills.alchemy.xp).toBeCloseTo(130);
    s.skills.alchemy.xp = 1_000;
    gainSkillXp(g, 'alchemy', 10);
    expect(s.skills.alchemy.xp).toBeCloseTo(1_010);
  });

  it('start empty for a save from before they remembered', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    delete raw.legacy.remembered;
    raw.version = 85;
    const state = upgradeRaw(raw);
    expect(state.version).toBe(SAVE_VERSION);
    expect(Object.values(state.legacy.remembered.daos).every((level) => !level)).toBe(true);
    expect(Object.values(state.legacy.remembered.skills).every((xp) => !xp)).toBe(true);
  });
});

// mrityunjay again (2026-11-01): lifespan grew with every realm, and Long Life's and Ageless's years
// stopped meaning anything. Years now do something.
describe('a long life', () => {
  it('grows wiser with the real days it lasts, a point a rank every five days, to a ceiling', () => {
    const g = game();
    const s = g.state;
    s.legacy.perks.longLife = 2;
    s.player.livedSec = 20 * 86_400;
    g.invalidate();
    expect(wisdomOfAge(s).pct).toBeCloseTo(8);
    const { layers } = layersOf(g.mods(), 'skillXpPct');
    expect(layers.find((l) => l.layer === 'pastLives')?.pct).toBeCloseTo(8);
    s.player.livedSec = 400 * 86_400;
    expect(wisdomOfAge(s).pct).toBeCloseTo(30);
    s.legacy.perks.ageless = 1;
    expect(wisdomOfAge(s).pct).toBeCloseTo(50);
  });

  it('is not made wiser by burning years, which age the body and not the mind', () => {
    const g = game();
    const s = g.state;
    s.legacy.perks.longLife = 1;
    const before = s.player.livedSec;
    s.player.bornWorldSec -= 100 * 365 * 86_400;
    g.step(1);
    expect(s.player.livedSec - before).toBeLessThan(5);
  });

  it('lasts a quarter longer with Ageless, at every realm', () => {
    const g = game();
    const base = effectiveLifespan(g.state, g.mods());
    g.state.legacy.perks.ageless = 1;
    g.invalidate();
    expect(effectiveLifespan(g.state, g.mods())).toBeCloseTo(base * 1.25);
  });

  it('can be burned for an hour of work at twice the pace, whatever else speeds it', () => {
    const g = game();
    const s = g.state;
    const def = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'mining')!;
    buff(s, 'cultivationPct', 0);
    const plain = effectiveInterval(g, def);
    const burn = LIFE_BURN_BY_ID.burnCraft;
    s.buffs.push({ id: 'burnCraft', name: burn.buff.name, kind: 'state', modifiers: burn.buff.modifiers, remainingSec: burn.buff.durationSec });
    g.invalidate();
    expect(effectiveInterval(g, def)).toBeCloseTo(plain / 2);
  });
});

describe('a save from before days lived were counted', () => {
  it('takes them from the time since birth, at most what has passed online and away', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    delete raw.player.livedSec;
    raw.version = 87;
    raw.time.worldSec = 50 * 86_400;
    raw.time.onlineSec = 10 * 86_400;
    raw.time.offlineSec = 20 * 86_400;
    raw.player.bornWorldSec = 5 * 86_400;
    expect(upgradeRaw(raw).player.livedSec).toBe(30 * 86_400);
  });
});

describe('a rival vowed to you in a past life (Fish, with Lin Tian)', () => {
  it('comes back warm enough to court, not only with the affinity', () => {
    const g = game();
    const s = g.state;
    s.companions.partner = 'linTian';
    s.companions.met = ['linTian'];
    s.companions.bond = 1e9;
    s.player.realm = 2;
    g.endLife();
    const next = rebirthState(g.state)!;
    expect(next.companions.affinity.linTian).toBeGreaterThan(0);
    expect(next.rivals.linTian.relation).toBeGreaterThanOrEqual(RIVAL_COURT_RELATION);
  });

  it('is warmed on loading a save where it came back cold', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
    raw.version = 89;
    raw.legacy.lives = 1;
    raw.companions.affinity = { linTian: 66 };
    raw.rivals.linTian.relation = 5;
    expect(upgradeRaw(raw).rivals.linTian.relation).toBe(RIVAL_COURT_RELATION);
  });
});
