import { describe, expect, it } from 'vitest';
import { realmLords } from '../data/combat';
import { REALMS } from '../data/realms';
import { SKILL_ACTIONS } from '../data/skills';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState, type PersonalDiscipleState } from './state';
import { breakthroughChance } from './systems/cultivation';
import { addItem } from './systems/inventory';
import { askForWord, giftBlocker, giftFloor, giftPieces, LORD_GIFT_PIECES, LORD_WORD_DAYS, lordAsked, lordNodMet, offerGift, vouchers, wordBlocker } from './systems/lordNod';

// Many ways to one goal (roadmap stage 46, release 3): a lord's acknowledgement by a fight, a gift
// of your crafts, or a word on your behalf.

const realm = [...Array(40).keys()].find((r) => r >= 9 && realmLords(r).length > 0)!;

function at(realmIndex: number): Game {
  const g = new Game(createInitialState(11, 0), 'test');
  g.createCharacter({ name: 'T', root: { grade: 'human', elements: [{ element: 'fire', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  g.state.player.realm = realmIndex;
  return g;
}

const immortal = (): Game => at(realm);
const realmOf = (id: string): number => REALMS.findIndex((r) => r.id === id);

const lordReq = (g: Game) => breakthroughChance(g, []).requirements.find((r) => r.label.startsWith('Defeat a lord'))!;
const NO_LORD_ASKS = 'No lord of your realm asks for anything.';
const closeDisciple: PersonalDiscipleState = { uid: 1, name: 'Lan Yue', gender: 'female', grade: 'earth', realm: 3, progress: 0, taughtCount: 0, takenAt: 0, background: 'x', closeness: 95, read: 0, choice: null, timeDate: null };

/** A crafted item of the realm the gift asks for. */
function craftedPiece(g: Game): string {
  const floor = giftFloor(g.state);
  const crafts = ['alchemy', 'forging', 'talismans', 'formations', 'cuisine', 'puppetry', 'enchanting'];
  const a = Object.values(SKILL_ACTIONS).find((x) => crafts.includes(x.skill) && x.inputs.length && (x.realmReq ?? 0) >= floor && (x.realmReq ?? 0) <= g.state.player.realm)!;
  return a.outputs[0].itemId;
}

describe("a lord's acknowledgement", () => {
  it('is asked for, and a fight still answers it', () => {
    const g = immortal();
    expect(lordReq(g).met).toBe(false);
    g.state.stats[`kill_${realmLords(realm)[0].id}`] = 1;
    expect(lordReq(g).met).toBe(true);
  });

  it('a gift of your finest crafts answers it at once, and costs the pieces', () => {
    const g = immortal();
    const id = craftedPiece(g);
    addItem(g.state, id, LORD_GIFT_PIECES - 1);
    expect(giftBlocker(g.state)).toMatch(/Needs/);
    addItem(g.state, id, 5);
    expect(giftPieces(g.state).reduce((n, p) => n + p.qty, 0)).toBe(LORD_GIFT_PIECES);
    expect(offerGift(g)).toBe(true);
    expect(g.state.bank[id]).toBe(4);
    expect(lordNodMet(g.state)).toBe(true);
    expect(lordReq(g).met).toBe(true);
  });

  it('a locked or starred piece is never offered', () => {
    const g = immortal();
    const id = craftedPiece(g);
    addItem(g.state, id, LORD_GIFT_PIECES);
    g.state.locked = [id];
    expect(giftPieces(g.state)).toEqual([]);
    g.state.locked = [];
    g.state.favourites = [`item:${id}`];
    expect(giftPieces(g.state)).toEqual([]);
  });

  it('a word needs someone close, and is answered only after its days', () => {
    const g = immortal();
    expect(wordBlocker(g.state)).toMatch(/Nobody/);
    g.state.lineage.disciples.push({ ...closeDisciple });
    expect(vouchers(g.state).map((v) => v.name)).toContain('Lan Yue');
    expect(askForWord(g, 'disciple:1')).toBe(true);
    expect(lordReq(g).met).toBe(false);
    expect(lordReq(g).label).toMatch(/answered in/);
    g.state.time.worldSec += LORD_WORD_DAYS * DAY_REAL_SEC;
    expect(lordReq(g).met).toBe(true);
  });

  it('is for one realm: the next realm asks again', () => {
    const g = immortal();
    const id = craftedPiece(g);
    addItem(g.state, id, LORD_GIFT_PIECES);
    offerGift(g);
    g.state.player.realm = realm + 1;
    expect(lordNodMet(g.state)).toBe(false);
  });
});

// A mortal breakthrough asks for no lord, though its realm has lords of its own. The other ways used
// to be offered there all the same, and the gift went through: forty pieces for a nod nothing read
// (audit finding AD-0048).
describe('only a breakthrough that asks for a lord offers the other ways', () => {
  it('a mortal breakthrough offers neither, and a gift there takes nothing', () => {
    const g = at(realmOf('foundation'));
    // The case that went wrong: the realm has lords, but the realm ahead is a mortal's.
    expect(realmLords(g.state.player.realm).length).toBeGreaterThan(0);
    expect(REALMS[g.state.player.realm + 1].immortal).toBeFalsy();
    expect(lordReq(g)).toBeUndefined();

    const id = craftedPiece(g);
    addItem(g.state, id, LORD_GIFT_PIECES + 5);
    // The pieces themselves would do: only the missing lord stands in the way.
    expect(giftPieces(g.state).reduce((n, p) => n + p.qty, 0)).toBe(LORD_GIFT_PIECES);
    expect(giftBlocker(g.state)).toBe(NO_LORD_ASKS);
    const held = { ...g.state.bank };
    expect(held[id]).toBeGreaterThanOrEqual(LORD_GIFT_PIECES + 5);
    expect(offerGift(g)).toBe(false);
    expect(g.state.bank).toEqual(held);
    expect(g.state.lordNods).toEqual([]);

    // The same for a word, with someone who could give it.
    g.state.lineage.disciples.push({ ...closeDisciple });
    expect(vouchers(g.state)).toHaveLength(1);
    expect(wordBlocker(g.state)).toBe(NO_LORD_ASKS);
    expect(askForWord(g, 'disciple:1')).toBe(false);
    expect(g.state.lordNods).toEqual([]);
  });

  it('the last mortal realm, with an immortal realm ahead, still takes a gift', () => {
    const g = at(realmOf('greatAscension'));
    expect(REALMS[g.state.player.realm + 1].immortal).toBe(true);
    expect(lordAsked(g.state)).toBe(true);
    expect(lordReq(g).met).toBe(false);

    const id = craftedPiece(g);
    addItem(g.state, id, LORD_GIFT_PIECES);
    expect(giftBlocker(g.state)).toBeNull();
    expect(offerGift(g)).toBe(true);
    expect(g.state.bank[id] ?? 0).toBe(0);
    expect(g.state.lordNods).toEqual([expect.objectContaining({ realm: g.state.player.realm, by: 'gift' })]);
    expect(lordNodMet(g.state)).toBe(true);
    expect(lordReq(g).met).toBe(true);
  });

  it('at every realm, the other ways are offered exactly when the breakthrough lists a lord', () => {
    const g = at(0);
    const asked: number[] = [];
    // Every realm with one ahead of it: the last has no breakthrough to ask anything.
    for (let r = 0; r < REALMS.length - 1; r++) {
      g.state.player.realm = r;
      g.invalidate();
      const listed = breakthroughChance(g, []).requirements.some((x) => x.label.startsWith('Defeat a lord'));
      expect(lordAsked(g.state), `${REALMS[r].name}`).toBe(listed);
      // Never before an immortal realm is the one ahead.
      if (!REALMS[r + 1].immortal) expect(listed, `${REALMS[r].name}`).toBe(false);
      if (listed) asked.push(r);
    }
    // Both answers were seen: Great Ascension is the first to ask, and the mortal realms below it have lords.
    expect(asked[0]).toBe(realmOf('greatAscension'));
    expect(asked.length).toBeGreaterThan(1);
    expect(REALMS.slice(0, asked[0]).some((x) => realmLords(x.index).length > 0)).toBe(true);

    g.state.player.realm = REALMS.length - 1;
    expect(lordAsked(g.state)).toBe(false);
  });
});
