import { describe, expect, it } from 'vitest';
import { ALL_DAO_ORDER } from '../data/daos';
import { ITEMS } from '../data/items';
import { FUSE_GRADE, PHYSIQUE_TOP, STAGE_BONUS_FRACTION } from '../data/physiques';
import {
  CATCH_UP_SHARE,
  HEAVEN_RANK,
  ORDINARY_BODY,
  PHYSIQUE_RANKS,
  physiquesOfRank,
  RANKED_BY_ID,
  RANKED_PHYSIQUES,
  rankProgressNeeded,
  TOP_RANK,
} from '../data/physiqueRanks';
import { PHYSIQUES } from '../data/roots';
import { SKILLS } from '../data/skills';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { ascentPreview, ascentProgressTarget, ascentTarget, bodyModifierSource, bornGenius, OUTGROWN_KEEPS, outgrownModifierSource, CORE_BODY, currentRank, fitsYou } from './systems/ascent';
import { fusedModifierSource, NEXT_IN_ORDER } from './systems/physique';
import { playerStats } from './stats';
import { tryRootAwakening } from './systems/tribulation';

// The body's thirteen ranks (the owner's list, data/physiqueRanks.ts) and the Physique page's pass.

function game(realm = 3, physique: string | null = null): Game {
  const g = new Game(createInitialState(12, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'quan',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  g.invalidate();
  g.state.player.hp = playerStats(g.state, g.mods()).maxHp;
  return g;
}

describe('the thirteen ranks', () => {
  it('are the owner’s, Mortal to Transcendent, four to choose from at each and one open to anybody', () => {
    expect(PHYSIQUE_RANKS.map((r) => r.name)).toEqual([
      'Mortal', 'Tempered', 'Spiritual', 'Earth', 'Heaven', 'King', 'Emperor', 'Saint', 'Immortal', 'Divine', 'Primordial', 'Chaos', 'Transcendent',
    ]);
    for (let rank = 1; rank <= TOP_RANK; rank++) {
      const chosen = physiquesOfRank(rank).filter((d) => !d.innateOnly);
      expect(chosen.length, `rank ${rank}`).toBe(4);
      expect(chosen.some((d) => d.requires.length === 0), `rank ${rank}`).toBe(true);
    }
  });

  it('climb with the realms and grow stronger each rank, the Heaven rank being today’s innate bodies', () => {
    for (let i = 1; i < PHYSIQUE_RANKS.length; i++) {
      expect(PHYSIQUE_RANKS[i].realmReq).toBeGreaterThan(PHYSIQUE_RANKS[i - 1].realmReq);
      expect(PHYSIQUE_RANKS[i].mult).toBeGreaterThan(PHYSIQUE_RANKS[i - 1].mult);
      if (i > 1) expect(rankProgressNeeded(i + 1)).toBeGreaterThan(rankProgressNeeded(i));
    }
    expect(PHYSIQUE_RANKS[TOP_RANK - 1].realmReq).toBe(17);
    for (const innate of PHYSIQUES) {
      expect(RANKED_BY_ID[innate.id].rank).toBe(HEAVEN_RANK);
      expect(RANKED_BY_ID[innate.id].modifiers).toEqual(innate.modifiers);
    }
  });

  it('ask only for things that exist', () => {
    for (const r of PHYSIQUE_RANKS) for (const c of r.trialCost) expect(ITEMS[c.itemId], c.itemId).toBeDefined();
    for (const d of RANKED_PHYSIQUES)
      for (const req of d.requires) {
        if ('dao' in req) expect(ALL_DAO_ORDER, d.id).toContain(req.dao);
        if ('skill' in req) expect(SKILLS[req.skill as keyof typeof SKILLS], d.id).toBeDefined();
        if ('was' in req) for (const id of req.was) expect(RANKED_BY_ID[id], d.id).toBeDefined();
      }
  });
});

describe('the body that climbs', () => {
  it('is a Mortal’s ordinary body when born with nothing, and gives nothing', () => {
    const g = game();
    expect(currentRank(g.state)).toBe(1);
    expect(g.state.player.physique ?? ORDINARY_BODY).toBe(ORDINARY_BODY);
    expect(bodyModifierSource(g.state)).toBeNull();
  });

  it('rises a rank: choose what fits, temper, and pass the trial that spends its materials', () => {
    const g = game(1);
    expect(g.chooseAscent('ironSkin')).toBe(true);
    expect(ascentTarget(g.state)?.id).toBe('ironSkin');
    g.temper(CORE_BODY);
    expect(g.state.action?.type).toBe('temper');
    g.simulate(60, 1);
    expect(g.state.physique.ascent.progress).toBeGreaterThan(0);
    g.state.physique.ascent.progress = rankProgressNeeded(2);
    g.state.bank.boar_tusk = 5;
    g.state.bank.iron_ore = 10;
    g.state.player.luck = 100;
    g.state.player.daoHeart = 100;
    let risen = false;
    for (let i = 0; i < 20 && !risen; i++) {
      g.state.bank.boar_tusk = 5;
      g.state.bank.iron_ore = 10;
      g.state.physique.ascent.progress = rankProgressNeeded(2);
      risen = g.attemptAscent() === true;
    }
    expect(risen).toBe(true);
    expect(g.state.player.physique).toBe('ironSkin');
    expect(currentRank(g.state)).toBe(2);
    expect(g.state.physique.ascent.history).toContain(ORDINARY_BODY);
    expect(bodyModifierSource(g.state)?.modifiers.length).toBeGreaterThan(0);
  });

  it('a physique fits who you are: the Sword King asks the sword path', () => {
    const g = game(5, 'ironSkin');
    const swordKing = RANKED_BY_ID.swordKing;
    expect(fitsYou(g.state, swordKing)).toBe(false);
    g.state.player.activePath = 'jian';
    expect(fitsYou(g.state, swordKing)).toBe(true);
    expect(fitsYou(g.state, RANKED_BY_ID.innateSwordBody)).toBe(false);
  });

  it('a Lightning, Ice or Wind root counts as its base element, as it does for manuals (Durendal)', () => {
    const g = game(5, 'ironSkin');
    g.state.player.root = { grade: 'variant', elements: [{ element: 'lightning', purity: 80 }] };
    expect(fitsYou(g.state, RANKED_BY_ID.jadeBone)).toBe(true);
    g.state.player.root = { grade: 'variant', elements: [{ element: 'wind', purity: 80 }] };
    expect(fitsYou(g.state, RANKED_BY_ID.ancientForest)).toBe(true);
    expect(fitsYou(g.state, RANKED_BY_ID.jadeBone)).toBe(false);
  });

  it('tempering wears vitality down for real, rests below 30% and goes on by itself', () => {
    const g = game(1);
    g.chooseAscent('ironSkin');
    g.temper(CORE_BODY);
    const max = playerStats(g.state, g.mods()).maxHp;
    g.simulate(20 * 13, 1);
    expect(g.state.player.hp).toBeLessThan(max * 0.4);
    g.simulate(20 * 4, 1);
    expect(g.state.action?.type).toBe('temper');
    const p = g.state.physique.ascent.progress;
    g.simulate(120, 1);
    expect(g.state.physique.ascent.progress).toBeGreaterThan(p);
  });

  it('moves on to the body chosen to follow, when its own trial is ready', () => {
    const g = game(2);
    g.chooseAscent('ironSkin');
    g.beginForging('woodBody');
    g.state.bank.spirit_wood = 400;
    g.state.bank.jade_ginseng = 100;
    g.setNextBody('woodBody');
    g.temper(CORE_BODY);
    g.state.physique.ascent.progress = rankProgressNeeded(2) - 0.1;
    g.simulate(45, 1);
    expect(g.state.physique.focus).toBe('woodBody');
    expect(g.state.action?.type).toBe('temper');
  });

  it('goes through the bodies in order, coming round to your own, and stops when none is left', () => {
    const g = game(2);
    g.chooseAscent('ironSkin');
    g.beginForging('woodBody');
    g.state.bank.spirit_wood = 400;
    g.state.bank.jade_ginseng = 100;
    g.setNextBody(NEXT_IN_ORDER);
    expect(g.state.physique.next).toBe(NEXT_IN_ORDER);
    g.temper(CORE_BODY);
    g.state.physique.ascent.progress = rankProgressNeeded(2) - 0.1;
    g.simulate(45, 1);
    expect(g.state.physique.focus).toBe('woodBody');
    // Round the end of the list and back to your own body.
    g.state.physique.ascent.progress = 0;
    g.state.physique.bodies[0].progress = 1e9;
    g.simulate(45, 1);
    expect(g.state.physique.focus).toBe(CORE_BODY);
    expect(g.state.action?.type).toBe('temper');
    // Neither can go on: tempering stops.
    g.state.physique.ascent.progress = rankProgressNeeded(2);
    g.simulate(45, 1);
    expect(g.state.action?.type).not.toBe('temper');
  });
});

describe('bodies outgrown', () => {
  it('each body climbed past leaves a share of its gift, never its price (Aaru)', () => {
    const g = game(3);
    const s = g.state;
    expect(outgrownModifierSource(s)).toBeNull();
    const gifted = RANKED_PHYSIQUES.filter((b) => b.rank === 2 && b.modifiers.some((m) => m.value > 0))[0];
    const next = RANKED_PHYSIQUES.find((b) => b.rank === 3)!;
    s.physique.ascent.history = [ORDINARY_BODY, gifted.id];
    s.player.physique = next.id;
    g.invalidate();
    const kept = outgrownModifierSource(s)!;
    const m = gifted.modifiers.find((x) => x.value > 0)!;
    expect(kept.modifiers.find((x) => x.key === m.key)?.value).toBeCloseTo(m.value * OUTGROWN_KEEPS, 1);
    expect(kept.modifiers.every((x) => x.value > 0)).toBe(true);
  });
});

describe('catching up', () => {
  it('a rank your realm has passed takes a quarter of the tempering, no materials, and cannot fail', () => {
    const g = game(9);
    g.chooseAscent('ironSkin');
    expect(ascentProgressTarget(g.state)).toBe(Math.ceil(rankProgressNeeded(2) * CATCH_UP_SHARE));
    g.state.physique.ascent.progress = ascentProgressTarget(g.state);
    g.state.player.luck = 1;
    const p = ascentPreview(g);
    expect(p.cost).toEqual([]);
    expect(p.chance).toBe(1);
    expect(g.attemptAscent()).toBe(true);
    expect(currentRank(g.state)).toBe(2);
  });

  it('the rank of your own realm is fought for in full', () => {
    const g = game(1);
    g.chooseAscent('ironSkin');
    expect(ascentProgressTarget(g.state)).toBe(rankProgressNeeded(2));
    expect(ascentPreview(g).cost.length).toBeGreaterThan(0);
  });
});

describe('forged bodies past Grade 3', () => {
  it('go on to Grade 6, and a fusion keeps the grade of its halves', () => {
    expect(PHYSIQUE_TOP).toBe(6);
    const g = game(9);
    g.state.player.root.elements = [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }];
    for (const id of ['fireBody', 'woodBody']) {
      g.beginForging(id);
      g.state.physique.bodies.find((b) => b.id === id)!.stage = PHYSIQUE_TOP;
    }
    g.fuseBodies('phoenixBody');
    expect(g.state.physique.fusedGrade).toBe(PHYSIQUE_TOP);
    const hp = fusedModifierSource(g.state)!.modifiers.find((m) => m.key === 'maxHpPct')!.value;
    expect(hp).toBeCloseTo(25 * STAGE_BONUS_FRACTION[PHYSIQUE_TOP] / STAGE_BONUS_FRACTION[FUSE_GRADE], 5);
  });
});

describe('heaven’s bodies', () => {
  it('an awakening comes only to a body below the Heaven rank', () => {
    const g = game(4, 'ironSkin');
    g.state.player.luck = 100;
    let woke: string | null = null;
    for (let i = 0; i < 50 && !woke; i++) woke = tryRootAwakening(g, 30);
    expect(woke).toBe('nineYangBody');
    expect(currentRank(g.state)).toBe(HEAVEN_RANK);
    expect(tryRootAwakening(g, 30)).toBeNull();
  });

  it('a Lightning root can awaken as a Metal one does', () => {
    const g = game(4, 'ironSkin');
    g.state.player.root = { grade: 'variant', elements: [{ element: 'lightning', purity: 80 }] };
    g.state.player.luck = 100;
    let woke: string | null = null;
    for (let i = 0; i < 80 && !woke; i++) woke = tryRootAwakening(g, 30);
    expect(woke).toBe('innateSwordBody');
  });
});

describe('a save from before the ranks', () => {
  function old(realm: number, physique: string | null) {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 40;
    delete raw.physique.ascent;
    delete raw.physique.next;
    delete raw.physique.fusedGrade;
    raw.player.realm = realm;
    raw.player.physique = physique;
    return upgradeRaw(raw);
  }

  it('keeps an innate body, which is the Heaven rank, and counts it born of heaven', () => {
    const up = old(2, 'nineYangBody');
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.player.physique).toBe('nineYangBody');
    expect(up.physique.ascent.history).toEqual(['nineYangBody']);
    expect(up.physique.fusedGrade).toBe(3);
  });

  it('is given no ranks: a body that had none is a Mortal’s, an innate one stays, however high the realm', () => {
    const g = new Game(old(9, null), 'test');
    expect(currentRank(g.state)).toBe(1);
    expect(bornGenius(g.state)).toBe(false);
    const innate = new Game(old(9, 'frostYinBody'), 'test');
    expect(innate.state.player.physique).toBe('frostYinBody');
    expect(currentRank(innate.state)).toBe(HEAVEN_RANK);
    expect(bornGenius(innate.state)).toBe(true);
  });
});
