import { describe, expect, it } from 'vitest';
import { CATALOGUE_MANUALS, catalogueTechniques } from '../data/catalogueArts';
import { MONSTERS, TECHNIQUE_LIST, TECHNIQUES } from '../data/combat';
import { GRADE_ORDER, gradeIndex } from '../data/grades';
import { ITEMS } from '../data/items';
import { MANUAL_LIST } from '../data/manuals';
import { REALMS } from '../data/realms';
import { potentialOf, stageRealm, SUPREME_ARTS, SUPREME_BY_ID } from '../data/supremeArts';
import { WORLD_BOSSES, worldBossVitality } from '../data/worldBosses';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { newCombatState } from './systems/combat';
import { playerStats } from './stats';
import { domainFor, maybeUnfoldDomain } from './systems/domain';
import { armsChance, gainSupremeMastery, guardianOdds, incarnationEcho, supremeRebirth, trialStep } from './systems/supreme';
import { gearUp, newSimGame } from './balance/sim';
import { bossForRealm } from './systems/worldBoss';

// The Combat and Techniques pass: world bosses to Dao Ancestor, shields that keep up, the Dao
// Domain, the owner's grade ladder and catalogue of arts, and the Supreme Inheritance Arts.

function game(realm = 3): Game {
  const g = new Game(createInitialState(91, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.player.ageYears = 20;
  return g;
}

describe('world bosses', () => {
  it('reach past Dao Ancestor, each realm meeting the strongest at or below it', () => {
    // Twelve to Dao Ancestor, and eight past it (roadmap stage 38).
    expect(WORLD_BOSSES.length).toBe(20);
    expect(bossForRealm(17).realm).toBe(17);
    expect(bossForRealm(10).realm).toBe(9);
    expect(bossForRealm(0).realm).toBe(1);
    for (const b of WORLD_BOSSES.filter((x) => x.realm > 4)) {
      // Recalibrated so a share is within reach (roadmap stage 38, data/worldBosses.ts).
      expect(b.hp / REALMS[b.realm].stats.hp / worldBossVitality(b.realm)).toBeCloseTo(1, 2);
      expect(b.stones).toBeGreaterThan(0);
      for (const w of [...b.silver, ...b.gold]) expect(ITEMS[w.itemId], `${b.id}: ${w.itemId}`).toBeTruthy();
    }
  });
});

describe('arts and shields that keep up with the realm', () => {
  it('a guard art of a late rank guards in proportion to that rank', () => {
    const late = TECHNIQUE_LIST.find((t) => t.id.startsWith('lad_') && (t.realm ?? 0) >= 12 && t.buff?.modifiers.some((m) => m.key === 'physiqueFlat'));
    expect(late).toBeTruthy();
    const physique = late!.buff!.modifiers.find((m) => m.key === 'physiqueFlat')!.value;
    expect(physique).toBeGreaterThan(REALMS[late!.realm!].stats.defense * 0.2);
  });

  it('a shield talisman made early shields a late cultivator as well', () => {
    const g = game(12);
    const s = g.state;
    s.bank.tortoise_shield_talisman = 1;
    s.talismanBelt = ['tortoise_shield_talisman', null, null];
    const id = Object.values(MONSTERS).find((m) => m.realm === 17 && m.boss)!.id;
    s.action = { type: 'combat', regionId: 'x', monsterId: id };
    s.combat = newCombatState(id);
    s.player.hp = 1;
    g.simulate(0.1, 0.1);
    const buff = s.buffs.find((b) => b.id === 'talisman:tortoise_shield_talisman');
    expect(buff).toBeTruthy();
    expect(buff!.modifiers.find((m) => m.key === 'physiqueFlat')!.value).toBeGreaterThan(600 * 100);
  });
});

describe('the Dao Domain', () => {
  it('opens at Spirit Severing, shaped by your best Dao, and seals the foe while it lasts', () => {
    const g = game(4);
    g.state.daos.sword.level = 4;
    expect(domainFor(g.state)).toBeNull();
    g.state.player.realm = 5;
    const d = domainFor(g.state)!;
    expect(d.name).toBe('Sword Domain');
    expect(d.self.find((m) => m.key === 'attackPct')!.value).toBeGreaterThan(5);
    const id = Object.keys(MONSTERS)[0];
    g.state.action = { type: 'combat', regionId: 'x', monsterId: id };
    g.state.combat = newCombatState(id);
    expect(maybeUnfoldDomain(g)).toBe(true);
    expect(g.state.combat.effects.suppressPct).toBe(d.suppressPct);
    expect(maybeUnfoldDomain(g)).toBe(false);
  });
});

describe('one grade ladder', () => {
  it('grades every technique and manual on it, and no Yellow or Profound is left', () => {
    for (const t of TECHNIQUE_LIST) expect(GRADE_ORDER, t.id).toContain(t.grade);
    for (const m of MANUAL_LIST) expect(GRADE_ORDER, m.id).toContain(m.grade);
    for (const i of Object.values(ITEMS)) expect(i.description, i.id).not.toMatch(/Yellow-grade|Profound-grade/);
  });
});

describe('the catalogue', () => {
  const arts = catalogueTechniques();

  it('gives every path hand-written arts from the start to the last realms', () => {
    const paths = new Set(arts.map((a) => a.path));
    expect(paths.size).toBe(15);
    for (const path of paths) {
      const mine = arts.filter((a) => a.path === path);
      for (let i = 1; i < mine.length; i++) expect(mine[i].realm!, `${path} ${mine[i].name}`).toBeGreaterThanOrEqual(mine[i - 1].realm!);
      expect(Math.max(...mine.map((a) => a.realm!))).toBeGreaterThanOrEqual(40);
    }
    // 119 from the catalogue, and 11 a path for the realms that had none (release 5, 2026-11-12).
    // 119 first, 121 for the realms that had none (2026-11-12), 21 each for the bow, the puppeteer, the painter and the calligrapher (roadmap stage 41).
    expect(arts.length).toBe(119 + 121 + 21 + 21 + 21 + 21);
  });

  it('every art and method has a scroll that a boss of its realm or above drops', () => {
    const dropped = new Map<string, number>();
    for (const m of Object.values(MONSTERS)) for (const l of m.loot) if (l.itemId.startsWith('scroll_')) dropped.set(l.itemId, Math.min(dropped.get(l.itemId) ?? 99, m.realm));
    for (const a of arts) {
      expect(ITEMS[`scroll_${a.id}`]?.teaches?.id).toBe(a.id);
      expect(dropped.get(`scroll_${a.id}`), a.id).toBeGreaterThanOrEqual(a.realm!);
    }
    for (const m of CATALOGUE_MANUALS) expect(dropped.has(`scroll_${m.id}`), m.id).toBe(true);
  });

  it('a hand-written strike is better than the ladder’s of its rank', () => {
    for (const a of arts.filter((x) => x.damageMult && !x.hits && x.cannotMiss && !x.stunSec && !x.suppress && !x.shred && !x.dot && !x.chainDamagePerLink && !x.detonatePerStack && x.cooldownSec === 9)) {
      const ladder = TECHNIQUES[`lad_${a.path}_${a.realm}_s`];
      if (!ladder?.damageMult || ladder.hits) continue;
      // Per second: a ladder strike's damage follows its cooldown (2026-11-11). Read from the art list,
      // where an outlier below lifts both to the same plateau (data/chapterFloor.ts): there they tie,
      // and the hand-written one still never misses.
      const own = TECHNIQUES[a.id];
      const floored = ladder.damageMult / ladder.cooldownSec;
      if (own.damageMult! > a.damageMult!) expect(own.damageMult! / own.cooldownSec, a.id).toBeGreaterThanOrEqual(floored - 1e-9);
      else expect(own.damageMult! / own.cooldownSec, a.id).toBeGreaterThan(floored);
    }
  });

  it('keeps the cultivation methods below a matched method of the grade above', () => {
    for (const m of CATALOGUE_MANUALS) expect(m.cultivationMult, m.id).toBeLessThanOrEqual(3.6);
    // Twelve, and a later chapter for each band past Dao Ancestor (2026-11-12).
    expect(CATALOGUE_MANUALS.length).toBe(12 + 8);
  });
});

describe('Supreme Inheritance Arts and the Nine Sages', () => {
  it('number thirty supreme arts, nine sages and a sect inheritance for each of the nine sects, each with stages that climb the realms', () => {
    expect(SUPREME_ARTS.filter((a) => a.sage)).toHaveLength(9);
    expect(SUPREME_ARTS.filter((a) => !a.sage && !a.sect)).toHaveLength(30);
    expect(SUPREME_ARTS.filter((a) => a.sect)).toHaveLength(9);
    for (const a of SUPREME_ARTS) {
      const { stages } = potentialOf(a);
      expect(stageRealm(a, 1)).toBe(a.realm);
      expect(stageRealm(a, stages)).toBe(17);
      if (a.shape === 'incarnation') expect(a.copies && a.copyShare, a.id).toBeTruthy();
    }
  });

  it('are won by a guardian, a question and a price', () => {
    // A cultivator a realm past the art: the guardian is a projection of you at its realm.
    const g = newSimGame(5);
    const s = g.state;
    s.player.realm = 13;
    gearUp(g, 13);
    g.invalidate();
    s.player.hp = playerStats(s, g.mods()).maxHp;
    expect(g.attemptSupremeTrial('threePureOnes').ok).toBe(true);
    expect(trialStep(s, 'threePureOnes')).toBe(1);
    s.player.daoHeart = 100;
    expect(g.attemptSupremeTrial('threePureOnes').ok).toBe(true);
    expect(g.attemptSupremeTrial('threePureOnes').ok).toBe(false);
    s.spiritStones = 1e15;
    s.bank.beast_core_6 = 50;
    expect(g.attemptSupremeTrial('threePureOnes').ok).toBe(true);
    expect(s.supreme.owned.threePureOnes).toEqual({ stage: 1, mastery: 0 });
    expect(s.supreme.belted).toBe('threePureOnes');
    expect(incarnationEcho(s)).toEqual({ copies: 1, share: expect.any(Number) });
  });

  it('set a guardian that is a real fight at the art’s realm, easier by its peak, and beaten a realm later', () => {
    for (const id of ['battleSage', 'lifeSage', 'threePureOnes', 'nameOnEternity']) {
      const def = SUPREME_BY_ID[id];
      const odds = (realm: number, stage: number) => {
        const g = newSimGame(5);
        g.state.player.realm = realm;
        g.state.player.stage = stage;
        gearUp(g, realm);
        g.invalidate();
        return guardianOdds(g, id);
      };
      const peak = REALMS[def.realm].stageNames.length - 1;
      expect(odds(def.realm, 0), `${id} on arrival`).toBeLessThan(0.3);
      expect(odds(def.realm, peak), `${id} at the peak`).toBeGreaterThan(0.5);
      if (def.realm < 17) expect(odds(def.realm + 1, 0), `${id} a realm later`).toBeGreaterThan(0.9);
    }
  });

  it('turn away a cultivator below the art’s realm', () => {
    const g = game(4);
    expect(g.attemptSupremeTrial('threePureOnes').ok).toBe(false);
  });

  it('open their stages by fighting, and only as far as the realm allows', () => {
    const g = game(12);
    const s = g.state;
    s.supreme.owned.threePureOnes = { stage: 1, mastery: 0 };
    s.supreme.belted = 'threePureOnes';
    for (let i = 0; i < 100_000; i++) gainSupremeMastery(g, true);
    // At the art's own realm it stays Fragile, however much it is used.
    expect(s.supreme.owned.threePureOnes.stage).toBe(1);
    s.player.realm = 14;
    gainSupremeMastery(g, true);
    const capped = s.supreme.owned.threePureOnes.stage;
    expect(capped).toBeGreaterThan(1);
    expect(stageRealm(SUPREME_BY_ID.threePureOnes, capped)).toBeLessThanOrEqual(14);
    s.player.realm = 17;
    gainSupremeMastery(g, true);
    expect(s.supreme.owned.threePureOnes.stage).toBe(potentialOf(SUPREME_BY_ID.threePureOnes).stages);
    // Three selves at the last: you and two copies.
    expect(incarnationEcho(s)!.copies).toBe(2);
  });

  it('a rebirth art turns aside a fatal blow, and an arms art casts twice sometimes', () => {
    const g = game(9);
    const s = g.state;
    s.supreme.owned.nineDeathsForge = { stage: 3, mastery: 0 };
    s.supreme.belted = 'nineDeathsForge';
    expect(supremeRebirth(s)!.healPct).toBeGreaterThan(20);
    s.supreme.owned.battleSage = { stage: 9, mastery: 0 };
    s.supreme.belted = 'battleSage';
    expect(armsChance(s)).toBeGreaterThan(0.3);
    expect(armsChance(s)).toBeLessThan(0.5);
  });

  it('give their bonus only while held', () => {
    const g = game(12);
    const s = g.state;
    const before = g.mods().cultivationPct;
    s.supreme.owned.threePureOnes = { stage: 4, mastery: 0 };
    g.invalidate();
    expect(g.mods().cultivationPct).toBe(before);
    g.beltSupreme('threePureOnes');
    expect(g.mods().cultivationPct).toBeGreaterThan(before);
  });
});

describe('a save from before', () => {
  it('holds no supreme art', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 48;
    delete raw.supreme;
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.supreme).toEqual({ owned: {}, belted: null, trials: {} });
  });
});

it('grades sit in order', () => {
  expect(gradeIndex('mortal')).toBe(0);
  expect(gradeIndex('transcendent')).toBe(7);
  expect(gradeIndex('eternal')).toBe(14);
});
