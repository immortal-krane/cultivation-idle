import { describe, expect, it } from 'vitest';
import { MONSTERS, PATHS, TECHNIQUE_LIST, TECHNIQUES } from '../data/combat';
import { BREAK_WINDOW_SEC, COMBO_TIER, MARK_SEC, OPENED_SEC, REACTIONS, SURGE_COOLDOWN_SEC, SURGES } from '../data/moments';
import { REALMS } from '../data/realms';
import { roleOf } from '../data/techniqueRole';
import { gearUp, newSimGame } from './balance/sim';
import type { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { newCombatState, ruleAllows, tickCombat } from './systems/combat';
import { endLife, rebirthState } from './systems/legacy';
import { breakBlow, comboFor, fightRead, noteSetup, openGuard, takeSurge, throughOpenGuard, tickRead, touchElement } from './systems/moments';
import { playerStats } from './stats';

// Fights that read the moment (roadmap stage 61, Release 1).

const REALM = 4;

/** A geared cultivator facing the strongest lord of their realm. */
function inFight(path: 'jian' | 'spell' = 'jian', manual?: string): Game {
  const g = newSimGame(11, undefined, manual, path === 'spell' ? 'jian' : path);
  const s = g.state;
  s.player.realm = REALM;
  s.player.stage = REALMS[REALM].stageNames.length - 1;
  gearUp(g, REALM);
  s.player.activePath = path;
  const lord = Object.values(MONSTERS).filter((m) => m.realm === REALM && m.boss).sort((a, b) => b.hp - a.hp)[0];
  s.action = { type: 'combat', regionId: 'x', monsterId: lord.id } as never;
  s.combat = newCombatState(lord.id);
  return g;
}

const art = (path: string, pick: (t: (typeof TECHNIQUE_LIST)[number]) => boolean) => TECHNIQUE_LIST.find((t) => t.path === path && pick(t))!;

describe('elements that linger', () => {
  it('an element leaves its mark, and the one that overcomes it reacts with it', () => {
    const g = inFight();
    const c = g.state.combat!;
    expect(touchElement(g, 'water', 100, 'art', MARK_SEC, 'a').reaction).toBeNull();
    expect(fightRead(c).mark?.el).toBe('water');
    const out = touchElement(g, 'earth', 100, 'art', MARK_SEC, 'b');
    expect(out.reaction?.id).toBe('dammed');
    expect(c.enemyStunSec).toBeGreaterThanOrEqual(1);
    expect(fightRead(c).mark).toBeNull();
    // Found once, named in the Chronicle, and kept.
    expect(g.state.fights.reactions).toContain('dammed');
    expect(g.state.log.some((l) => l.text.includes('Dammed'))).toBe(true);
  });

  it('a burst adds a share of the blow, and a mark wears off', () => {
    const g = inFight();
    touchElement(g, 'wood', 100, 'art');
    expect(touchElement(g, 'metal', 100, 'art').burst).toBeCloseTo(100 * REACTIONS.find((x) => x.id === 'felled')!.value);
    touchElement(g, 'fire', 0, 'art');
    tickRead(g.state.combat!, MARK_SEC + 0.1);
    expect(fightRead(g.state.combat!).mark).toBeNull();
  });

  it('the mark beneath the newest is held over, and a later element can react with it', () => {
    const g = inFight();
    touchElement(g, 'fire', 0, 'art');
    touchElement(g, 'metal', 0, 'art');
    expect(touchElement(g, 'water', 0, 'art').reaction?.id).toBe('steam');
    expect(fightRead(g.state.combat!).mark?.el).toBe('metal');
  });

  it('a Dao never washes out a mark an art left, but can react with it', () => {
    const g = inFight();
    const c = g.state.combat!;
    touchElement(g, 'metal', 0, 'art');
    touchElement(g, 'water', 0, 'dao');
    expect(fightRead(c).mark?.el).toBe('metal');
    expect(touchElement(g, 'fire', 0, 'dao').reaction?.id).toBe('molten');
    expect(c.effects.shredSec).toBeGreaterThan(0);
  });

  it('a spell cultivator casting along the overcoming cycle sets off reactions in a real fight', () => {
    const g = inFight('spell');
    const s = g.state;
    const water = art('spell', (t) => !t.innate && t.element === 'water' && !!t.damageMult && !t.resourceCost && !t.chainDamagePerLink);
    const earth = art('spell', (t) => !t.innate && t.element === 'earth' && !!t.damageMult && !t.resourceCost && !t.chainDamagePerLink);
    s.player.learnedTechniques.push(water.id, earth.id);
    s.player.loadout = [water.id, earth.id, null, null];
    for (let i = 0; i < 600 && s.combat && (s.stats.reactions ?? 0) === 0; i++) {
      s.player.qi = playerStats(s, g.mods()).maxQi;
      s.player.hp = playerStats(s, g.mods()).maxHp;
      tickCombat(g, 0.25);
    }
    expect(s.stats.reactions ?? 0).toBeGreaterThan(0);
  });
});

describe('named combos', () => {
  const control = () => TECHNIQUE_LIST.find((t) => roleOf(t) === 'control' && TECHNIQUE_LIST.some((u) => u.path === t.path && roleOf(u) === 'finisher'))!;
  const finisher = (path: string) => TECHNIQUE_LIST.find((t) => t.path === path && roleOf(t) === 'finisher')!;

  it('a setup then a payoff within the window, both at Major Success, is a combo found once and kept', () => {
    const g = inFight();
    const c = g.state.combat!;
    const a = control();
    const b = finisher(a.path);
    noteSetup(c, a);
    expect(comboFor(g, b, () => COMBO_TIER - 1)).toBeNull();
    noteSetup(c, a);
    const combo = comboFor(g, b, () => COMBO_TIER)!;
    expect(combo.name).toMatch(/\w+ \w+ \w+/);
    expect(g.state.fights.combos).toEqual([combo.id]);
    // Found, Minor Success is enough.
    noteSetup(c, a);
    expect(comboFor(g, b, () => 1)?.id).toBe(combo.id);
    // Too late, and it is no combo.
    noteSetup(c, a);
    fightRead(c).clock += 10;
    expect(comboFor(g, b, () => COMBO_TIER)).toBeNull();
  });

  it('reactions and combos found are kept for the next life, and the art cast most at bosses is remembered', () => {
    const g = inFight();
    g.state.fights = { reactions: ['steam'], combos: ['a>b'], bossCasts: { fireBolt: 3, earthSpike: 5 }, favourite: null };
    endLife(g, 'voluntary');
    expect(rebirthState(g.state)!.fights).toEqual({ reactions: ['steam'], combos: ['a>b'], bossCasts: {}, favourite: 'earthSpike' });
  });
});

describe('surges', () => {
  it('every path surges when its resource is full, once in a while', () => {
    for (const path of Object.values(PATHS)) expect(SURGES[path.resource], path.id).toBeDefined();
    const g = inFight();
    const c = g.state.combat!;
    const strike = art('jian', (t) => !!t.damageMult);
    expect(takeSurge(c, strike, false)).toBeNull();
    expect(takeSurge(c, strike, true)?.kind).toBe('pierce');
    expect(takeSurge(c, strike, true)).toBeNull();
    c.cooldowns.surge = 0;
    expect(SURGE_COOLDOWN_SEC).toBeGreaterThan(0);
    const buff = art('jian', (t) => !t.damageMult);
    expect(takeSurge(c, buff, true)).toBeNull();
  });
});

describe('jobs', () => {
  it('a breaker in the wind-up breaks the blow; out of it, nothing', () => {
    const g = inFight();
    const c = g.state.combat!;
    const m = MONSTERS[c.monsterId];
    const breaker = TECHNIQUE_LIST.find((t) => roleOf(t) === 'control')!;
    c.enemyAttackTimer = BREAK_WINDOW_SEC + 1;
    expect(breakBlow(g, breaker)).toBe(false);
    c.enemyAttackTimer = BREAK_WINDOW_SEC / 2;
    expect(ruleAllows(g.state, breaker, playerStats(g.state, g.mods()))).toBe(true);
    g.state.player.artRules = { [breaker.id]: { when: 'windup' } };
    expect(ruleAllows(g.state, breaker, playerStats(g.state, g.mods()))).toBe(true);
    expect(breakBlow(g, breaker)).toBe(true);
    expect(c.enemyAttackTimer).toBe(m.attackIntervalSec);
    expect(ruleAllows(g.state, breaker, playerStats(g.state, g.mods()))).toBe(false);
  });

  it('a waiter opens the guard for one finisher', () => {
    const g = inFight();
    const c = g.state.combat!;
    const waiter = TECHNIQUE_LIST.find((t) => roleOf(t) === 'weaken')!;
    const fin = TECHNIQUE_LIST.find((t) => roleOf(t) === 'finisher')!;
    openGuard(c, waiter);
    expect(fightRead(c).opened).toBe(OPENED_SEC);
    expect(throughOpenGuard(c, fin)).toBe(true);
    expect(throughOpenGuard(c, fin)).toBe(false);
  });
});

describe('fights that read the moment: saves and the stream', () => {
  it('an older save has found nothing yet', () => {
    const raw = JSON.parse(JSON.stringify(createInitialState(1, 0))) as Record<string, unknown>;
    delete raw.fights;
    raw.version = 152;
    expect((upgradeRaw(raw as never) as { fights: unknown }).fights).toEqual({ reactions: [], combos: [], bossCasts: {}, favourite: null });
  });

  it('every art in the game is read the same way it was: its role decides its job', () => {
    for (const t of Object.values(TECHNIQUES)) expect(['strike', 'flurry', 'finisher', 'control', 'weaken', 'affliction', 'stance', 'guard', 'mend']).toContain(roleOf(t));
  });
});
