import { describe, expect, it } from 'vitest';
import { HEAVEN_RANK, RANKED_BY_ID } from '../data/physiqueRanks';
import { GIFT_PHYSIQUES, HAIRLINE_INJURY_MULT, PHYSIQUES } from '../data/roots';
import { SOUL_REALM } from '../data/soul';
import { newSimGame } from './balance/sim';
const makeRng = (seed: number) => ({ seed });
import { deserialize } from './save';
import { SAVE_VERSION } from './state';
import { rollSleepingBody, stirSleepingBody } from './systems/ascent';
import { BREAKTHROUGH_INJURY_SEC, failBreakthrough } from './systems/cultivation';
import { nurtureBlocker, soulOpen } from './systems/soul';

// Stage 54, Release 1 (docs/STAGE-54-BODIES-DAOS-PLAN.md): bodies with a price, and bodies asleep.

const priced = PHYSIQUES.filter((p) => p.price);

describe('bodies with a price', () => {
  it('are six, and share heaven’s births one to one with the gifted bodies', () => {
    expect(priced).toHaveLength(6);
    const weight = (list: typeof PHYSIQUES) => list.reduce((n, p) => n + p.weight, 0);
    expect(weight(priced)).toBe(weight(GIFT_PHYSIQUES));
  });

  it('sit at the Heaven rank, born to and never chosen, each with its price', () => {
    for (const p of priced) {
      const def = RANKED_BY_ID[p.id];
      expect(def.rank).toBe(HEAVEN_RANK);
      expect(def.innateOnly).toBe(true);
      expect(def.price).toBe(p.price);
    }
  });

  it('are never what an awakening or an inheritance gives', () => {
    expect(GIFT_PHYSIQUES.some((p) => p.price)).toBe(false);
  });

  it('Hairline-Jade Meridians make a failed breakthrough’s injury last three times as long', () => {
    const g = newSimGame(1);
    g.state.player.physique = 'hairlineJadeMeridians';
    failBreakthrough(g);
    expect(g.state.buffs.find((b) => b.id === 'meridianInjury')!.remainingSec).toBe(BREAKTHROUGH_INJURY_SEC * HAIRLINE_INJURY_MULT);
    const plain = newSimGame(1);
    plain.state.player.physique = null;
    failBreakthrough(plain);
    expect(plain.state.buffs.find((b) => b.id === 'meridianInjury')!.remainingSec).toBe(BREAKTHROUGH_INJURY_SEC);
  });

  it('Tyrant’s Frame keeps the Soul Road closed, and says why', () => {
    const g = newSimGame(1);
    g.state.player.realm = SOUL_REALM;
    expect(soulOpen(g.state)).toBe(true);
    g.state.player.physique = 'tyrantsFrame';
    expect(soulOpen(g.state)).toBe(false);
    expect(nurtureBlocker(g.state)).toContain('Tyrant’s Frame');
    // Climbing past the Heaven rank leaves the frame, and its price, behind.
    g.state.player.physique = 'stormKing';
    expect(soulOpen(g.state)).toBe(true);
  });
});

describe('bodies asleep in the blood', () => {
  it('come to about one life in sixteen, and only below the Heaven rank', () => {
    const rng = makeRng(7);
    let asleep = 0;
    for (let i = 0; i < 4000; i++) if (rollSleepingBody(rng, null)) asleep++;
    expect(asleep / 4000).toBeGreaterThan(0.045);
    expect(asleep / 4000).toBeLessThan(0.08);
    for (let i = 0; i < 200; i++) expect(rollSleepingBody(rng, 'nineYangBody')).toBeNull();
  });

  it('are always a gifted body', () => {
    const rng = makeRng(3);
    for (let i = 0; i < 2000; i++) {
      const id = rollSleepingBody(rng, null);
      if (id) expect(GIFT_PHYSIQUES.some((p) => p.id === id)).toBe(true);
    }
  });

  it('wake into the body they carry, and are let go by a body already at the Heaven rank', () => {
    const g = newSimGame(2);
    const p = g.state.player;
    p.physique = null;
    p.sleepingBody = 'nineYangBody';
    let woke = false;
    for (let i = 0; i < 60 && !woke; i++) woke = stirSleepingBody(g, 'breakthrough');
    expect(woke).toBe(true);
    expect(p.physique).toBe('nineYangBody');
    expect(p.sleepingBody).toBeNull();

    p.sleepingBody = 'spiritPupil';
    expect(stirSleepingBody(g, 'deathsDoor')).toBe(false);
    expect(p.sleepingBody).toBeNull();
    expect(p.physique).toBe('nineYangBody');
  });
});

describe('save 133', () => {
  it('a 132 save loads with no body asleep', () => {
    const s = newSimGame(1).state as unknown as { version: number; player: Record<string, unknown> };
    delete s.player.sleepingBody;
    s.version = 132;
    const back = deserialize(JSON.stringify(s));
    expect(back.version).toBe(SAVE_VERSION);
    expect(back.player.sleepingBody).toBeNull();
  });
});
