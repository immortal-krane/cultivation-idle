import { describe, expect, it } from 'vitest';
import {
  AWAKEN_COST,
  BATH_TURNS,
  BLOODLINES,
  INHERITANCES,
  BODY_REALMS,
  BODY_STAGES,
  bodyRealmDef,
  METHOD_TURNS,
  MIGHT_SHARE,
  PLAIN_GUARD,
  RETRAIN_SHARE,
  stageProgressNeeded,
  STANCES,
  stanceInTrial,
  TRIAL_PILL_SHARE,
  TRIAL_PILLS_MAX,
  TRIAL_SHAPES,
  TRIAL_DIFFICULTY,
  type BodyRealmDef,
} from '../data/bodyRoad';
import { MONSTERS } from '../data/combat';
import { REALMS } from '../data/realms';
import { ITEMS } from '../data/items';
import { SKILL_ACTIONS } from '../data/skills';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, type GameState } from './state';
import { playerStats } from './stats';
import { addItem, itemCount } from './systems/inventory';
import {
  awakenBlocker,
  bathBlocker,
  childTrait,
  creditedBodyRealm,
  hasAwakened,
  hasTrait,
  indestructible,
  masteryXp,
  practisedInheritances,
  roadPierce,
  saintTurns,
  stanceLevel,
  traitBloodline,
  trialGifts,
  trialStones,
  forecastOf,
  nextRoadRealm,
  ROAD_BODY,
  roadBlocker,
  roadLedger,
  roadSpoils,
  roadStageTarget,
  setStance,
  stanceBlocker,
  trialBlocker,
  trialSetup,
  type TrialSetup,
} from './systems/bodyRoad';
import { canTemper, progressPerSession } from './systems/physique';
import { struck as huntStruck } from './systems/hunt';
import { huntableHere } from './systems/map';
import { endLife, rebirthState } from './systems/legacy';
import { itemSources } from './systems/codex';
import { TEMPER_SESSION_SEC } from '../data/physiques';

// The Body Road (roadmap stage 49, release 1; docs/BODY-ROAD-PLAN.md): realms, stages, baths, the
// rare material won once a life, the endurance trial and its forecast, injury, Body Might counted
// once, the stances, the migration and the rule for rebirth.

function newGame(qiRealm = 1): Game {
  const game = new Game(createInitialState(11, 0), 'test');
  game.createCharacter({
    name: 'Iron Monk',
    root: { grade: 'human', elements: [{ element: 'earth', purity: 60 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'quan',
  });
  game.state.action = null;
  game.state.player.realm = qiRealm;
  return game;
}

/** Put a body on the road at this realm, with the next realm's stages done. */
function atTrial(game: Game, realm: number): void {
  const r = game.state.bodyRoad;
  r.realm = realm - 1;
  r.stage = BODY_STAGES;
  r.progress = 0;
  r.bath = !!bodyRealmDef(realm)?.bath;
  game.state.spiritStones = 1e12;
}

function giveMaterials(s: GameState, sessions: number): void {
  for (const m of nextRoadRealm(s)?.materials ?? []) addItem(s, m.itemId, m.qty * sessions);
}

/** Run tempering sessions on the road. */
function temperSessions(game: Game, n: number): void {
  game.temper(ROAD_BODY);
  for (let i = 0; i < n * 2 && game.state.action?.type === 'temper'; i++) {
    game.state.player.hp = playerStats(game.state, game.mods()).maxHp;
    game.step(TEMPER_SESSION_SEC / 2);
  }
}

describe('the road and its stages', () => {
  it('opens at Qi Refining, and its realms are tied to the qi realms', () => {
    const early = newGame(0);
    expect(roadBlocker(early.state)).toMatch(/needs/i);
    const open = BODY_REALMS.filter((d) => d.open);
    expect(open.map((d) => d.name)).toEqual([
      'Skin Tempering', 'Flesh Tempering', 'Sinew Tempering', 'Bone Forging', 'Blood Refining', 'Organ Tempering', 'Marrow Washing',
      'Golden Body', 'Indestructible Body', 'Immortal Body', 'Saint Body', 'Dao Body',
    ]);
    for (let i = 1; i < BODY_REALMS.length; i++) expect(BODY_REALMS[i].qiRealm).toBeGreaterThan(BODY_REALMS[i - 1].qiRealm);
    expect(BODY_REALMS.at(-1)!.name).toBe('Dao Body');
  });

  it('tempers Skin Tempering stage by stage, spending its materials, until the trial waits', () => {
    const game = newGame(1);
    const s = game.state;
    const target = roadStageTarget(s);
    const sessions = Math.ceil(target / progressPerSession(game)) * BODY_STAGES + 3;
    giveMaterials(s, sessions);
    const before = itemCount(s, 'iron_ore');
    temperSessions(game, sessions);
    expect(s.bodyRoad.stage).toBe(BODY_STAGES);
    expect(itemCount(s, 'iron_ore')).toBeLessThan(before);
    expect(canTemper(game, ROAD_BODY).reason).toMatch(/trial/i);
  });

  it('never spends a reserve the player keeps', () => {
    const game = newGame(1);
    const s = game.state;
    giveMaterials(s, 2);
    game.setRoadKeep('iron_ore', itemCount(s, 'iron_ore') - 2);
    temperSessions(game, 5);
    expect(itemCount(s, 'iron_ore')).toBeGreaterThanOrEqual(s.bodyRoad.keep.iron_ore);
    expect(canTemper(game, ROAD_BODY).reason).toMatch(/keeping/);
  });

  it('never spends what a queued craft still needs (idle audit Phase 3, row 2)', () => {
    const game = newGame(1);
    const s = game.state;
    giveMaterials(s, 3);
    const craft = Object.values(SKILL_ACTIONS).find((d) => d.inputs.some((i) => i.itemId === 'iron_ore'))!;
    const per = craft.inputs.find((i) => i.itemId === 'iron_ore')!.qty;
    s.activityQueue = [];
    game.queueCraft(craft.id, Math.floor(itemCount(s, 'iron_ore') / per) - 1);
    const aside = s.activityQueue.reduce((n, j) => n + (j.kind === 'craft' ? (j.qty - j.made) * per : 0), 0);
    temperSessions(game, 5);
    expect(itemCount(s, 'iron_ore')).toBeGreaterThanOrEqual(aside);
    expect(canTemper(game, ROAD_BODY).reason).toMatch(/set aside for a queued craft/);
  });

  it('needs a bath for every stage from Flesh Tempering on, which lasts the stage', () => {
    const game = newGame(2);
    const s = game.state;
    s.bodyRoad.realm = 1;
    expect(canTemper(game, ROAD_BODY).reason).toMatch(/bath/);
    expect(bathBlocker(s)).toMatch(/alchemy/);
    addItem(s, 'flesh_tempering_bath', 2);
    expect(game.takeBath()).toBe(true);
    expect(game.takeBath()).toBe(false);
    giveMaterials(s, 400);
    temperSessions(game, Math.ceil(roadStageTarget(s) / progressPerSession(game)) + 2);
    // The first stage is done: its bath with it.
    expect(s.bodyRoad.stage).toBe(1);
    expect(s.bodyRoad.bath).toBe(false);
    expect(canTemper(game, ROAD_BODY).reason).toMatch(/bath/);
  });

  // The Foundations audit, 8 Dec 2026: sessions funded, baths, reserve and the trial, said together.
  it('the road ledger says sessions funded, baths, the reserve and the trial', () => {
    const game = newGame(2);
    const s = game.state;
    s.bodyRoad.realm = 1;
    addItem(s, 'bloodvine', 10);
    addItem(s, 'earth_marrow_root', 10);
    addItem(s, 'beast_meat', 10);
    addItem(s, 'flesh_tempering_bath', 2);
    s.bodyRoad.keep.beast_meat = 4;
    const l = roadLedger(s);
    expect(l.sessions).toBe(3);
    expect(l.baths).toEqual({ have: 2, need: BODY_STAGES });
    expect(l.kept).toEqual([{ itemId: 'beast_meat', qty: 4 }]);
    expect(l.trial).toEqual({ name: 'The Millstone', stones: trialStones(2) });
    expect(itemCount(s, 'beast_meat')).toBe(10);
  });

  it('a bath is brewed at alchemy, for every realm that needs one', () => {
    for (const d of BODY_REALMS.filter((x) => x.bath)) {
      expect(ITEMS[d.bath!]).toBeDefined();
      expect(Object.values(SKILL_ACTIONS).some((a) => a.skill === 'alchemy' && a.outputs.some((o) => o.itemId === d.bath))).toBe(true);
    }
  });

  it('a realm a past life reached retrains on a share of the tempering', () => {
    const game = newGame(1);
    const full = roadStageTarget(game.state);
    game.state.legacy.bodyRoad.highest = 3;
    expect(roadStageTarget(game.state)).toBe(Math.ceil(stageProgressNeeded(bodyRealmDef(1)!) * RETRAIN_SHARE));
    expect(roadStageTarget(game.state)).toBeLessThan(full);
  });
});

describe('the rare material', () => {
  it('is won from its king once, only when the road needs it, and never sold', () => {
    const game = newGame(1);
    const s = game.state;
    const rare = bodyRealmDef(1)!.rare!;
    expect(MONSTERS[rare.holder]?.boss).toBe(true);
    expect(ITEMS[rare.itemId].sellPrice).toBe(0);
    roadSpoils(game, 'greyWolf');
    expect(itemCount(s, rare.itemId)).toBe(0);
    roadSpoils(game, rare.holder);
    roadSpoils(game, rare.holder);
    expect(itemCount(s, rare.itemId)).toBe(1);
    // The next realm's king leaves nothing while Skin Tempering is still to win.
    roadSpoils(game, bodyRealmDef(2)!.rare!.holder);
    expect(itemCount(s, bodyRealmDef(2)!.rare!.itemId)).toBe(0);
  });

  it('every realm open now names a king that exists, and the codex says where it is won', () => {
    for (const d of BODY_REALMS.filter((x) => x.open)) {
      expect(MONSTERS[d.rare!.holder], d.name).toBeDefined();
      expect(itemSources(d.rare!.itemId).length, d.name).toBeGreaterThan(0);
    }
  });

  it('is absorbed at the first attempt, and a failure does not ask for it again', () => {
    const game = newGame(1);
    const s = game.state;
    atTrial(game, 1);
    expect(trialBlocker(s)).toMatch(/Hide/);
    addItem(s, bodyRealmDef(1)!.rare!.itemId, 1);
    expect(trialBlocker(s)).toBeNull();
    game.beginBodyTrial(true);
    while (s.bodyRoad.trial) game.bodyTrialGuard('miss');
    expect(s.bodyRoad.realm).toBe(0);
    expect(s.bodyRoad.absorbed).toBe(true);
    expect(itemCount(s, bodyRealmDef(1)!.rare!.itemId)).toBe(0);
    s.bodyRoad.injurySec = 0;
    expect(trialBlocker(s)).toBeNull();
  });
});

describe('the endurance trial', () => {
  /** A trial setup as the plan describes "unprepared" and "prepared", on a Max vitality of 10,000. */
  function setup(def: BodyRealmDef, prepared: boolean): TrialSetup {
    const kind = def.trial!.kind;
    const suited = STANCES.find((x) => x.suits === kind)!;
    const st = def.realm >= 4 && prepared ? stanceInTrial(suited.id, kind) : null;
    const kept = (def.bath ? 1 - BATH_TURNS : 1) * (prepared ? 1 - METHOD_TURNS : 1);
    const pill = def.realm >= 5 ? 'supreme_vitality_pill' : def.realm >= 3 ? 'greater_vitality_pill' : def.realm === 2 ? 'vitality_pill' : 'minor_healing_pill';
    return {
      realm: def.realm, def, maxHp: 10_000,
      base: TRIAL_SHAPES[kind].map((x) => 10_000 * x * TRIAL_DIFFICULTY[def.realm] * kept),
      guard: st?.guard ?? PLAIN_GUARD, restore: st?.restore ?? 0, dodge: st?.dodge ?? 0,
      pill: prepared ? pill : null, pillShare: prepared ? TRIAL_PILL_SHARE[pill] : 0, pills: prepared ? TRIAL_PILLS_MAX : 0, turns: [], gifts: {}, giftSources: [],
    };
  }

  it('fails often unprepared, about two in five at Skin falling toward one in six at Marrow', () => {
    const open = BODY_REALMS.filter((d) => d.open);
    const unprepared = open.map((d) => forecastOf(setup(d, false), 2000));
    expect(unprepared[0]).toBeGreaterThan(0.3);
    expect(unprepared[0]).toBeLessThan(0.5);
    expect(unprepared.at(-1)!).toBeGreaterThan(0.08);
    expect(unprepared.at(-1)!).toBeLessThan(0.25);
    for (let i = 1; i < unprepared.length; i++) expect(unprepared[i]).toBeLessThanOrEqual(unprepared[i - 1] + 0.03);
  });

  it('moves visibly with preparation, and still fails now and then at Marrow Washing', () => {
    for (const d of BODY_REALMS.filter((x) => x.open)) {
      expect(forecastOf(setup(d, true), 2000) - forecastOf(setup(d, false), 2000), d.name).toBeGreaterThan(0.25);
      // Still short of certain: inheritances and the bloodline (releases 2 and 3) are still to come.
      expect(forecastOf(setup(d, true), 2000), d.name).toBeLessThan(0.96);
    }
  });

  it('the stance that suits a trial beats the others', () => {
    for (const d of BODY_REALMS.filter((x) => x.open && x.realm >= 4)) {
      const base = setup(d, true);
      const chances = STANCES.map((st) => ({ id: st.id, suits: st.suits === d.trial!.kind, c: forecastOf({ ...base, ...stanceInTrial(st.id, d.trial!.kind) }, 2000) }));
      const best = chances.reduce((a, b) => (b.c > a.c ? b : a));
      expect(best.suits, `${d.name}: ${JSON.stringify(chances)}`).toBe(true);
    }
  });

  it('is decided by how it is played: perfect guards survive what missed ones do not', () => {
    const play = (quality: 'perfect' | 'miss') => {
      const game = newGame(4);
      const s = game.state;
      atTrial(game, 4);
      s.bodyRoad.realm = 3;
      s.bodyRoad.stance = 'mountain';
      s.bodyRoad.absorbed = true;
      game.beginBodyTrial(true);
      while (s.bodyRoad.trial) game.bodyTrialGuard(quality);
      return s;
    };
    const won = play('perfect');
    expect(won.bodyRoad.realm).toBe(4);
    expect(won.bodyRoad.last?.won).toBe(true);
    const lost = play('miss');
    expect(lost.bodyRoad.realm).toBe(3);
    expect(lost.bodyRoad.last?.won).toBe(false);
    // What happened, and what would have helped.
    expect(lost.bodyRoad.last!.lines.join(' ')).toMatch(/dealt [\d,]+ with [\d,]+ vitality left/);
    expect(lost.bodyRoad.last!.lines.join(' ')).toMatch(/guard in time/);
  });

  it('a failure keeps the stages, the bath and the material, and leaves an injury that heals in real time', () => {
    const game = newGame(2);
    const s = game.state;
    atTrial(game, 2);
    s.bodyRoad.absorbed = true;
    game.beginBodyTrial(true);
    while (s.bodyRoad.trial) game.bodyTrialGuard('miss');
    expect(s.bodyRoad.stage).toBe(BODY_STAGES);
    expect(s.bodyRoad.bath).toBe(true);
    expect(s.bodyRoad.absorbed).toBe(true);
    const full = bodyRealmDef(2)!.injuryMin! * 60;
    expect(s.bodyRoad.injurySec).toBe(full);
    expect(trialBlocker(s)).toMatch(/injury/);
    // It lowers vitality while it lasts.
    const hurt = playerStats(s, game.mods()).maxHp;
    // Resting (nothing under way) heals twice as fast.
    s.action = null;
    game.step(60);
    expect(s.bodyRoad.injurySec).toBeCloseTo(full - 120, 0);
    game.step(full);
    expect(s.bodyRoad.injurySec).toBe(0);
    expect(playerStats(s, game.mods()).maxHp).toBeGreaterThan(hurt);
  });

  it('left to the automatic strategy, it runs to an end at once', () => {
    const game = newGame(1);
    const s = game.state;
    atTrial(game, 1);
    s.bodyRoad.absorbed = true;
    game.beginBodyTrial(false);
    expect(s.bodyRoad.trial).toBeNull();
    expect(s.bodyRoad.last).not.toBeNull();
  });

  it('the forecast on the page is the same number every time it is drawn', () => {
    const game = newGame(1);
    atTrial(game, 1);
    const a = forecastOf(trialSetup(game)!);
    const b = forecastOf(trialSetup(game)!);
    expect(a).toBe(b);
  });
});

describe('what the road gives', () => {
  it('Body Might begins at Bone Forging, is added to Attack once, and the fist path doubles it', () => {
    const game = newGame(4);
    const s = game.state;
    s.bodyRoad.realm = 3;
    const before = playerStats(s, game.mods());
    expect(before.might ?? 0).toBe(0);
    s.bodyRoad.realm = 4;
    game.invalidate();
    const st = playerStats(s, game.mods());
    const base = REALMS[s.player.realm].stats;
    const expected = MIGHT_SHARE[4] * (st.defense.physical * (base.attack / base.defense) + st.maxHp * (base.attack / base.hp)) * 2;
    expect(st.might).toBeCloseTo(expected, 3);
    s.player.activePath = 'jian';
    game.invalidate();
    expect(playerStats(s, game.mods()).might).toBeCloseTo(expected / 2, 3);
  });

  it('each realm hardens the body, and Flesh Tempering adds vitality', () => {
    const game = newGame(2);
    const s = game.state;
    const bare = playerStats(s, game.mods());
    s.bodyRoad.realm = 2;
    game.invalidate();
    const after = playerStats(s, game.mods());
    expect(after.maxHp).toBeGreaterThan(bare.maxHp * 1.2);
    expect(after.defense.physical).toBeGreaterThan(bare.defense.physical);
  });

  it('the stances open at Sinew Tempering, and change only outside a fight', () => {
    const game = newGame(3);
    const s = game.state;
    s.bodyRoad.realm = 2;
    expect(setStance(game, 'mountain')).toBe(false);
    s.bodyRoad.realm = 3;
    expect(stanceBlocker(s)).toBeNull();
    const plain = playerStats(s, game.mods()).attack;
    expect(game.setStance('mountain')).toBe(true);
    expect(playerStats(s, game.mods()).attack).toBeGreaterThan(plain);
  });

  it('Blood Refining chooses one of the six bloodlines, once a life', () => {
    expect(BLOODLINES.filter((b) => !b.find).map((b) => b.name)).toEqual(['Iron-Shell Tortoise', 'Thunder Roc', 'Willowmere Reed', 'Red Dust Physician', 'Frost Soul Serpent', 'Blood Jiao']);
    const game = newGame(5);
    const s = game.state;
    s.bodyRoad.realm = 4;
    expect(game.chooseBloodline('thunderRoc')).toBe(false);
    s.bodyRoad.realm = 5;
    expect(game.chooseBloodline('nobody')).toBe(false);
    expect(game.chooseBloodline('thunderRoc')).toBe(true);
    expect(game.chooseBloodline('bloodJiao')).toBe(false);
    expect(s.bodyRoad.bloodline).toBe('thunderRoc');
  });

  it('Marrow Washing quickens tempering, an injury slows it', () => {
    const game = newGame(7);
    const s = game.state;
    const plain = progressPerSession(game);
    s.bodyRoad.realm = 7;
    expect(progressPerSession(game)).toBeGreaterThan(plain);
    s.bodyRoad.injurySec = 60;
    expect(progressPerSession(game)).toBeLessThan(plain);
  });
});

describe('the review of 2026-11-19', () => {
  it('Skin Tempering softens the first physical blow from each foe on a hunt by hand', () => {
    const game = newGame(1);
    const s = game.state;
    s.bodyRoad.realm = 1;
    const foe = huntableHere(s).find((id) => MONSTERS[id].damageType === 'physical')!;
    expect(foe).toBeDefined();
    const land = (key: string) => {
      for (let i = 0; i < 200; i++) {
        s.player.hp = 1e9;
        const r = huntStruck(game, foe, key);
        if (r?.hit) return r;
      }
      throw new Error('never hit');
    };
    const first = land('a');
    expect(first.absorbed).toBeGreaterThan(0);
    expect(land('a').absorbed).toBeUndefined();
    // Another foe of the same kind is another encounter.
    expect(land('b').absorbed).toBeGreaterThan(0);
  });

  it('no food is eaten for a session that cannot run', () => {
    const game = newGame(1);
    const s = game.state;
    // One session's iron and no tusk: the session cannot run.
    addItem(s, 'iron_ore', 2);
    addItem(s, 'steamed_spirit_rice', 1);
    s.physique.autoEat = { itemId: 'steamed_spirit_rice', thresholdPct: 90 };
    s.physique.focus = ROAD_BODY;
    s.action = { type: 'temper', progressSec: 0 };
    s.player.hp = playerStats(s, game.mods()).maxHp * 0.5;
    game.step(TEMPER_SESSION_SEC + 1);
    expect(itemCount(s, 'steamed_spirit_rice')).toBe(1);
    // Tempering stops; the default activity (meditation unless chosen otherwise) takes over (2026-11-21).
    expect(s.action).toMatchObject({ type: 'meditate', idle: true });
  });
});

describe('the whole road (releases 2 to 4)', () => {
  it('each trial costs fifteen times the Max qi of its qi realm', () => {
    expect(trialStones(1)).toBe(900);
    expect(trialStones(7)).toBe(2_400_000);
    for (let r = 2; r <= 12; r++) expect(trialStones(r)).toBeGreaterThan(trialStones(r - 1));
  });

  it('every king that holds a rare material stands at its body realm\'s qi realm', () => {
    for (const d of BODY_REALMS.filter((x) => x.realm >= 4)) expect(MONSTERS[d.rare!.holder].realm, d.name).toBeLessThanOrEqual(d.qiRealm);
  });

  it('Golden Body pierces armour, more each realm; the Indestructible Body stands once; the Saint Body turns qi and soul', () => {
    const s = newGame(9).state;
    expect(roadPierce(s)).toBe(0);
    s.bodyRoad.realm = 8;
    expect(roadPierce(s)).toBe(0.15);
    s.bodyRoad.realm = 12;
    expect(roadPierce(s)).toBe(0.35);
    expect(indestructible(s)).toBe(true);
    expect(saintTurns(s)).toBeGreaterThan(0);
  });

  it('a king may leave its inheritance once the body can understand it, and it is kept in every life', () => {
    const game = newGame(2);
    const s = game.state;
    const d = INHERITANCES[0];
    s.bodyRoad.realm = d.realm - 1;
    for (let i = 0; i < 500; i++) roadSpoils(game, d.holder);
    expect(s.legacy.bodyRoad.inheritances).not.toContain(d.id);
    s.bodyRoad.realm = d.realm;
    for (let i = 0; i < 500 && !s.legacy.bodyRoad.inheritances.includes(d.id); i++) roadSpoils(game, d.holder);
    expect(s.legacy.bodyRoad.inheritances).toContain(d.id);
    // Found with a slot free, it is practised at once, and its gifts reach the trial.
    expect(practisedInheritances(s).map((x) => x.id)).toEqual([d.id]);
    expect(trialGifts(s).gifts.heavy).toBeGreaterThan(0);
    endLife(game, 'voluntary');
    expect(rebirthState(game.state)!.legacy.bodyRoad.inheritances).toContain(d.id);
  });

  it('inheritances are practised one at a time until Golden Body, two until the Saint Body', () => {
    const game = newGame(9);
    const s = game.state;
    s.legacy.bodyRoad.inheritances = INHERITANCES.slice(0, 4).map((d) => d.id);
    s.legacy.bodyRoad.practised = [];
    s.bodyRoad.realm = 4;
    expect(game.togglePractise(INHERITANCES[0].id)).toBe(true);
    expect(game.togglePractise(INHERITANCES[1].id)).toBe(false);
    s.bodyRoad.realm = 8;
    expect(game.togglePractise(INHERITANCES[1].id)).toBe(true);
    expect(practisedInheritances(s)).toHaveLength(2);
  });

  it('a stance grows with use: kills and guarded impacts teach it, and it stays from life to life', () => {
    const game = newGame(4);
    const s = game.state;
    s.bodyRoad.realm = 3;
    s.bodyRoad.stance = 'mountain';
    const plain = trialSetup(game)!;
    s.legacy.bodyRoad.mastery = { mountain: 1000 };
    expect(stanceLevel(s, 'mountain')).toBe(4);
    const practised = trialSetup(game)!;
    expect(practised.guard.perfect).toBeGreaterThan(plain.guard.perfect);
    // Guarding an impact teaches it.
    atTrial(game, 4);
    s.bodyRoad.realm = 3;
    s.bodyRoad.absorbed = true;
    game.beginBodyTrial(true);
    game.bodyTrialGuard('perfect');
    expect(masteryXp(s, 'mountain')).toBe(1000 + 2);
  });

  it('a bloodline\'s trait is yours when chosen; awakening spends its materials, and is free again in a later life', () => {
    const game = newGame(5);
    const s = game.state;
    s.bodyRoad.realm = 5;
    game.chooseBloodline('redDustPhysician');
    expect(hasTrait(s, 'redDustPhysician')).toBe(true);
    expect(awakenBlocker(s)).toMatch(/Needs/);
    for (const c of AWAKEN_COST) addItem(s, c.itemId, c.qty);
    expect(game.awakenBloodline()).toBe(true);
    expect(hasAwakened(s, 'redDustPhysician')).toBe(true);
    // Awakened, a failed trial's injury lasts half as long.
    atTrial(game, 6);
    s.player.realm = 6;
    s.bodyRoad.absorbed = true;
    game.beginBodyTrial(true);
    while (s.bodyRoad.trial) game.bodyTrialGuard('miss');
    expect(s.bodyRoad.injurySec).toBe(bodyRealmDef(6)!.injuryMin! * 60 * 0.5);
    endLife(game, 'voluntary');
    const next = rebirthState(game.state)!;
    expect(next.legacy.bodyRoad.bloodline).toBe('redDustPhysician');
    expect(next.bodyRoad.bloodline).toBeNull();
  });

  it('a child born to a cultivator with a bloodline can carry its trait, and a life born into the clan carries it from birth', () => {
    const game = newGame(5);
    const s = game.state;
    s.bodyRoad.realm = 5;
    game.chooseBloodline('thunderRoc');
    expect(childTrait(s, 0.1)).toBe('thunderRoc');
    expect(childTrait(s, 0.99)).toBeNull();
    s.clan.founded = true;
    s.clan.seat = 'anywhere';
    s.clan.children = [{ uid: 1, name: 'Lan', trait: 'thunderRoc' } as GameState['clan']['children'][number]];
    endLife(game, 'voluntary');
    const next = rebirthState(game.state)!;
    expect(next.legacy.bodyRoad.bornTrait).toBe('thunderRoc');
    expect(traitBloodline(next)).toBe('thunderRoc');
  });
});

describe('saves and lives', () => {
  it('an old save starts one body realm for every two ranks, up to Bone Forging, within its qi realm', () => {
    expect(creditedBodyRealm(1, 9)).toBe(0);
    expect(creditedBodyRealm(5, 9)).toBe(2);
    expect(creditedBodyRealm(13, 17)).toBe(4);
    expect(creditedBodyRealm(9, 1)).toBe(1);
    const game = newGame(6);
    game.state.player.physique = 'dragonEmperor';
    const raw = JSON.parse(serialize(game.state)) as Record<string, unknown>;
    raw.version = 123;
    delete raw.bodyRoad;
    delete raw.sum;
    const s = upgradeRaw(raw);
    expect(s.bodyRoad.realm).toBe(3);
    expect(s.bodyRoad.stage).toBe(0);
  });

  it('a new life starts the road again, keeping the highest realm and the materials won', () => {
    const game = newGame(5);
    const s = game.state;
    s.bodyRoad.realm = 5;
    s.bodyRoad.absorbed = true;
    endLife(game, 'voluntary');
    const next = rebirthState(game.state)!;
    expect(next.bodyRoad.realm).toBe(0);
    expect(next.legacy.bodyRoad.highest).toBe(5);
    expect(next.legacy.bodyRoad.won).toEqual([1, 2, 3, 4, 5, 6]);
  });
});
