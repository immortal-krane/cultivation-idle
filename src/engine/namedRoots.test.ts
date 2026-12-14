import { describe, expect, it } from 'vitest';
import { REALMS } from '../data/realms';
import { CHAOS_PURITY, CHAOS_STAGES, CHAOS_STORM_MULT, CHAOS_SUTRA, TEMPER_CAP, TEMPER_SEC, MAGMA_BATCHES, MAGMA_COOL_SEC, MAGMA_MAX_HEAT, MAGMA_RELEASE_COOLDOWN_SEC, MAGMA_RELEASE_MULT, MAGMA_RELEASE_PER_HEAT, NAMED_ROOT_ACTIONS, STORM_BARK, THUNDERWOOD_FIELDS } from '../data/namedRoots';
import { SKILL_ACTIONS } from '../data/skills';
import { MONSTERS } from '../data/combat';
import { breakthroughChance, elementCompatibility } from './systems/cultivation';
import { disfavourSteps } from './systems/disfavour';
import { addStability } from './systems/circulation';
import { stormSetup } from './systems/tribulation';
import type { Element } from '../data/types';
import { Game } from './game';
import { commandBlocker } from './rankedAscent';
import { deserialize, serialize } from './save';
import { createInitialState, rootLifeStart, type SpiritRoot } from './state';
import { endLife, rebirthState } from './systems/legacy';
import { harvest, isPlotReady } from './systems/farming';
import { itemCount, addItem } from './systems/inventory';
import { onFightWon, springLeft, carriedElements, chooseOrigin, chooseStar, onAskAnswered, onAskLapsed, onGraveOpened, originElement, starNow } from './systems/namedRoots';
import { addKarma } from './systems/karma';
import { STAR_SWITCH_SEC } from '../data/namedRoots';
import { STEAM_WINS, MIRROR_WINS } from '../data/namedRoots';
import { checkNamedRoots, emberHeat, ironRelease, marrowLevel, namedRootSources, onHarvested as harvestHook, onMountainBlow, onSeclusionDone, tideNow, tideTick, vineLeft } from './systems/namedRoots';
import { EMBER_BAND, EMBER_BATCHES, EMBER_CULTIVATION_PCT, EMBER_RISE_SEC, IRON_BLOWS, IRON_CAP, IRON_POWER, JADEVINE_DAY_CAP_SEC, JADEVINE_HARVESTS, JADEVINE_SEC, MARROW_LEVEL_SEC, SPRING_DAY_CAP_SEC, TIDE_SEC, VOID_ART_PCT } from '../data/namedRoots';
import { HOME_REGION, REGION_MAP_BY_ID } from '../data/map';
import { bankVoid, drawVoid, onGuardianFelled, voidQi } from './systems/namedRoots';
import { manualCompatibility } from './systems/cultivation';
import { bindWorldseed, habitableWorlds, onManualChanged, seedWorld, twinLean, twinSources, twinTick, worldseedGoods } from './systems/namedRoots';
import { sanctuarySlots } from './systems/sanctuaries';
import { TWIN_LEAN_HOLD_SEC, TWIN_LEAN_SEC, WORLDSEED_EVERY_SEC, WORLDSEED_STORE } from '../data/namedRoots';
import { awakenBlocker, chaosActive, onFoeFelled, onStageSettled, rootPaceFor, temperRoot, temperTarget, sleepsOnRewrite, magmaForgeSpeedPct, magmaHeat, magmaRelease, namedRootActive, namedRootProgress, onForged, onStormStood } from './systems/namedRoots';
import { completeAction, effectiveInterval } from './systems/skills';
import { CROP_BY_ID } from '../data/farming';
import { growthTarget } from './systems/farming';

// Named roots (the Spirit Roots plan, Release 2): found by a deed for every life, woken one a life,
// asleep while the root does not hold what it needs.

const root = (...elements: Element[]): SpiritRoot => ({
  grade: elements.length === 1 ? 'heavenly' : elements.length === 2 ? 'earth' : elements.length === 3 ? 'human' : elements.length === 4 ? 'mixed' : 'pseudo',
  elements: elements.map((element) => ({ element, purity: 70 })),
});

function newGame(r: SpiritRoot): Game {
  const game = new Game(createInitialState(5, 0), 'test');
  game.createCharacter({ name: 'Rooted', root: r, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  game.state.action = null;
  return game;
}

/** A Magma Root found and woken at Core Formation. */
function magmaGame(): Game {
  const g = newGame(root('fire', 'earth'));
  g.state.player.realm = 3;
  g.state.daos.magma.level = 3;
  g.state.stats.forgedBatches = MAGMA_BATCHES;
  g.update(g.state.lastUpdate + 1000);
  expect(g.awakenNamedRoot('magma')).toBe(true);
  return g;
}

describe('named roots: found for every life, woken one a life', () => {
  it('the Magma Root is found by its deed, and says what is left until then', () => {
    const g = newGame(root('fire', 'earth'));
    g.state.player.realm = 2;
    const magma = () => namedRootProgress(g.state).find((p) => p.def.id === 'magma')!;
    expect(magma().found).toBe(false);
    expect(magma().next).toBe(`Raise the Dao of Magma (0 of 3), and forge ${MAGMA_BATCHES} more batches, and reach Core Formation.`);
    g.state.daos.magma.level = 3;
    g.state.stats.forgedBatches = MAGMA_BATCHES;
    g.state.player.realm = 3;
    g.update(g.state.lastUpdate + 1000);
    expect(magma().found).toBe(true);
    expect(magma().next).toBe('Ready to wake.');
    // A root without Fire and Earth does not find it, whatever else it has done.
    const other = newGame(root('fire', 'water'));
    other.state.player.realm = 3;
    other.state.daos.magma.level = 3;
    other.state.stats.forgedBatches = MAGMA_BATCHES;
    other.update(other.state.lastUpdate + 1000);
    expect(namedRootProgress(other.state).find((p) => p.def.id === 'magma')!.found).toBe(false);
  });

  it('a found root wakes only by choice, one a life, and sleeps if the root lets an element go', () => {
    const g = magmaGame();
    expect(namedRootActive(g.state, 'magma')).toBe(true);
    // One a life: a second found root cannot wake beside it.
    g.state.legacy.rootsFound!.push('thunderwood');
    expect(awakenBlocker(g.state, 'thunderwood')).toBe('Your Magma Root is this life’s named root');
    expect(g.awakenNamedRoot('thunderwood')).toBe(false);
    // A rewritten root that drops Earth puts it to sleep.
    g.state.player.root = root('fire');
    expect(namedRootActive(g.state, 'magma')).toBe(false);
    expect(namedRootProgress(g.state).find((p) => p.def.id === 'magma')!.next).toBe('Asleep: your root no longer holds Fire and Earth.');
  });

  it('a root rewrite says first when it would put the woken root to sleep', () => {
    const g = magmaGame();
    // Earth-Grade becomes Heavenly, letting the weaker of Fire and Earth go.
    g.state.player.root.elements[1].purity = 40;
    expect(sleepsOnRewrite(g.state)?.id).toBe('magma');
    // A Human Root of Fire, Earth and a weaker Water keeps both on rewriting.
    g.state.player.root = { grade: 'human', elements: [{ element: 'fire', purity: 70 }, { element: 'earth', purity: 70 }, { element: 'water', purity: 40 }] };
    expect(sleepsOnRewrite(g.state)).toBeNull();
  });

  it('found lasts through save and rebirth; woken ends with the life', () => {
    const g = magmaGame();
    const loaded = deserialize(serialize(g.state));
    expect(loaded.legacy.rootsFound).toEqual(['magma']);
    expect(loaded.rootLife.named).toBe('magma');
    endLife(g, 'voluntary');
    const next = rebirthState(g.state)!;
    expect(next.legacy.rootsFound).toEqual(['magma']);
    expect(next.rootLife.named).toBeNull();
  });

  it('an old save loads with nothing found and nothing woken', () => {
    const g = newGame(root('fire', 'earth'));
    const raw = JSON.parse(serialize(g.state));
    delete raw.rootLife;
    delete raw.legacy.rootsFound;
    raw.version = 162;
    const loaded = deserialize(JSON.stringify(raw));
    expect(loaded.rootLife).toEqual(rootLifeStart());
    expect(loaded.legacy.rootsFound).toEqual([]);
  });

  it('a ranked season cannot wake a named root', () => {
    expect(commandBlocker({ op: 'awakenNamedRoot', args: ['magma'], at: 0 })).toMatch(/not allowed/);
  });
});

describe('the Magma Root', () => {
  it('forging builds heat to five, which quickens the forge and cools when the forge is cold', () => {
    const g = magmaGame();
    const def = SKILL_ACTIONS.forge_refining_stone;
    addItem(g.state, 'copper_ore', 4 * 10);
    for (let i = 0; i < 7; i++) completeAction(g, def);
    expect(magmaHeat(g.state)).toBeGreaterThan(0);
    for (let i = 0; i < MAGMA_MAX_HEAT + 2; i++) onForged(g);
    expect(magmaHeat(g.state)).toBe(MAGMA_MAX_HEAT);
    expect(magmaForgeSpeedPct(g.state)).toBe(10);
    const hot = effectiveInterval(g, def);
    g.state.rootLife.named = null;
    expect(hot).toBeCloseTo(effectiveInterval(g, def) / 1.1, 6);
    g.state.rootLife.named = 'magma';
    g.state.time.worldSec += MAGMA_COOL_SEC * 2;
    expect(magmaHeat(g.state)).toBe(MAGMA_MAX_HEAT - 2);
  });

  it('a plain strike lets the heat out once a minute, and spends it', () => {
    const g = magmaGame();
    for (let i = 0; i < 3; i++) onForged(g);
    expect(magmaRelease(g)).toBeCloseTo(MAGMA_RELEASE_MULT + 3 * MAGMA_RELEASE_PER_HEAT);
    expect(magmaHeat(g.state)).toBe(0);
    expect(magmaRelease(g)).toBe(1);
    g.state.time.worldSec += MAGMA_RELEASE_COOLDOWN_SEC;
    expect(magmaRelease(g)).toBeCloseTo(MAGMA_RELEASE_MULT);
  });
});

describe('the Thunderwood Root', () => {
  const grown = (g: Game, fields: number) => {
    const crop = CROP_BY_ID.spiritRice;
    for (let i = 0; i < fields; i++) g.state.farming.plots[i] = { crop: crop.id, growthSec: growthTarget(crop), fertilized: false };
  };

  it('is found in a storm stood at Core Formation with a field planted, by a root of Wood and Metal', () => {
    const g = newGame(root('wood', 'metal'));
    g.state.player.realm = 2;
    onStormStood(g, 3);
    expect(g.state.legacy.rootsFound ?? []).toEqual([]);
    grown(g, 1);
    onStormStood(g, 2);
    expect(g.state.legacy.rootsFound ?? []).toEqual([]);
    onStormStood(g, 3);
    expect(g.state.legacy.rootsFound).toEqual(['thunderwood']);
    // Lightning counts, with the Dao of Wood at 3.
    const bolt = newGame(root('lightning'));
    grown(bolt, 1);
    onStormStood(bolt, 3);
    expect(bolt.state.legacy.rootsFound ?? []).toEqual([]);
    bolt.state.daos.wood.level = 3;
    onStormStood(bolt, 3);
    expect(bolt.state.legacy.rootsFound).toEqual(['thunderwood']);
  });

  it('woken, a storm charges up to three fields, whose harvest gives bark and teaches its two recipes', () => {
    const g = newGame(root('wood', 'metal'));
    g.state.player.realm = 3;
    g.state.legacy.rootsFound = ['thunderwood'];
    expect(g.awakenNamedRoot('thunderwood')).toBe(true);
    grown(g, 5);
    onStormStood(g, 4);
    expect(g.state.farming.plots.filter((p) => p.storm)).toHaveLength(THUNDERWOOD_FIELDS);
    expect(isPlotReady(g.state, 0)).toBe(true);
    harvest(g, 0);
    expect(itemCount(g.state, STORM_BARK)).toBeGreaterThan(0);
    expect(g.state.farming.plots[0].storm).toBeFalsy();
    for (const a of NAMED_ROOT_ACTIONS) expect(g.state.legacy.hiddenFound).toContain(a.id);
    // The next storm charges what is planted and not yet charged: one charge a field.
    grown(g, 1);
    onStormStood(g, 4);
    expect(g.state.farming.plots.filter((p) => p.storm)).toHaveLength(5);
  });
});

describe('the Chaos Root', () => {
  const pseudo = (purity = 70) => ({ grade: 'pseudo' as const, elements: (['metal', 'wood', 'water', 'fire', 'earth'] as const).map((element) => ({ element, purity })) });
  const foeOf = (el: string, realm: number) => Object.values(MONSTERS).find((m) => m.element === el && m.realm === realm)!;
  const atSutra = (g: Game) => {
    g.state.player.realm = 4;
    g.state.player.learnedManuals.push(CHAOS_SUTRA);
    g.state.player.manual = CHAOS_SUTRA;
  };
  const hunt = (g: Game, order: string[]) => order.forEach((el) => onFoeFelled(g, foeOf(el, 4)));

  it('meditating under the Sutra tempers the weakest element, a point every ten minutes, up to 85', () => {
    const g = newGame(pseudo(80));
    g.state.player.root.elements[2].purity = 50;
    atSutra(g);
    g.state.action = { type: 'meditate' };
    temperRoot(g, TEMPER_SEC * 3);
    expect(g.state.player.root.elements[2].purity).toBe(53);
    g.state.player.manual = 'azureWoodScripture';
    expect(temperTarget(g.state)).toBeNull();
    g.state.player.manual = CHAOS_SUTRA;
    for (const e of g.state.player.root.elements) e.purity = TEMPER_CAP;
    temperRoot(g, TEMPER_SEC * 5);
    expect(g.state.player.root.elements.every((e) => e.purity === TEMPER_CAP)).toBe(true);
  });

  it('the five phases are hunted in order; one out of turn starts over, and Wood starts it again', () => {
    const g = newGame(pseudo());
    atSutra(g);
    hunt(g, ['wood', 'fire', 'earth']);
    expect(g.state.rootLife.phases).toBe(3);
    hunt(g, ['water']);
    expect(g.state.rootLife.phases).toBe(0);
    hunt(g, ['fire', 'wood']);
    expect(g.state.rootLife.phases).toBe(1);
    // A foe two realms below counts for nothing.
    onFoeFelled(g, foeOf('fire', 2));
    expect(g.state.rootLife.phases).toBe(1);
    hunt(g, ['fire', 'earth', 'metal', 'water']);
    expect(g.state.rootLife.phases).toBe(5);
  });

  it('from a Pseudo Root to an awake Chaos Root, each step said until it is done', () => {
    const g = newGame(pseudo(60));
    g.state.player.root.elements[0].purity = 72;
    const chaos = () => namedRootProgress(g.state).find((p) => p.def.id === 'chaos')!;
    g.state.player.realm = 3;
    expect(chaos().next).toMatch(/^Temper Wood \(60 of 70\), Water \(60 of 70\), Fire \(60 of 70\), Earth \(60 of 70\), and reach Nascent Soul, and learn the Five Elements Primordial Sutra, and settle 3 more stages circulating it, and hunt the five phases in order \(0 of 5, next a Wood foe\)\.$/);
    atSutra(g);
    g.state.action = { type: 'meditate' };
    temperRoot(g, TEMPER_SEC * 40);
    expect(g.state.player.root.elements.every((e) => e.purity >= CHAOS_PURITY)).toBe(true);
    for (let i = 0; i < CHAOS_STAGES; i++) onStageSettled(g);
    hunt(g, ['wood', 'fire', 'earth', 'metal', 'water']);
    g.update(g.state.lastUpdate + 1000);
    expect(chaos().found).toBe(true);
    const before = { pace: rootPaceFor(g.state), fit: elementCompatibility(g.state).mult, steps: disfavourSteps(g.state).length };
    expect(g.awakenNamedRoot('chaos')).toBe(true);
    expect(rootPaceFor(g.state)).toBeCloseTo(before.pace * (2.3 / 1.8));
    expect(elementCompatibility(g.state).mult).toBe(1.5);
    expect(elementCompatibility(g.state).mult).toBeGreaterThan(before.fit);
    expect(disfavourSteps(g.state).length).toBe(before.steps + 1);
    expect(stormSetup(g, 5).rootMult).toBe(CHAOS_STORM_MULT);
    const binding = breakthroughChance(g, []).parts.find((x) => x.label.startsWith('Binding'))!;
    expect(binding.value).toBeCloseTo(-0.08);
    // A purity below 70 again puts it to sleep, and the old pace returns.
    g.state.player.root.elements[0].purity = 69;
    expect(chaosActive(g.state)).toBe(false);
  });
});

describe('the Yin–Yang Twin and Worldseed Roots', () => {
  /** A Twin Root found by its deed and woken, meditating under a fire method mid-level. */
  function twinGame(): Game {
    const g = newGame(root('fire', 'water'));
    const p = g.state.player;
    p.realm = 3;
    p.learnedManuals.push('blazingSunArt', 'flowingRiverSutra', 'waterFireDualCanon');
    p.manual = 'blazingSunArt';
    onStageSettled(g);
    expect(namedRootProgress(g.state).find((r) => r.def.id === 'twin')?.next).toContain('water method');
    p.manual = 'flowingRiverSutra';
    onStageSettled(g);
    g.update(g.state.lastUpdate + 1000);
    expect(g.awakenNamedRoot('twin')).toBe(true);
    g.state.circulation.phase = 'accumulate';
    return g;
  }

  it('a new realm settled and a last level stabilized count toward the Twin Root deed', () => {
    const g = newGame(root('fire', 'water'));
    const p = g.state.player;
    p.realm = 8;
    p.learnedManuals.push('blazingSunArt', 'moonTideClassic');
    // The last level's base steadied to full under fire.
    p.manual = 'blazingSunArt';
    p.stage = REALMS[8].stageNames.length - 1;
    Object.assign(g.state.circulation, { phase: 'stabilize', stability: 0 });
    addStability(g, 100);
    expect(g.state.rootLife.fireStage).toBe(true);
    // The new realm settled under water.
    p.realm = 9;
    p.stage = 0;
    p.manual = 'moonTideClassic';
    Object.assign(g.state.circulation, { phase: 'settle', stability: 0 });
    addStability(g, 100);
    expect(g.state.rootLife.waterStage).toBe(true);
    g.update(g.state.lastUpdate + 1000);
    expect(namedRootProgress(g.state).find((r) => r.def.id === 'twin')?.found).toBe(true);
  });

  it('the Twin Root changes sides for free, steadies in balance, and leans after six hours on one side', () => {
    const g = twinGame();
    const p = g.state.player;
    p.cultivation = 1000;
    g.setManual('blazingSunArt');
    expect(p.cultivation).toBe(1000);
    expect(twinSources(g.state)[0].modifiers).toEqual([{ key: 'stabilityPct', value: 25 }]);
    // Six hours of meditation on the fire side leans the root to it.
    g.state.action = { type: 'meditate' } as typeof g.state.action;
    g.state.rootLife.twinSide = 'fire';
    g.state.rootLife.twinSec = TWIN_LEAN_SEC - 1;
    g.state.rootLife.lean = null;
    twinTick(g, 2);
    expect(twinLean(g.state)).toBe('fire');
    expect(twinSources(g.state)[0].modifiers).toEqual([{ key: 'cultivationPct', value: 10 }]);
    // Changing to water: water runs slower, for two hours, then the lean lets go.
    g.setManual('flowingRiverSutra');
    expect(p.cultivation).toBe(1000);
    expect(twinSources(g.state)[0].modifiers).toEqual([{ key: 'cultivationPct', value: -10 }]);
    g.state.time.worldSec += TWIN_LEAN_HOLD_SEC + 1;
    expect(twinLean(g.state)).toBeNull();
    // The Dual Canon is always in balance; any other method still costs a tenth.
    g.setManual('waterFireDualCanon');
    expect(twinSources(g.state)[0].modifiers[0]).toEqual({ key: 'stabilityPct', value: 25 });
    g.setManual('azureWoodScripture');
    expect(p.cultivation).toBe(900);
  });

  it('leaving the lean side and coming back before two hours keeps the lean', () => {
    const g = twinGame();
    g.state.rootLife.lean = 'fire';
    g.state.rootLife.leanUntil = 0;
    g.state.player.manual = 'flowingRiverSutra';
    onManualChanged(g, 'flowingRiverSutra');
    expect(g.state.rootLife.leanUntil).toBeGreaterThan(0);
    g.state.player.manual = 'blazingSunArt';
    onManualChanged(g, 'blazingSunArt');
    expect(g.state.rootLife.leanUntil).toBe(0);
    expect(twinLean(g.state)).toBe('fire');
  });

  it('the Worldseed Root is found by a Habitable world, binds one, sends its goods and takes a sanctuary place', () => {
    const g = newGame(root('wood'));
    const s = g.state;
    s.player.realm = 3;
    s.legacy.worlds.fire = { stage: 1, progressSec: 0, paid: false, region: 'Flame & Combustion' } as (typeof s.legacy.worlds)[string];
    g.update(s.lastUpdate + 1000);
    expect(namedRootProgress(s).find((r) => r.def.id === 'worldseed')?.found).toBe(false);
    s.legacy.worlds.fire.stage = 2;
    g.update(s.lastUpdate + 1000);
    expect(habitableWorlds(s)).toEqual(['fire']);
    expect(g.awakenNamedRoot('worldseed')).toBe(true);
    const slots = sanctuarySlots(s);
    expect(bindWorldseed(g, 'fire')).toBe(true);
    expect(seedWorld(s)).toBe('fire');
    expect(sanctuarySlots(s)).toBe(Math.max(0, slots - 1));
    const { itemId, qty } = worldseedGoods(s, 'fire');
    expect(qty).toBe(10);
    const before = itemCount(s, itemId);
    // A day and more away: at most twelve deliveries wait.
    s.time.worldSec += WORLDSEED_EVERY_SEC * 20;
    g.update(s.lastUpdate + 1000);
    expect(itemCount(s, itemId) - before).toBe(qty * WORLDSEED_STORE);
    // Nothing more until two more hours pass.
    g.update(s.lastUpdate + 1000);
    expect(itemCount(s, itemId) - before).toBe(qty * WORLDSEED_STORE);
  });
});

describe('the Void Root', () => {
  it('is found by the Sunken Sutra Library guardian, banks a quarter of unspent qi, pays arts first and harder, and matches at ×1.25', () => {
    const g = newGame(root('fire'));
    const s = g.state;
    s.player.realm = 4;
    onGuardianFelled(g, 'sunkenSutraLibrary');
    expect(namedRootProgress(s).find((r) => r.def.id === 'void')?.found).toBe(false);
    onGuardianFelled(g, 'nineCauldronVault');
    s.player.realm = 5;
    onGuardianFelled(g, 'sunkenSutraLibrary');
    expect(namedRootProgress(s).find((r) => r.def.id === 'void')?.found).toBe(true);
    expect(manualCompatibility(s.player.root, 'blazingSunArt').mult).toBe(1.5);
    expect(g.awakenNamedRoot('void')).toBe(true);
    // A won fight with 400 qi left banks 100; never more than one full bar.
    s.player.qi = 400;
    bankVoid(g, 1000);
    expect(voidQi(s)).toBe(100);
    s.player.qi = 10_000;
    bankVoid(g, 1000);
    expect(voidQi(s)).toBe(1000);
    // The void pays a cast of 300 first, and an art it paid all of strikes harder.
    s.player.qi = 50;
    expect(drawVoid(g, 300)).toBeCloseTo(1 + VOID_ART_PCT / 100);
    expect(s.player.qi).toBe(350);
    expect(voidQi(s)).toBe(700);
    // A cast the void can pay only part of takes what is left, at no extra strength.
    expect(drawVoid(g, 900)).toBe(1);
    expect(voidQi(s)).toBe(0);
    // Its cost: a matching method gives ×1.25.
    const fit = manualCompatibility(s.player.root, 'blazingSunArt', 'void');
    expect(fit.mult).toBe(1.25);
    expect(fit.label).toContain('Void Root');
  });
});

describe('the single-element roots (Release 6)', () => {
  const found = (g: Game, id: string) => namedRootProgress(g.state).find((r) => r.def.id === id)?.found;
  const mod = (g: Game, key: string) => namedRootSources(g.state).flatMap((s) => s.modifiers).filter((m) => m.key === key).reduce((a, m) => a + m.value, 0);

  it('Emberheart: found by brewing and the Salamander King; steady fire meditation holds the heat in its band, a forceful pace overheats it', () => {
    const g = newGame(root('fire'));
    const s = g.state;
    s.player.realm = 3;
    s.stats.alchemyBatches = EMBER_BATCHES;
    checkNamedRoots(g);
    expect(found(g, 'emberheart')).toBe(false);
    s.rootLife.salamander = true;
    checkNamedRoots(g);
    expect(found(g, 'emberheart')).toBe(true);
    expect(g.awakenNamedRoot('emberheart')).toBe(true);
    s.player.learnedManuals.push('blazingSunArt');
    s.player.manual = 'blazingSunArt';
    s.action = { type: 'meditate' } as typeof s.action;
    checkNamedRoots(g);
    s.circulation.pace = 'steady';
    s.time.worldSec += 50 * EMBER_RISE_SEC;
    checkNamedRoots(g);
    expect(Math.round(emberHeat(s))).toBe(50);
    expect(mod(g, 'cultivationPct')).toBe(EMBER_CULTIVATION_PCT);
    // A day of steady meditation holds it at the top of the band.
    s.time.worldSec += 24 * 3600;
    checkNamedRoots(g);
    expect(emberHeat(s)).toBe(EMBER_BAND[1]);
    expect(mod(g, 'cultivationPct')).toBe(EMBER_CULTIVATION_PCT);
    // A forceful pace drives it past the band, and it overheats.
    s.circulation.pace = 'forceful';
    const turbulence = s.circulation.turbulence;
    s.time.worldSec += 20 * EMBER_RISE_SEC;
    checkNamedRoots(g);
    expect(mod(g, 'cultivationPct')).toBe(0);
    expect(s.circulation.turbulence).toBeGreaterThan(turbulence);
  });

  it('Emberheart: time the game simulates, as offline catch-up does, stokes the heat too', () => {
    const g = newGame(root('fire'));
    const s = g.state;
    s.player.realm = 3;
    s.legacy.rootsFound = ['emberheart'];
    s.rootLife.named = 'emberheart';
    s.player.learnedManuals.push('blazingSunArt');
    s.player.manual = 'blazingSunArt';
    g.meditate();
    g.simulate(3 * 3600, 1, true);
    expect(emberHeat(s)).toBe(EMBER_BAND[1]);
  });

  it('Mountain Marrow: found by a finished seclusion; an hour a level in one region, and a change of region loses one', () => {
    const g = newGame(root('earth'));
    const s = g.state;
    s.player.realm = 1;
    onSeclusionDone(g);
    expect(g.awakenNamedRoot('marrow')).toBe(true);
    s.map.regionId = HOME_REGION;
    checkNamedRoots(g);
    s.time.worldSec += 3 * MARROW_LEVEL_SEC;
    checkNamedRoots(g);
    expect(marrowLevel(s)).toBe(3);
    expect(mod(g, 'temperingPct')).toBe(6);
    s.map.regionId = REGION_MAP_BY_ID[HOME_REGION].neighbours[0];
    checkNamedRoots(g);
    expect(marrowLevel(s)).toBe(2);
  });

  it('Jadevine: found by 20 harvests of one crop; harvests then feed qi, at most 90 minutes a day', () => {
    const g = newGame(root('wood'));
    const s = g.state;
    s.player.realm = 1;
    const plot = { crop: 'spiritRice', growthSec: 0, fertilized: false } as Parameters<typeof harvestHook>[1];
    for (let i = 0; i < JADEVINE_HARVESTS; i++) harvestHook(g, plot);
    expect(found(g, 'jadevine')).toBe(true);
    expect(g.awakenNamedRoot('jadevine')).toBe(true);
    s.circulation.phase = 'accumulate';
    s.player.cultivation = 0;
    harvestHook(g, plot);
    expect(s.player.cultivation).toBeGreaterThan(0);
    for (let i = 0; i < JADEVINE_DAY_CAP_SEC / JADEVINE_SEC; i++) harvestHook(g, plot);
    expect(vineLeft(s)).toBe(0);
    expect(JADEVINE_DAY_CAP_SEC).toBe(5400);
  });

  it('Black Iron: found by 200 blows in Mountain; stores up to 30% of vitality and spends it on a strike', () => {
    const g = newGame(root('metal'));
    const s = g.state;
    s.player.realm = 3;
    for (let i = 0; i < IRON_BLOWS - 1; i++) onMountainBlow(g, 30, 1000);
    expect(found(g, 'blackIron')).toBe(false);
    onMountainBlow(g, 30, 1000);
    expect(found(g, 'blackIron')).toBe(true);
    expect(g.awakenNamedRoot('blackIron')).toBe(true);
    onMountainBlow(g, 250, 1000);
    onMountainBlow(g, 250, 1000);
    expect(s.rootLife.ironStore).toBe(300);
    expect(ironRelease(g, 1000)).toBeCloseTo(1 + IRON_POWER * IRON_CAP);
    expect(ironRelease(g, 1000)).toBe(1);
  });

  it('Tidal: found by a whole tide under the Moon-Tide Classic; rising gives cultivation, ebbing settles turbulence', () => {
    const g = newGame(root('water'));
    const s = g.state;
    s.player.realm = 3;
    s.player.learnedManuals.push('moonTideClassic');
    s.player.manual = 'moonTideClassic';
    for (let t = 0; t < TIDE_SEC; t += 60) {
      s.time.worldSec += 60;
      tideTick(g, 60);
    }
    expect(found(g, 'tidal')).toBe(true);
    expect(g.awakenNamedRoot('tidal')).toBe(true);
    s.time.worldSec = 0;
    expect(tideNow(s).ebbing).toBe(false);
    expect(mod(g, 'cultivationPct')).toBe(10);
    s.time.worldSec = TIDE_SEC / 2 + 1;
    expect(tideNow(s).ebbing).toBe(true);
    expect(mod(g, 'turbulenceDecayPct')).toBe(25);
  });
});

describe('the two-element roots (Release 7)', () => {
  const found = (g: Game, id: string) => namedRootProgress(g.state).find((r) => r.def.id === id)?.found;

  it('Steam Veil: 20 won fights with Steam made find it, and only with Fire and Water held', () => {
    const g = newGame(root('fire', 'water'));
    g.state.player.realm = 3;
    for (let i = 0; i < STEAM_WINS - 1; i++) onFightWon(g, { steamMade: true }, 1000, false);
    onFightWon(g, {}, 1000, false);
    expect(found(g, 'steamVeil')).toBe(false);
    onFightWon(g, { steamMade: true }, 1000, false);
    expect(found(g, 'steamVeil')).toBe(true);
    const other = newGame(root('fire'));
    other.state.player.realm = 3;
    for (let i = 0; i < STEAM_WINS; i++) onFightWon(other, { steamMade: true }, 1000, false);
    expect(found(other, 'steamVeil')).toBe(false);
  });

  it('Deepfrost and Thunderline are found by their foes, holding what they need', () => {
    const g = newGame(root('water', 'earth'));
    g.state.player.realm = 3;
    onFoeFelled(g, MONSTERS.thunderEagle);
    expect(found(g, 'thunderline')).toBe(false);
    onFoeFelled(g, MONSTERS.frostWyrm);
    expect(found(g, 'deepfrost')).toBe(true);
    const t = newGame(root('metal', 'wood'));
    t.state.player.realm = 3;
    onFoeFelled(t, MONSTERS.thunderEagle);
    expect(found(t, 'thunderline')).toBe(true);
  });

  it('Mirror Lake: 5 wins over bosses or named foes beaten before, at Nascent Soul', () => {
    const g = newGame(root('water', 'metal'));
    g.state.player.realm = 4;
    for (let i = 0; i < MIRROR_WINS; i++) onFightWon(g, { mirrored: true }, 1000, false);
    expect(found(g, 'mirrorLake')).toBe(false);
    for (let i = 0; i < MIRROR_WINS; i++) onFightWon(g, { mirrored: true }, 1000, true);
    expect(found(g, 'mirrorLake')).toBe(true);
  });

  it('Withered Spring: a win from below 15% finds it; overflowed healing then feeds cultivation, 90 minutes a day', () => {
    const g = newGame(root('wood'));
    const s = g.state;
    s.player.realm = 3;
    onFightWon(g, { lowHp: true }, 1000, false);
    expect(found(g, 'witheredSpring')).toBe(true);
    expect(g.awakenNamedRoot('witheredSpring')).toBe(true);
    s.circulation.phase = 'accumulate';
    s.player.cultivation = 0;
    // A full bar overflowed keeps a quarter: 300 s of qi.
    onFightWon(g, { overflow: 1000 }, 1000, false);
    expect(s.player.cultivation).toBeGreaterThan(0);
    expect(springLeft(s)).toBe(SPRING_DAY_CAP_SEC - 300);
    for (let i = 0; i < 20; i++) onFightWon(g, { overflow: 4000 }, 1000, false);
    expect(springLeft(s)).toBe(0);
  });
});

describe('the last five roots (Release 8)', () => {
  const found = (g: Game, id: string) => namedRootProgress(g.state).find((r) => r.def.id === id)?.found;
  const mod = (g: Game, key: string) => namedRootSources(g.state).flatMap((s) => s.modifiers).filter((m) => m.key === key).reduce((a, m) => a + m.value, 0);

  it('Starfall: found at mansion rank 3; the chosen constellation gives half again, and turning takes a day', () => {
    const g = newGame(root('fire'));
    const s = g.state;
    s.player.realm = 3;
    s.divination.mansions.horn = 2;
    checkNamedRoots(g);
    expect(found(g, 'starfall')).toBe(false);
    s.divination.mansions.horn = 4;
    checkNamedRoots(g);
    expect(g.awakenNamedRoot('starfall')).toBe(true);
    expect(chooseStar(g, 'azureDragon')).toBe(true);
    expect(starNow(s)).toBe('azureDragon');
    expect(mod(g, 'cultivationPct')).toBeCloseTo(1.5 * 4 * 0.5);
    const other = 'whiteTiger';
    expect(chooseStar(g, other)).toBe(true);
    expect(starNow(s)).toBeNull();
    s.time.worldSec += STAR_SWITCH_SEC;
    expect(starNow(s)).toBe(other);
  });

  it('Karmic Thread: an ask answered finds it; kept gives +10% for a day, a lapse costs 5% until karma rises', () => {
    const g = newGame(root('fire'));
    const s = g.state;
    s.player.realm = 1;
    onAskAnswered(g);
    expect(g.awakenNamedRoot('karmicThread')).toBe(true);
    onAskAnswered(g);
    expect(mod(g, 'cultivationPct')).toBe(10);
    onAskLapsed(g);
    expect(mod(g, 'cultivationPct')).toBe(5);
    addKarma(g, 5, 'a kindness');
    expect(mod(g, 'cultivationPct')).toBe(10);
    s.time.worldSec += 24 * 3600 + 1;
    expect(mod(g, 'cultivationPct')).toBe(0);
  });

  it('Yellow Springs: a grave opened at Nascent Soul finds it; the dead put down add stacks, up to 10', () => {
    const g = newGame(root('fire'));
    const s = g.state;
    s.player.realm = 4;
    onGraveOpened(g);
    expect(g.awakenNamedRoot('yellowSprings')).toBe(true);
    for (let i = 0; i < 12; i++) onFoeFelled(g, MONSTERS.ghostKing);
    expect(s.rootLife.yellowStacks).toBe(10);
    expect(mod(g, 'attackPct')).toBe(20);
  });

  it('Returning Origin: an element held at Nascent Soul in a former life, missing now, matches methods at ×1.25', () => {
    const g = newGame(root('fire'));
    const s = g.state;
    s.player.realm = 3;
    s.legacy.lives = 1;
    s.legacy.originHeld = { water: 1, fire: 1 };
    expect(carriedElements(s)).toEqual(['water']);
    checkNamedRoots(g);
    expect(g.awakenNamedRoot('returningOrigin')).toBe(true);
    expect(manualCompatibility(s.player.root, 'flowingRiverSutra').mult).toBeLessThan(1);
    expect(chooseOrigin(g, 'water')).toBe(true);
    const fit = manualCompatibility(s.player.root, 'flowingRiverSutra', null, originElement(s));
    expect(fit.mult).toBe(1.25);
    // In the life it was held, it does not count as a former life's.
    s.legacy.originHeld = { water: 2 };
    expect(carriedElements(s)).toEqual([]);
  });
});
