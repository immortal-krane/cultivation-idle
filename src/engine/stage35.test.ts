import { describe, expect, it } from 'vitest';
import { MONSTERS, REGIONS, TECHNIQUE_LIST } from '../data/combat';
import { newSimGame } from './balance/sim';
import { serialize, upgradeRaw } from './save';
import { playerStats } from './stats';
import { newCombatState, ruleAllows, techniqueReady } from './systems/combat';
import { daoLevelsOpen } from './systems/dao';

// Stage 35 of the roadmap, release 1: rules for your arts, and why a fight was lost.

const anyArt = TECHNIQUE_LIST.find((t) => t.path === 'jian')!;
const boss = Object.values(MONSTERS).find((m) => m.boss)!;
const plain = Object.values(MONSTERS).find((m) => !m.boss)!;

describe('rules for your arts', () => {
  it('a heal set to whenever ready is cast at full vitality', () => {
    const heal = TECHNIQUE_LIST.find((t) => t.id === 'art_white_crane')!;
    const g = newSimGame(3);
    const s = g.state;
    const stats = playerStats(s, g.mods());
    s.combat = newCombatState(plain.id);
    s.player.hp = stats.maxHp;
    s.player.qi = 1e9;
    expect(techniqueReady(g, heal, stats)).toBe(false); // default: waits until hurt
    g.setArtRule(heal.id, { when: 'always' });
    expect(techniqueReady(g, heal, stats)).toBe(true);
  });

  it('no rule, or always, is cast whenever ready', () => {
    const g = newSimGame(3);
    const stats = playerStats(g.state, g.mods());
    expect(ruleAllows(g.state, anyArt, stats)).toBe(true);
    g.setArtRule(anyArt.id, { when: 'always' });
    expect(g.state.player.artRules[anyArt.id]).toBeUndefined();
  });

  it('below a vitality, with qi above a level, and against bosses only', () => {
    const g = newSimGame(3);
    const s = g.state;
    const stats = playerStats(s, g.mods());
    s.combat = newCombatState(plain.id);
    g.setArtRule(anyArt.id, { when: 'hpBelow', value: 50 });
    s.player.hp = stats.maxHp;
    expect(ruleAllows(s, anyArt, stats)).toBe(false);
    s.player.hp = stats.maxHp * 0.4;
    expect(ruleAllows(s, anyArt, stats)).toBe(true);

    g.setArtRule(anyArt.id, { when: 'qiAbove', value: 60 });
    s.player.qi = stats.maxQi * 0.5;
    expect(ruleAllows(s, anyArt, stats)).toBe(false);
    s.player.qi = stats.maxQi * 0.7;
    expect(ruleAllows(s, anyArt, stats)).toBe(true);

    g.setArtRule(anyArt.id, { when: 'bosses' });
    expect(ruleAllows(s, anyArt, stats)).toBe(false);
    s.combat = newCombatState(boss.id);
    expect(ruleAllows(s, anyArt, stats)).toBe(true);
  });

  it('waits for the path\'s stacks', () => {
    const g = newSimGame(3);
    const s = g.state;
    const stats = playerStats(s, g.mods());
    s.combat = newCombatState(plain.id);
    g.setArtRule(anyArt.id, { when: 'stacks', value: 4 });
    s.combat.resource = 3;
    expect(ruleAllows(s, anyArt, stats)).toBe(false);
    s.combat.resource = 4;
    expect(ruleAllows(s, anyArt, stats)).toBe(true);
  });
});

describe('why a fight was lost', () => {
  it('a lost fight leaves a report with what would help, until it is put away', () => {
    const g = newSimGame(3);
    const s = g.state;
    // A beginner against the strongest beast of a far later land.
    const region = [...REGIONS].reverse().find((r) => !r.below && r.monsters.length)!;
    const foe = region.monsters[region.monsters.length - 1];
    s.action = { type: 'combat', regionId: region.id, monsterId: foe };
    s.combat = newCombatState(foe);
    for (let i = 0; i < 2000 && !s.lastDefeat; i++) g.simulate(0.5, 0.5);
    const r = s.lastDefeat!;
    expect(r).toBeTruthy();
    expect(r.monsterId).toBe(foe);
    expect(r.foeLeft).toBeGreaterThan(0.5);
    expect(r.tips.length).toBeGreaterThan(0);
    expect(r.tips.join(' ')).toMatch(/strength|too light/);
    g.dismissDefeat();
    expect(s.lastDefeat).toBeNull();
  });

  it('a lost lord names the Dao levels still open to the realm (idle audit, Phase 3 row 3)', () => {
    const g = newSimGame(3);
    const s = g.state;
    s.player.realm = 3;
    const region = [...REGIONS].reverse().find((r) => !r.below && r.monsters.some((id) => MONSTERS[id]?.boss))!;
    const lord = region.monsters.find((id) => MONSTERS[id]?.boss)!;
    s.action = { type: 'combat', regionId: region.id, monsterId: lord };
    s.combat = newCombatState(lord);
    for (let i = 0; i < 4000 && !s.lastDefeat; i++) g.simulate(0.5, 0.5);
    const open = daoLevelsOpen(s);
    expect(open.levels).toBeGreaterThan(0);
    expect(s.lastDefeat!.tips.join(' ')).toContain(`${open.daos} of your Daos can still climb in this realm, ${open.levels} levels in all`);
  });
});

describe('a save from before', () => {
  it('gains art rules and no defeat report', () => {
    const raw = JSON.parse(serialize(newSimGame(3).state));
    raw.version = 106;
    delete raw.player.artRules;
    delete raw.lastDefeat;
    const s = upgradeRaw(raw);
    expect(s.player.artRules).toEqual({});
    expect(s.lastDefeat).toBeNull();
  });
});
