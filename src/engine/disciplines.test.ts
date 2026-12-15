// Disciplines (docs/CHALLENGE-RUNS-PLAN.md): each rule refuses what it forbids and nothing else, each
// goal keeps its discipline once, and the rewards hold in every life after.
import { describe, expect, it } from 'vitest';
import { BARE_HANDS_TEMPERING_PCT, NO_STAR_LUCK_CAP, SELF_TAUGHT_PATH_LEVEL } from '../data/disciplines';
import { ITEM_LIST } from '../data/items';
import { TECHNIQUE_LIST } from '../data/combat';
import { turnNeed } from '../data/karmaRings';
import { SIX_PATHS_REALM, WHEEL_SUTRAS } from '../data/sixPaths';
import { Game } from './game';
import { computeTotals } from './modifiers';
import { deserialize, serialize } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { birthPerks, chooseVow, endLife, rebirthState } from './systems/legacy';
import { addItem, equipItem } from './systems/inventory';
import { checkDisciplines, chooseDiscipline, disciplineKill, masteryStep } from './systems/disciplines';
import { effectiveLuck, misfortuneSources } from './systems/luck';
import { karmaRings } from './systems/karmaRings';
import { xpForLevel } from './xp';

const BORN = { name: 'Bot', gender: 'female' as const, root: { grade: 'human' as const, elements: [{ element: 'wood' as const, purity: 60 }] }, physique: null, manual: 'basicBreathing', path: 'jian' as const };

function made(): Game {
  const g = new Game(createInitialState(4, 0), 'test');
  g.createCharacter({ ...BORN, luck: 50 });
  g.save = () => {};
  return g;
}

/** End this life, take up `discipline` at the wheel, and be born again with `luck`. */
function reborn(g: Game, discipline: string | null, luck = 50): Game {
  g.state.player.realm = 3;
  endLife(g, 'voluntary');
  if (discipline) expect(chooseDiscipline(g, discipline)).toBe(true);
  g.state = rebirthState(g.state)!;
  g.createCharacter({ ...BORN, luck });
  return g;
}

const scroll = (kind: 'technique' | 'manual') => ITEM_LIST.find((i) => !i.baseId && i.teaches?.kind === kind && !i.id.includes('slip'))!.id;
const weaponFor = (g: Game) => ITEM_LIST.find((i) => !i.baseId && i.equip?.slot === 'weapon' && i.equip.realmReq <= g.state.player.realm)!.id;

describe('disciplines at the wheel', () => {
  it('are taken on the end-of-life screen from the second life, carried into it, and set down with it', () => {
    const g = made();
    expect(chooseDiscipline(g, 'noStar')).toBe(false); // not while living
    g.state.player.realm = 3;
    endLife(g, 'voluntary');
    expect(chooseDiscipline(g, 'nonsense')).toBe(false);
    expect(chooseDiscipline(g, 'bareHands')).toBe(true);
    g.state = rebirthState(g.state)!;
    g.createCharacter({ ...BORN, luck: 50 });
    expect(g.state.legacy.discipline).toBe('bareHands');
    endLife(g, 'voluntary');
    expect(g.state.legacy.discipline).toBeNull();
    expect(g.state.legacy.disciplinesKept.bareHands).toBeUndefined();
  });

  it('stands beside a Vow in the same life', () => {
    const g = made();
    g.state.player.realm = 3;
    endLife(g, 'voluntary');
    g.state.legacy.lives = 3;
    expect(chooseVow(g, 'slowRoad')).toBe(true);
    expect(chooseDiscipline(g, 'noStar')).toBe(true);
    g.state = rebirthState(g.state)!;
    g.createCharacter({ ...BORN, luck: 50 });
    expect(g.state.legacy.vow).toBe('slowRoad');
    expect(effectiveLuck(g.state, computeTotals(g.state))).toBe(0);
  });
});

describe('No Star', () => {
  it('is born with no luck that nothing raises, and without Hardened by misfortune', () => {
    const g = reborn(made(), 'noStar', 90);
    expect(g.state.player.luck).toBe(0);
    g.state.daily.fortune = 40;
    expect(effectiveLuck(g.state, computeTotals(g.state))).toBe(0);
    expect(misfortuneSources(g.state)).toEqual([]);
    expect(birthPerks(g.state).noStar).toBe(true);
  });

  it('is kept at Spirit Severing, and then birth luck may reach 110', () => {
    const g = reborn(made(), 'noStar');
    g.state.player.realm = 4;
    checkDisciplines(g);
    expect(g.state.legacy.discipline).toBe('noStar');
    g.state.player.realm = 5;
    checkDisciplines(g);
    expect(g.state.legacy.discipline).toBeNull();
    expect(g.state.legacy.disciplinesKept.noStar).toBe(2);
    reborn(g, null, 108);
    expect(g.state.player.luck).toBe(108);
    expect(birthPerks(g.state).luckCap).toBe(NO_STAR_LUCK_CAP);
    // Without it, the ceiling stays where it was.
    expect(reborn(made(), null, 108).state.player.luck).toBe(100);
  });
});

describe('Bare Hands', () => {
  it('starts bare with the starting gear in the ring, and refuses gear until set down', () => {
    const g = reborn(made(), 'bareHands');
    expect(g.state.equipment).toEqual({ weapon: null, robe: null, treasure: null });
    expect(g.state.bank.hemp_robe).toBe(1);
    const weapon = weaponFor(g);
    addItem(g.state, weapon, 1);
    equipItem(g, weapon);
    expect(g.state.equipment.weapon).toBeNull();
    expect(g.setDisciplineDown()).toBeUndefined();
    expect(g.state.legacy.discipline).toBeNull();
    equipItem(g, weapon);
    expect(g.state.equipment.weapon).toBe(weapon);
    expect(g.state.legacy.disciplinesKept.bareHands).toBeUndefined();
  });

  it('is kept by the Fallen Divine General from Spirit Severing on, and then tempering is faster', () => {
    const g = reborn(made(), 'bareHands');
    g.state.player.realm = 4;
    disciplineKill(g, 'fallenGeneral');
    expect(g.state.legacy.discipline).toBe('bareHands');
    g.state.player.realm = 5;
    disciplineKill(g, 'godCorpse');
    expect(g.state.legacy.discipline).toBe('bareHands');
    const before = computeTotals(g.state).temperingPct;
    disciplineKill(g, 'fallenGeneral');
    expect(g.state.legacy.disciplinesKept.bareHands).toBe(2);
    g.invalidate();
    expect(computeTotals(g.state).temperingPct).toBeCloseTo(before + BARE_HANDS_TEMPERING_PCT, 5);
  });
});

describe('Self-Taught', () => {
  it('refuses a technique scroll and reads a cultivation manual', () => {
    const g = reborn(made(), 'selfTaught');
    const art = scroll('technique');
    const manual = scroll('manual');
    addItem(g.state, art, 1);
    addItem(g.state, manual, 1);
    g.readManual(art);
    expect(g.state.bank[art]).toBe(1);
    g.readManual(manual);
    expect(g.state.bank[manual] ?? 0).toBe(0);
  });

  it('comprehends every scroll it may at once, and leaves the rest in the ring', () => {
    const g = reborn(made(), 'selfTaught');
    const art = scroll('technique');
    const [manual, junked] = ITEM_LIST.filter((i) => !i.baseId && i.teaches?.kind === 'manual' && !g.state.player.learnedManuals.includes(i.teaches.id)).map((i) => i.id);
    addItem(g.state, art, 1);
    addItem(g.state, manual, 2);
    addItem(g.state, junked, 1);
    g.state.junk.push(junked);
    g.comprehendAllScrolls();
    expect(g.state.bank[manual]).toBe(1); // one read, the second copy kept
    expect(g.state.bank[art]).toBe(1); // Self-Taught refuses it, as one at a time
    expect(g.state.bank[junked]).toBe(1);
  });

  it('refuses a wheel sutra, which teaches an art like any scroll', () => {
    const g = reborn(made(), 'selfTaught');
    g.state.player.realm = SIX_PATHS_REALM;
    karmaRings(g.state).sin = turnNeed(1);
    addItem(g.state, WHEEL_SUTRAS.sin, 1);
    g.readManual(WHEEL_SUTRAS.sin);
    expect(g.state.player.learnedTechniques).not.toContain('sixpath_asura');
    expect(g.state.bank[WHEEL_SUTRAS.sin]).toBe(1);
    expect(g.state.log.at(-1)?.text).toMatch(/Self-Taught/);
  });

  it('is kept at path level 50, and then innate arts master 15% faster and scroll arts as before', () => {
    const g = reborn(made(), 'selfTaught');
    g.state.paths.jian.xp = xpForLevel(SELF_TAUGHT_PATH_LEVEL - 1);
    checkDisciplines(g);
    expect(g.state.legacy.discipline).toBe('selfTaught');
    g.state.paths.jian.xp = xpForLevel(SELF_TAUGHT_PATH_LEVEL);
    checkDisciplines(g);
    expect(g.state.legacy.disciplinesKept.selfTaught).toBe(2);
    const innate = TECHNIQUE_LIST.find((t) => t.innate)!.id;
    const taught = TECHNIQUE_LIST.find((t) => !t.innate)!.id;
    expect(masteryStep(g.state, innate)).toBeCloseTo(1.15, 5);
    expect(masteryStep(g.state, innate, 2)).toBeCloseTo(2.3, 5);
    expect(masteryStep(g.state, taught)).toBe(1);
  });
});

describe('what is kept', () => {
  it('survives a save, and an older save starts with none held or kept', () => {
    const g = reborn(made(), 'noStar');
    g.state.player.realm = 5;
    checkDisciplines(g);
    const back = deserialize(serialize(g.state));
    expect(back.legacy.disciplinesKept).toEqual({ noStar: 2 });
    const old = JSON.parse(serialize(made().state));
    old.version = SAVE_VERSION - 1;
    delete old.legacy.discipline;
    delete old.legacy.disciplinesKept;
    const up = deserialize(JSON.stringify(old));
    expect(up.legacy.discipline).toBeNull();
    expect(up.legacy.disciplinesKept).toEqual({});
  });
});
