import { describe, expect, it } from 'vitest';
import { MONSTERS, REGIONS } from '../data/combat';
import { ITEMS } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import {
  essenceGrade,
  essencePerStage,
  FLAW_CAUGHT,
  INCENSE_ID,
  PERSONAL_ANSWERS,
  PERSONAL_CLARITY,
  remnantId,
  SOUL_ANCHORS,
  SOUL_RANK_BY,
  SOUL_RANKS,
  SOUL_STAGES,
  SOUL_TRIAL_TO,
  stageForce,
} from '../data/soul';
import { Game } from './game';
import { createInitialState } from './state';
import { endLife, rebirthState } from './systems/legacy';
import { heartDemonParts } from './systems/tribulation';
import {
  attemptSoulTrial,
  lightIncense,
  remnantHolder,
  scoutBlocker,
  scoutWithSoul,
  setImprint,
  setKeptArt,
  sittingRate,
  soulFuel,
  soulModifiers,
  soulSpoils,
  soulTrialBlocker,
  trialChance,
  trialChoices,
} from './systems/soul';
import { gainInsight } from './systems/dao';

// The Soul Road, release 3 (docs/SOUL-ROAD-PLAN.md): remnants, incense, the personal answer, higher
// grades of essence, and what each realm from the Divine Soul lets the soul do.

function game(realm = 8, rank = 5): Game {
  const g = new Game(createInitialState(23, 0), 'test');
  g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.player.soulStrength = 'divine';
  g.state.soul.rank = rank;
  g.state.soul.anchor = 'master';
  return g;
}

function toPeak(g: Game) {
  g.state.soul.stage = SOUL_STAGES.length - 1;
  g.state.soul.force = stageForce(g.state.soul.rank);
}

describe('remnants', () => {
  it('every realm from Condensed Soul has a king that can be hunted below its realm', () => {
    for (const r of SOUL_RANKS.filter((x) => x.rank >= 5)) {
      const id = remnantHolder(r.rank);
      expect(id, r.name).not.toBeNull();
      expect(MONSTERS[id!].realm, r.name).toBeLessThan(r.realmReq);
      expect(ITEMS[remnantId(r.rank)]?.sellPrice, r.name).toBe(0);
    }
  });

  it('the trial waits for it, its king leaves it once, and it stays bound through a failure', () => {
    const g = game(5, 4);
    toPeak(g);
    expect(soulTrialBlocker(g.state)).toMatch(/Remnant of Condensed Soul/);
    const where = REGIONS.find((r) => r.monsters.includes(remnantHolder(5)!))!;
    expect(soulTrialBlocker(g.state)).toContain(`Hunt it in ${where.name}.`);
    soulSpoils(g, remnantHolder(5)!);
    soulSpoils(g, remnantHolder(5)!);
    expect(g.state.bank[remnantId(5)]).toBe(1);
    expect(soulTrialBlocker(g.state)).toBeNull();
    g.state.player.luck = 0;
    const luck = SOUL_TRIAL_TO[5].choices.findIndex((c) => c.check.kind === 'luck');
    for (let i = 0; i < 40 && g.state.soul.rank === 4; i++) {
      g.state.soul.clarity = 100;
      attemptSoulTrial(g, luck);
      if (g.state.soul.rank === 4) {
        expect(g.state.soul.remnant).toBe(true);
        expect(g.state.bank[remnantId(5)] ?? 0).toBe(0);
        expect(soulTrialBlocker(g.state)).not.toMatch(/Remnant/);
      }
    }
  });
});

describe('the personal answer', () => {
  it('a fourth answer from the anchor in every trial, asking a clear Sea', () => {
    for (const t of Object.values(SOUL_TRIAL_TO)) for (const a of SOUL_ANCHORS) expect(PERSONAL_ANSWERS[t.toRank]?.[a.id]?.label, `${t.title} ${a.id}`).toBeTruthy();
    const g = game(5, 4);
    toPeak(g);
    g.state.soul.remnant = true;
    expect(trialChoices(g.state, 5)).toHaveLength(4);
    g.state.soul.clarity = PERSONAL_CLARITY - 1;
    expect(trialChance(g, 5, 3)).toBe(0);
    g.state.soul.clarity = PERSONAL_CLARITY;
    expect(trialChance(g, 5, 3)).toBe(1);
    expect(attemptSoulTrial(g, 3).ok).toBe(true);
    expect(g.state.soul.answers[5]).toBe(3);
  });
});

describe('incense', () => {
  it('is brewed at alchemy, lit once a stage, quickens the soul and keeps Deep sitting from clouding the Sea', () => {
    expect(Object.values(SKILL_ACTIONS).some((a) => a.outputs.some((o) => o.itemId === INCENSE_ID))).toBe(true);
    const g = game(8, 5);
    const before = sittingRate(g.state);
    g.state.bank[INCENSE_ID] = 2;
    expect(lightIncense(g)).toBe(true);
    expect(lightIncense(g)).toBe(false);
    expect(sittingRate(g.state)).toBeCloseTo(before * 1.2, 5);
    g.state.soul.deep = true;
    g.state.bank[soulFuel(g.state)] = 1000;
    g.state.soul.clarity = 60;
    g.nurtureSoul();
    g.simulate(600, 5);
    expect(g.state.soul.clarity).toBe(60);
  });
});

describe('higher grades of essence', () => {
  it('the Divine Soul sits on refined essence and the Immortal Soul on dew, each made from the grade before', () => {
    expect(essenceGrade(6).id).toBe('soul_essence');
    expect(essenceGrade(7).id).toBe('refined_soul_essence');
    expect(essenceGrade(10).id).toBe('primordial_soul_dew');
    for (const id of ['refined_soul_essence', 'primordial_soul_dew']) expect(Object.values(SKILL_ACTIONS).some((a) => a.outputs.some((o) => o.itemId === id)), id).toBe(true);
    for (let r = 4; r <= 12; r++) expect(essencePerStage(r), `rank ${r}`).toBeGreaterThanOrEqual(1);
    const g = game(10, 7);
    g.state.soul.deep = true;
    g.state.bank.refined_soul_essence = 50;
    g.nurtureSoul();
    g.simulate(3600, 5);
    expect(g.state.bank.refined_soul_essence).toBeLessThan(50);
  });
});

describe('what each realm lets the soul do', () => {
  it('Primordial Spirit: the avatar makes the manual’s focus a quarter stronger', () => {
    const g = game(10, 7);
    g.state.player.learnedTechniques.push('cat_soul_stillPondMeditation');
    g.setSoulMethod('cat_soul_stillPondMeditation');
    const at = (rank: number) => {
      g.state.soul.rank = rank;
      return soulModifiers(g.state).find((m) => m.key === 'insightPct')!.value / (rank - 3);
    };
    expect(at(8) / at(7)).toBeCloseTo(1.25, 1);
  });

  it('Yang Spirit: once a day the soul scouts a place you have been', () => {
    const g = game(12, 8);
    expect(scoutBlocker(g.state)).toMatch(/Yang Spirit/);
    g.state.soul.rank = 9;
    expect(scoutBlocker(g.state)).toBeNull();
    expect(scoutWithSoul(g)).toMatch(/walks out/);
    expect(scoutBlocker(g.state)).toMatch(/once today/);
  });

  it('Dao Soul: the imprinted Dao learns 30% faster', () => {
    const g = game(15, 11);
    expect(setImprint(g, 'fire')).toBe(true);
    const fire = () => g.state.daos.fire.level * 1000 + g.state.daos.fire.percent;
    const wood = () => g.state.daos.wood.level * 1000 + g.state.daos.wood.percent;
    const f0 = fire();
    const w0 = wood();
    gainInsight(g, 'fire', 50);
    gainInsight(g, 'wood', 50);
    expect((fire() - f0) / (wood() - w0)).toBeCloseTo(1.3, 1);
  });

  it('the Eternal Soul carries one art you learned through rebirth', () => {
    const g = game(17, 12);
    const art = 'cat_soul_soulNeedleScripture';
    expect(setKeptArt(g, art)).toBe(false);
    g.state.player.learnedTechniques.push(art);
    expect(setKeptArt(g, art)).toBe(true);
    endLife(g, 'oldAge');
    const next = rebirthState(g.state)!;
    expect(next.player.learnedTechniques).toContain(art);
  });

  it('Divine Soul and Immortal Soul: soul blows read before they land, and the anchor holds once a fight', () => {
    expect(SOUL_RANK_BY[7].gives).toMatch(/15% less/);
    expect(SOUL_RANK_BY[10].gives).toMatch(/once a fight/i);
  });
});

describe('the focus abilities', () => {
  it('a Dao manual weighs every trial answered against a heart demon', () => {
    const g = game(8, 6);
    g.state.soul.answers = { 5: 0, 6: 1 };
    expect(heartDemonParts(g.state, 0).resolve.some((p) => p.label === 'Recognize the Illusion')).toBe(false);
    g.state.player.learnedTechniques.push('cat_soul_stillPondMeditation');
    g.setSoulMethod('cat_soul_stillPondMeditation');
    expect(heartDemonParts(g.state, 0).resolve.find((p) => p.label === 'Recognize the Illusion')!.value).toBe(8);
  });

  it('a Craft manual catches a quarter of a slip in hand crafting', () => {
    expect(FLAW_CAUGHT).toBe(0.25);
  });
});
