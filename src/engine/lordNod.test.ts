import { describe, expect, it } from 'vitest';
import { realmLords } from '../data/combat';
import { SKILL_ACTIONS } from '../data/skills';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState, type PersonalDiscipleState } from './state';
import { breakthroughChance } from './systems/cultivation';
import { addItem } from './systems/inventory';
import { askForWord, giftBlocker, giftFloor, giftPieces, LORD_GIFT_PIECES, LORD_WORD_DAYS, lordNodMet, offerGift, vouchers, wordBlocker } from './systems/lordNod';

// Many ways to one goal (roadmap stage 46, release 3): a lord's acknowledgement by a fight, a gift
// of your crafts, or a word on your behalf.

const realm = [...Array(40).keys()].find((r) => r >= 9 && realmLords(r).length > 0)!;

function immortal(): Game {
  const g = new Game(createInitialState(11, 0), 'test');
  g.createCharacter({ name: 'T', root: { grade: 'human', elements: [{ element: 'fire', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  g.state.player.realm = realm;
  return g;
}

const lordReq = (g: Game) => breakthroughChance(g, []).requirements.find((r) => r.label.startsWith('Defeat a lord'))!;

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
    const d: PersonalDiscipleState = { uid: 1, name: 'Lan Yue', gender: 'female', grade: 'earth', realm: 3, progress: 0, taughtCount: 0, takenAt: 0, background: 'x', closeness: 95, read: 0, choice: null, timeDate: null };
    g.state.lineage.disciples.push(d);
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
