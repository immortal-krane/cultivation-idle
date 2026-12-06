import { describe, expect, it } from 'vitest';
import { PATH_METHOD_OFF_PATH } from '../data/bodyMethods';
import { MANUALS } from '../data/manuals';
import { BODY_TOP } from '../data/bodyRoad';
import { MONSTERS } from '../data/combat';
import { PATH_MANUAL_SCROLLS } from '../data/pathManuals';
import { SECTS } from '../data/sects';
import { ANSWER_FOR, LANTERN_FAIL_CLARITY, LANTERN_WRONG, RECAST_QI_SHARE, ROUTE_BY_ID } from '../data/routes';
import { STORY_BEAT_BY_ID } from '../data/story';
import { newSimGame } from './balance/sim';
import { Game } from './game';
import { deserialize, serialize } from './save';
import { createInitialState } from './state';
import { breakthroughChance, currentRequirement } from './systems/cultivation';
import { purityCap } from './systems/circulation';
import { addItem } from './systems/inventory';
import { endLife, rebirthState } from './systems/legacy';
import { commitBlocker, lanternChance, recastChance, recastCost, roadHeld, roomDemon, routeModifierSources, tickRoutes, turnsCast } from './systems/routes';
import { bodyMethodModifiersFor, knownBodyMethods, soulModifierSources } from './systems/soul';
import { choiceResult, chooseBeat, earnedChoices } from './systems/story';

// Stage 64: routes and the manuals that ease them (docs/STAGE-64-ROUTES-AND-MANUALS-PLAN.md).

function game(seed = 1, realm = 4): Game {
  const g = new Game(createInitialState(seed, 0), 'test');
  g.createCharacter({ name: 'Route', root: { grade: 'human', elements: [{ element: 'fire', purity: 60 }] }, physique: null, luck: 50, manual: 'blazingSunArt', path: 'jian' });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.player.stage = 1;
  g.invalidate();
  return g;
}

const found = (g: Game, ...ids: (keyof typeof ROUTE_BY_ID)[]) => {
  g.state.legacy.routes = { found: [...ids], done: {}, clues: {} };
};

describe('finding a route', () => {
  it('its three clues count only once the road has come far enough, and the find is kept for every life', () => {
    const g = game(1, 3);
    const s = g.state;
    s.stats.opportunitiesResolved = 5;
    tickRoutes(g);
    // Core Formation: the Qi road is not at Nascent Soul, so nothing counts yet.
    s.stats.opportunitiesResolved = 6;
    tickRoutes(g);
    expect(s.legacy.routes?.clues.nineTurnCore).toBeUndefined();
    s.player.realm = 4;
    tickRoutes(g);
    expect(s.legacy.routes!.clues.nineTurnCore).toEqual({ step: 0, from: 6 });
    s.stats.opportunitiesResolved = 7;
    tickRoutes(g);
    expect(s.legacy.routes!.clues.nineTurnCore!.step).toBe(1);
    s.stats.secretRealmClears = (s.stats.secretRealmClears ?? 0) + 1;
    tickRoutes(g);
    s.stats.dungeonClears = (s.stats.dungeonClears ?? 0) + 1;
    tickRoutes(g);
    expect(s.legacy.routes!.found).toEqual(['nineTurnCore']);
    // Found is not taken up: that is its own action.
    expect(s.routes?.nineTurnCore).toBeUndefined();
    endLife(g, 'voluntary');
    expect(rebirthState(g.state)!.legacy.routes!.found).toEqual(['nineTurnCore']);
  });
});

describe('a Body Road walked to its end', () => {
  it('counts the Unbroken Frame’s trial clue, since no trial is left to pass', () => {
    const g = game(1, 20);
    const s = g.state;
    s.bodyRoad.realm = BODY_TOP;
    s.legacy.routes = { found: [], done: {}, clues: { unbrokenFrame: { step: 1, from: s.stats.temperingTrials ?? 0 } } };
    tickRoutes(g);
    expect(s.legacy.routes!.clues.unbrokenFrame!.step).toBe(2);
  });
});

describe('taking a route up', () => {
  it('needs it found and the road ready; while under way the road waits; set aside, it goes on; resumed, nothing passed is lost', () => {
    const g = game();
    expect(commitBlocker(g.state, 'nineTurnCore')).toMatch(/Not found/);
    found(g, 'nineTurnCore');
    g.state.player.realm = 3;
    expect(commitBlocker(g.state, 'nineTurnCore')).toMatch(/Nascent Soul/);
    g.state.player.realm = 4;
    expect(g.commitRoute('nineTurnCore')).toBe(true);
    expect(roadHeld(g.state, 'qi')?.id).toBe('nineTurnCore');
    expect(breakthroughChance(g, []).requirements.some((r) => !r.met && /Nine-Turn Core is under way/.test(r.label))).toBe(true);
    g.state.routes!.nineTurnCore!.trial = 1;
    expect(g.suspendRoute('nineTurnCore')).toBe(true);
    expect(roadHeld(g.state, 'qi')).toBeNull();
    expect(breakthroughChance(g, []).requirements.some((r) => /Nine-Turn/.test(r.label))).toBe(false);
    // A realm gained while it is set aside changes what a recasting asks, not what was passed.
    const before = recastCost(g.state);
    g.state.player.realm = 5;
    expect(recastCost(g.state)).toBeGreaterThan(before);
    expect(g.resumeRoute('nineTurnCore')).toBe(true);
    expect(g.state.routes!.nineTurnCore!.trial).toBe(1);
    // One route a road a life: taken up already.
    expect(commitBlocker(g.state, 'nineTurnCore')).toMatch(/Already/);
  });
});

describe('the Nine-Turn Core', () => {
  it('a recasting spends a stated share of the stage’s qi; a crack loses the trial’s turns, never a passed trial; each turn raises the purity cap', () => {
    const g = game(3);
    found(g, 'nineTurnCore');
    g.commitRoute('nineTurnCore');
    const s = g.state;
    expect(recastCost(s)).toBe(Math.round(currentRequirement(s) * RECAST_QI_SHARE));
    const cap0 = purityCap(g);
    let fails = 0;
    let checkpoint = 0;
    for (let i = 0; i < 200 && s.routes!.nineTurnCore!.status !== 'done'; i++) {
      s.player.cultivation = recastCost(s) * 2;
      const run = s.routes!.nineTurnCore!;
      const trialBefore = run.trial;
      const qiBefore = s.player.cultivation;
      const r = g.recastCore()!;
      // The qi it spends is the stage's own cultivated qi, held or cracked.
      expect(qiBefore - s.player.cultivation).toBe(r.cost);
      if (!r.ok) {
        fails++;
        expect(run.step).toBe(0);
        expect(run.trial).toBe(trialBefore);
      }
      checkpoint = Math.max(checkpoint, run.trial);
      expect(run.trial).toBeGreaterThanOrEqual(checkpoint);
      expect(purityCap(g)).toBe(cap0 + turnsCast(s));
    }
    expect(s.routes!.nineTurnCore!.status).toBe('done');
    expect(fails).toBeGreaterThan(0);
    expect(purityCap(g)).toBe(cap0 + 9);
  });

  it('the Deep Well Scripture steadies a recasting, and is never needed', () => {
    const g = game();
    found(g, 'nineTurnCore');
    g.commitRoute('nineTurnCore');
    const without = recastChance(g.state);
    g.state.player.learnedManuals.push('deepWellScripture');
    g.state.player.manual = 'deepWellScripture';
    expect(recastChance(g.state)).toBeGreaterThan(without);
    expect(without).toBeGreaterThan(0.5);
  });

  it('the late Heaven-Splitting Breath steadies a recasting as the Deep Well Scripture does', () => {
    const g = game();
    found(g, 'nineTurnCore');
    g.commitRoute('nineTurnCore');
    const without = recastChance(g.state);
    g.state.player.learnedManuals.push('heavenSplittingBreath');
    g.state.player.manual = 'heavenSplittingBreath';
    expect(recastChance(g.state)).toBeGreaterThan(without);
  });
});

describe('finishing a route', () => {
  it('gives the life reward and art this life, and the rebirth benefit once, from the next life on', () => {
    const g = game();
    found(g, 'unbrokenFrame');
    g.state.bodyRoad.realm = 8;
    g.commitRoute('unbrokenFrame');
    const run = g.state.routes!.unbrokenFrame!;
    for (let i = 0; i < 400 && run.status !== 'done'; i++) {
      g.state.bodyRoad.injurySec = 0;
      g.standFrame();
    }
    expect(run.status).toBe('done');
    expect(g.state.legacy.routes!.done.unbrokenFrame).toBe(g.state.legacy.lives);
    const sources = routeModifierSources(g.state).map((x) => x.source);
    expect(sources).toContain('The Unbroken Frame (finished)');
    // Not the rebirth benefit in the life it was finished in.
    expect(sources.some((x) => /a past life/.test(x))).toBe(false);
    endLife(g, 'voluntary');
    const next = Game.fromState(rebirthState(g.state)!, 'test', 0);
    expect(next.state.routes).toBeUndefined();
    const after = routeModifierSources(next.state).map((x) => x.source);
    expect(after).toEqual(['The Unbroken Frame (a past life)']);
    // The first finish is kept: a later one does not move it.
    expect(next.state.legacy.routes!.done.unbrokenFrame).toBe(g.state.legacy.lives);
  });

  it('a failed stand injures the Body Road for the time it says, and the next waits for it', () => {
    const g = game(2);
    found(g, 'unbrokenFrame');
    g.state.bodyRoad.realm = 8;
    g.commitRoute('unbrokenFrame');
    let failed = false;
    for (let i = 0; i < 200 && !failed; i++) {
      g.state.bodyRoad.injurySec = 0;
      g.state.routes!.unbrokenFrame!.trial = 2;
      g.state.routes!.unbrokenFrame!.status = 'active';
      failed = g.standFrame()?.stood === false;
    }
    expect(failed).toBe(true);
    expect(g.state.bodyRoad.injurySec).toBe(6 * 3600);
    expect(g.standFrame()).toBeNull();
  });

  it('the Frame holds once against a killing blow, and only with the route finished', () => {
    // A rabbit with a killing blow, for this test only: every blow it lands would end you.
    const rabbit = MONSTERS.spiritRabbit;
    const attack = rabbit.attack;
    const run = (finished: boolean) => {
      const g = newSimGame(1);
      if (finished) g.state.routes = { unbrokenFrame: { status: 'done', trial: 3, step: 0 } };
      g.state.autoHeal.itemId = null;
      g.startCombat('azureFoothills', 'spiritRabbit');
      g.catchUp(g.state.lastUpdate + 3 * 60 * 1000);
      return { holds: g.state.log.filter((l) => /The Frame holds/.test(l.text)).length, fell: g.state.stats.defeats ?? 0 };
    };
    try {
      rabbit.attack = 1e9;
      const without = run(false);
      const withIt = run(true);
      expect(without.holds).toBe(0);
      expect(without.fell).toBeGreaterThan(0);
      // It holds once against each foe: every blow of this rabbit kills, so a fall at all means the
      // same foe's next blow went through. Each new rabbit is a new fight, and it holds again.
      expect(withIt.holds).toBeGreaterThanOrEqual(1);
      expect(withIt.fell).toBeGreaterThan(0);
      expect(withIt.holds).toBeGreaterThanOrEqual(withIt.fell);
    } finally {
      rabbit.attack = attack;
    }
  }, 60_000);
});

describe('the Lantern in the Dreaming Sea', () => {
  it('each room’s trick is told before you answer; the answer that fits it holds far more often; a failure costs the Clarity it says', () => {
    const g = game(4, 8);
    found(g, 'dreamingLantern');
    g.state.soul.rank = 6;
    g.state.soul.clarity = 100;
    expect(g.commitRoute('dreamingLantern')).toBe(true);
    const demons = g.state.routes!.dreamingLantern!.demons!;
    expect([...demons].sort()).toEqual(['copies', 'hides', 'splits']);
    const trick = roomDemon(g.state)!;
    const right = ANSWER_FOR[trick];
    const wrong = (['still', 'raise', 'shadow'] as const).find((a) => a !== right)!;
    expect(lanternChance(g.state, right)).toBeGreaterThan(0.9);
    expect(lanternChance(g.state, wrong)).toBe(LANTERN_WRONG);
    // A wrong answer, tried until it fails: Clarity falls by what it says, and the room stays.
    let r = g.descendLantern(wrong);
    while (r?.lit) {
      g.state.routes!.dreamingLantern!.trial = 0;
      g.state.soul.clarity = 100;
      r = g.descendLantern(wrong);
    }
    expect(g.state.soul.clarity).toBe(100 - LANTERN_FAIL_CLARITY);
    expect(roomDemon(g.state)).toBe(trick);
  });

  it('the late soul methods: Heaven-Pressing Will steadies a room, and a method held gives and costs what it says', () => {
    const g = game(4, 8);
    found(g, 'dreamingLantern');
    g.state.soul.rank = 6;
    g.state.soul.clarity = 0;
    g.commitRoute('dreamingLantern');
    const right = ANSWER_FOR[roomDemon(g.state)!];
    const without = lanternChance(g.state, right);
    g.state.player.foundMethods = [...(g.state.player.foundMethods ?? []), 'sm_heavenPressingWill', 'sm_thousandMirrorReflection'];
    g.state.soul.method = 'sm_heavenPressingWill';
    expect(lanternChance(g.state, right)).toBeGreaterThan(without);
    g.state.soul.method = 'sm_thousandMirrorReflection';
    const held = soulModifierSources(g.state).find((x) => x.source.startsWith('Thousand-Mirror Reflection'))!;
    expect(held.modifiers).toEqual(expect.arrayContaining([{ key: 'insightPct', value: 20 }, { key: 'attackPct', value: -6 }]));
  });
});

describe('a route kept through a save', () => {
  it('what is passed and found survives save and load', () => {
    const g = game();
    found(g, 'nineTurnCore');
    g.commitRoute('nineTurnCore');
    g.state.routes!.nineTurnCore!.trial = 2;
    g.state.routes!.nineTurnCore!.step = 1;
    const back = deserialize(serialize(g.state))!;
    expect(back.routes!.nineTurnCore).toEqual({ status: 'active', trial: 2, step: 1 });
    expect(back.legacy.routes!.found).toEqual(['nineTurnCore']);
  });
});

describe('the story remembers a finished route', () => {
  it('a route finished this life opens its own way of taking a choice, which is that choice for everything after', () => {
    const g = game(1, 11);
    const s = g.state;
    const beat = STORY_BEAT_BY_ID.a4_lin_choice;
    s.story.queue = [beat.id];
    expect(earnedChoices(s, beat)).toHaveLength(0);
    expect(chooseBeat(g, 'spare', 'dreamingLantern')).toBe(false);
    s.routes = { dreamingLantern: { status: 'done', trial: 3, step: 0 } };
    expect(earnedChoices(s, beat).map((e) => e.route)).toEqual(['dreamingLantern']);
    expect(chooseBeat(g, 'spare', 'dreamingLantern')).toBe(true);
    // Recorded as the choice it is, so every road the story takes from "spare" is the same.
    expect(s.story.choices.a4_lin_choice).toBe('spare');
    expect(s.story.earned).toEqual({ a4_lin_choice: 'dreamingLantern' });
    expect(choiceResult(s, beat, beat.choices!.find((c) => c.id === 'spare')!)[0]).toMatch(/lantern/);
  });

  it('a save that passed the scene before keeps its choice and its words', () => {
    const g = game(1, 12);
    const s = g.state;
    s.story.seen.push('a4_lin_choice');
    s.story.choices.a4_lin_choice = 'strike';
    const beat = STORY_BEAT_BY_ID.a4_lin_choice;
    const back = deserialize(serialize(s))!;
    expect(back.story.choices.a4_lin_choice).toBe('strike');
    expect(choiceResult(back, beat, beat.choices!.find((c) => c.id === 'strike')!)).toEqual(beat.choices!.find((c) => c.id === 'strike')!.result);
  });
});

describe('the new manuals', () => {
  it('a path’s own body method is learned from its scroll, gives all of itself on its path, half elsewhere, cost and all', () => {
    const g = game();
    const s = g.state;
    addItem(s, 'scroll_pm_jian_swordSpineTempering', 1);
    g.readManual('scroll_pm_jian_swordSpineTempering');
    expect(knownBodyMethods(s)).toContain('pm_jian_swordSpineTempering');
    const onPath = bodyMethodModifiersFor(s, 'pm_jian_swordSpineTempering');
    expect(onPath.some((m) => m.value < 0)).toBe(true);
    s.player.activePath = 'dao';
    const off = bodyMethodModifiersFor(s, 'pm_jian_swordSpineTempering');
    for (let i = 0; i < onPath.length; i++) expect(off[i].value).toBeCloseTo(onPath[i].value * PATH_METHOD_OFF_PATH, 0);
  });

  it('every qi manual of the tier says what it costs, and every new scroll is found somewhere', () => {
    const tiers = Object.values(MANUALS).filter((m) => m.own);
    expect(tiers).toHaveLength(9);
    for (const m of tiers) {
      expect(m.own?.drawback, m.id).toBeTruthy();
      expect(m.modifiers.some((x) => x.value < 0), m.id).toBe(true);
    }
    for (const sc of PATH_MANUAL_SCROLLS) {
      const where =
        sc.source === 'boss'
          ? Object.values(MONSTERS).filter((m) => m.boss && m.loot.some((l) => l.itemId === sc.itemId))
          : SECTS.filter((x) => x.library.some((l) => l.itemId === sc.itemId));
      expect(where.length, sc.itemId).toBeGreaterThan(0);
      // A boss scroll falls in its own realm or the first above it with a boss: reachable while it is useful.
      if (sc.source === 'boss') expect((where[0] as (typeof MONSTERS)[string]).realm - sc.realm, sc.itemId).toBeLessThanOrEqual(1);
    }
    expect(PATH_MANUAL_SCROLLS).toHaveLength(9 + 14 + 6);
  });
});
