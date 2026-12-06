import { describe, expect, it } from 'vitest';
import { DISCIPLE_TIER_SEC, KINDNESS_AGAIN_SEC, KINDNESS_ID, VERSE_CAP, VERSE_SHARE } from '../data/carry';
import { habitOf, SHELL_EVERY_SEC } from '../data/bossHabits';
import { MONSTERS, REGIONS } from '../data/combat';
import { PERK_BY_ID } from '../data/legacy';
import { ALL_DAO_ORDER, daoOpen } from '../data/daos';
import { LOST_RECIPES } from '../data/roads';
import { newSimGame } from './balance/sim';
import type { Game } from './game';
import { commandBlocker } from './rankedAscent';
import { serialize, upgradeRaw } from './save';
import { playerStats } from './stats';
import type { PersonalDiscipleState } from './state';
import { carryChoose, nextCarry } from './systems/carry';
import { discipleBlocker, visitDisciple } from './systems/carryVisits';
import { killExperience } from './systems/combat';
import { failBreakthrough } from './systems/cultivation';
import { gainInsight, highestOpenDaoPick } from './systems/dao';
import { endLife, perkBuyCheck, rebirthState } from './systems/legacy';
import { imprintRoute } from './systems/legacyPlan';
import { TREE } from '../data/legacy';
import { merchantStock } from './systems/merchants';
import { dismissOpportunity, expireOpportunities, resolveOpportunity, tickOpportunities } from './systems/opportunities';
import { MERCHANTS } from '../data/merchants';

// What a life carries forward (data/carry.ts).

function engrave(g: Game, ...perks: string[]) {
  for (const id of perks) g.state.legacy.perks[id] = 1;
  g.invalidate();
}

/** Through the wheel, and the save written and read back, as a closed and reopened game would. */
function turn(g: Game, cause: 'voluntary' | 'oldAge' = 'voluntary') {
  endLife(g, cause);
  const next = rebirthState(g.state)!;
  next.created = true;
  g.state = upgradeRaw(JSON.parse(serialize(next)));
  g.invalidate();
  return g.state;
}

function realm(g: Game, r: number) {
  g.state.player.realm = r;
  g.invalidate();
}

describe('engraving the carried perks', () => {
  it('asks the exact price and the node it grows from', () => {
    const g = newSimGame(4);
    g.state.legacy.imprints = 1000;
    expect(perkBuyCheck(g.state, 'discipleRemembers').reason).toMatch(/Soul-Bound Abode/);
    engrave(g, 'steadyBase');
    g.state.legacy.imprints = PERK_BY_ID.wallRemembers.baseCost - 1;
    expect(perkBuyCheck(g.state, 'wallRemembers').ok).toBe(false);
    g.state.legacy.imprints += 1;
    g.buyPerk('wallRemembers');
    expect(g.state.legacy.perks.wallRemembers).toBe(1);
    expect(g.state.legacy.imprints).toBe(0);
  });

  it('carries nothing without the perk, and none of its choices are ranked commands', () => {
    const g = newSimGame(4);
    killExperience(g, Object.values(MONSTERS).find((m) => m.boss)!);
    expect(carryChoose(g, { perk: 'familiarOpponent', value: g.state.legacy.carry!.life.bosses![0] })).toBe(false);
    expect(nextCarry(g.state)?.active).toEqual({});
    for (const op of ['carryChoose', 'visitDisciple']) expect(commandBlocker({ at: 0, op, args: [] })).toMatch(/not allowed/);
  });

  it('loads an older save with nothing carried, and drops what it cannot read', () => {
    const g = newSimGame(4);
    const raw = JSON.parse(serialize(g.state));
    delete raw.sum;
    raw.version = 161;
    expect(upgradeRaw(raw).legacy.carry).toBeUndefined();
    raw.legacy.carry = { life: { bosses: ['nobody'] }, picks: 5, active: { familiar: { monsterId: 'nobody' } } };
    expect(upgradeRaw(raw).legacy.carry).toMatchObject({ life: { bosses: [] }, picks: {}, active: {} });
  });
});

describe('the wall remembers', () => {
  it('gives back half of what a failure took, once a realm, and nothing for a free failure', () => {
    const g = newSimGame(4);
    const s = g.state;
    engrave(g, 'wallRemembers');
    s.legacy.highestRealm = 2;
    realm(g, 1);
    s.player.cultivation = 0;
    expect(failBreakthrough(g)).toBe(0);
    s.player.cultivation = 100;
    const back = failBreakthrough(g);
    expect(back).toBeGreaterThan(0);
    // Half of the loss: what is held fell by exactly as much as came back.
    expect(100 - s.player.cultivation).toBeCloseTo(back, 6);
    s.player.cultivation = 100;
    expect(failBreakthrough(g)).toBe(0);
    // A realm no earlier life broke into gives nothing.
    realm(g, 2);
    s.player.cultivation = 100;
    expect(failBreakthrough(g)).toBe(0);
  });
});

describe('the unfinished verse', () => {
  it('pays a quarter of what was earned, capped, on the first gain of the next life only', () => {
    const g = newSimGame(4);
    realm(g, 3);
    engrave(g, 'unfinishedVerse');
    const id = highestOpenDaoPick(g.state);
    gainInsight(g, id, 30);
    const earned = g.state.legacy.carry!.life.daoEarned![id]!;
    expect(earned).toBeGreaterThan(0);
    const s = turn(g, 'oldAge');
    const points = s.legacy.carry!.active.verse!.points;
    expect(points).toBeCloseTo(Math.min(VERSE_CAP, earned * VERSE_SHARE), 1);
    realm(g, 3);
    const before = s.daos[id].percent;
    gainInsight(g, id, 1);
    const own = s.legacy.carry!.life.daoEarned![id]!;
    expect(s.daos[id].percent).toBeCloseTo(before + own + points, 6);
    const after = s.daos[id].percent;
    gainInsight(g, id, 1);
    expect(s.daos[id].percent - after).toBeCloseTo(own, 6);
  });
});

describe('a familiar opponent', () => {
  it('undoes the first showing of the habit and no more, and a fight left early spends nothing', () => {
    const g = newSimGame(4);
    engrave(g, 'familiarOpponent');
    const lord = Object.values(MONSTERS).find((m) => habitOf(m) === 'stoneShell' && REGIONS.some((r) => r.monsters.includes(m.id)))!;
    const region = REGIONS.find((r) => r.monsters.includes(lord.id))!.id;
    killExperience(g, lord);
    turn(g);
    const fight = () => {
      const s = g.state;
      realm(g, lord.realm);
      s.map.regionId = region;
      s.buffs = [{ id: 't', name: 't', kind: 'pill', remainingSec: 1e9, modifiers: [{ key: 'maxHpMorePct', value: 1e6 }, { key: 'attackMorePct', value: -99.9 }] }];
      g.invalidate();
      s.player.hp = playerStats(s, g.mods()).maxHp;
      s.player.loadout = [null, null, null, null];
      g.startCombat(region, lord.id);
      expect(g.state.combat?.monsterId).toBe(lord.id);
    };
    fight();
    g.simulate(2, 0.25);
    g.state.action = { type: 'meditate' };
    g.state.combat = null;
    expect(g.state.legacy.carry!.active.familiar!.used).toBeFalsy();
    fight();
    g.simulate(SHELL_EVERY_SEC + 1, 0.25);
    expect(g.state.legacy.carry!.active.familiar!.used).toBe(true);
    expect(g.state.combat!.effects.shellSec ?? 0).toBe(0);
    g.simulate(SHELL_EVERY_SEC, 0.25);
    expect(g.state.combat!.effects.shellSec).toBeGreaterThan(0);
  });
});

describe('the master’s margin', () => {
  it('makes one piece more from the first batch of the noted recipe in the next life', () => {
    const recipe = LOST_RECIPES.find((r) => r.skill === 'cuisine')!;
    const out = recipe.outputs[0].itemId;
    const g = newSimGame(4);
    engrave(g, 'mastersMargin');
    const cook = () => {
      const s = g.state;
      realm(g, 3);
      s.skills[recipe.skill].xp = 1e7;
      for (const i of recipe.inputs) s.bank[i.itemId] = 1000;
      s.crafting.fireMode = 'gentle';
      const had = s.bank[out] ?? 0;
      g.startSkill(recipe.id);
      g.simulate(recipe.intervalSec * 1.5, 0.5);
      s.action = { type: 'meditate' };
      return (s.bank[out] ?? 0) - had;
    };
    g.state.roads.recipes.push(recipe.id);
    const plain = cook();
    expect(g.state.legacy.carry!.life.recipes).toEqual([recipe.id]);
    turn(g);
    expect(g.state.roads.recipes).toContain(recipe.id);
    const first = cook();
    expect(g.state.legacy.carry!.active.margin!.used).toBe(true);
    expect(first).toBeGreaterThan(0);
    expect(plain).toBeGreaterThan(0);
    const second = cook();
    expect(first - second).toBe(1);
  });
});

describe('an unpaid kindness', () => {
  it('finds you in the next life, waits when let pass, and is repaid once', () => {
    const g = newSimGame(4);
    engrave(g, 'unpaidKindness');
    realm(g, 1);
    g.state.bank.minor_healing_pill = 10;
    g.state.opportunities.inbox = [{ uid: 900, id: 'villagePlague', foundAt: 0, realm: 1, rivalId: null, companionId: null }];
    resolveOpportunity(g, 900, 'give');
    expect(g.state.legacy.carry!.life.deeds).toHaveLength(1);
    turn(g);
    const here = () => g.state.opportunities.inbox.find((o) => o.id === KINDNESS_ID);
    g.state.opportunities.inbox = [];
    tickOpportunities(g, 0);
    expect(here(), 'not before the realm the deed asked').toBeUndefined();
    realm(g, 1);
    tickOpportunities(g, 0);
    expect(here()!.fill!.deed).toMatch(/healing pills/);
    expireOpportunities(g, Number.MAX_SAFE_INTEGER);
    expect(here()).toBeDefined();
    dismissOpportunity(g, here()!.uid);
    tickOpportunities(g, 0);
    expect(here()).toBeUndefined();
    g.state.time.worldSec += KINDNESS_AGAIN_SEC;
    tickOpportunities(g, 0);
    const merchant = MERCHANTS[0];
    const full = merchantStock(g.state, merchant, 1).map((o) => o.price);
    resolveOpportunity(g, here()!.uid, 'merchant');
    const cut = merchantStock(g.state, merchant, 1).map((o) => o.price);
    expect(cut.reduce((a, b) => a + b, 0)).toBeLessThan(full.reduce((a, b) => a + b, 0) || Infinity);
    tickOpportunities(g, 0);
    expect(here()).toBeUndefined();
    expect(g.state.legacy.carry!.active.kindness!.status).toBe('used');
  });
});

describe('a disciple remembers', () => {
  const disciple: PersonalDiscipleState = { uid: 7, name: 'Lin Shu', gender: 'female', grade: 'earth', realm: 1, progress: 0, taughtCount: 0, takenAt: 0, background: 'ashVillage', closeness: 70, read: 0, choice: null, timeDate: null };

  function given(task: 'garden' | 'teaching' | 'letter') {
    const g = newSimGame(4);
    engrave(g, 'soulBoundAbode', 'discipleRemembers');
    realm(g, 4);
    g.state.lineage.disciples = [{ ...disciple }];
    gainInsight(g, highestOpenDaoPick(g.state), 20);
    expect(carryChoose(g, { perk: 'discipleRemembers', value: { uid: 7, origin: 'abode', task } })).toBe(true);
    return g;
  }

  it('tends a garden through death by old age and a reload, and gives it up once, to a free field', () => {
    const g = given('garden');
    const s = turn(g, 'oldAge');
    expect(s.legacy.carry!.active.disciple!.who).toMatchObject({ name: 'Lin Shu', task: 'garden', origin: 'abode' });
    s.time.worldSec += DISCIPLE_TIER_SEC[1];
    const plots = s.farming.plots.map((p) => ({ ...p }));
    s.farming.plots = s.farming.plots.map(() => ({ crop: 'spiritRice', growthSec: 0, fertilized: false }));
    expect(discipleBlocker(s)).toMatch(/empty/);
    expect(visitDisciple(g)).toBeNull();
    expect(s.legacy.carry!.active.disciple!.used).toBeFalsy();
    s.farming.plots = plots;
    expect(visitDisciple(g)).toMatch(/Lin Shu kept your beds/);
    expect(s.farming.plots.filter((p) => p.crop)).toHaveLength(1);
    expect(visitDisciple(g)).toBeNull();
    g.state = upgradeRaw(JSON.parse(serialize(g.state)));
    expect(visitDisciple(g)).toBeNull();
  });

  it('keeps a teaching, more of it the longer they had', () => {
    const g = given('teaching');
    const s = turn(g);
    const who = s.legacy.carry!.active.disciple!.who;
    const dao = who.dao!;
    // A Dao this realm cannot take up yet: nothing is spent while the teaching waits.
    const closed = ALL_DAO_ORDER.find((id) => !daoOpen(s.player.realm, id))!;
    who.dao = closed;
    expect(discipleBlocker(s)).toMatch(/your realm/);
    expect(visitDisciple(g)).toBeNull();
    who.dao = dao;
    realm(g, 4);
    const before = s.daos[dao].percent;
    expect(visitDisciple(g)).toMatch(/\+5 comprehension/);
    expect(s.daos[dao].percent - before).toBeCloseTo(5, 6);
  });

  it('finishes a letter about the work you left', () => {
    const g = given('letter');
    const s = turn(g);
    s.time.worldSec += DISCIPLE_TIER_SEC[0];
    expect(visitDisciple(g)).toMatch(/A letter from Lin Shu.*into its level when you left.*where to take it up/);
  });

  it('carries nobody who was no longer yours at the wheel', () => {
    const g = given('garden');
    g.state.lineage.disciples = [];
    expect(turn(g).legacy.carry!.active.disciple).toBeUndefined();
  });

describe('the carry nodes on the Imprint Tree', () => {
  it('stand one on each branch, and the route planner reaches each through the node it grows from', () => {
    const carry = TREE.filter((n) => PERK_BY_ID[n.perk].kind === 'carry');
    expect(new Set(carry.map((n) => n.branch)).size).toBe(6);
    const s = newSimGame(1).state;
    for (const n of carry) {
      const route = imprintRoute(s, n.perk)!;
      expect(route.steps.at(-1)!.perk).toBe(n.perk);
      for (const from of n.from) expect(route.steps.some((x) => x.perk === from)).toBe(true);
    }
  });
});
});
