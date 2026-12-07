import { describe, expect, it } from 'vitest';
import { MAX_DAO_LEVEL } from '../data/daos';
import { MANUALS } from '../data/manuals';
import { stageRequirement } from '../data/realms';
import { newSimGame } from './balance/sim';
import type { Game } from './game';
import { atUnity } from './systems/daoAbilities';
import { marksOf } from './systems/imprints';

// Player reports, 2026-11-12.

function forgingGame(unity: boolean): Game {
  const game = newSimGame(3) as unknown as Game;
  const s = game.state;
  s.player.realm = 1;
  s.player.luck = 0;
  s.player.daoHeart = 0;
  s.bank = { forging_iron_bone: 1, boar_tusk: 5000, iron_ore: 9999, body_tempering_pill: 5000 };
  game.readManual('forging_iron_bone');
  game.beginForging('ironBone');
  if (unity) {
    s.daos.strength = { ...(s.daos.strength ?? {}), level: MAX_DAO_LEVEL } as (typeof s.daos)['strength'];
    s.beyond.throne = [...(s.beyond.throne ?? []), 'strength'];
  }
  return game;
}

/** Try trials until one fails; returns whether a Tempering Backlash came of it. */
function backlashAfterFail(game: Game): boolean {
  const body = game.state.physique.bodies.find((b) => b.id === 'ironBone')!;
  for (let i = 0; i < 400; i++) {
    body.stage = 0;
    body.progress = 1e9;
    game.state.buffs = [];
    if (game.attemptTrial() === false) return game.state.buffs.some((b) => b.id === 'temperingBacklash');
  }
  throw new Error('no trial failed');
}

describe('the Dao of Body Refinement at Unity (DavidWWolf, Inirlan)', () => {
  it('a failed trial without it leaves Tempering Backlash', () => {
    const game = forgingGame(false);
    expect(atUnity(game.state, 'strength')).toBe(false);
    expect(backlashAfterFail(game)).toBe(true);
  });

  it('a failed trial with it leaves no injury', () => {
    const game = forgingGame(true);
    expect(atUnity(game.state, 'strength')).toBe(true);
    expect(backlashAfterFail(game)).toBe(false);
  });
});

describe('switching manuals (Laughterer)', () => {
  function switched(phase: 'accumulate' | 'stabilize'): { before: number; after: number } {
    const game = newSimGame(3) as unknown as Game;
    const s = game.state;
    const p = s.player;
    const other = Object.keys(MANUALS).find((id) => id !== p.manual)!;
    p.learnedManuals = [...new Set([...p.learnedManuals, p.manual, other])];
    const need = stageRequirement(p.realm, p.stage);
    s.circulation.phase = phase;
    p.cultivation = phase === 'accumulate' ? need / 2 : need;
    const before = p.cultivation;
    game.setManual(other);
    expect(p.manual).toBe(other);
    return { before, after: p.cultivation };
  }

  it('scatters a tenth of the qi while the level fills', () => {
    const { before, after } = switched('accumulate');
    expect(after).toBeCloseTo(before * 0.9);
  });

  it('keeps every bit of it while the level stabilizes', () => {
    const { before, after } = switched('stabilize');
    expect(after).toBe(before);
  });
});

describe('one broken part of a save (CannonVulcan)', () => {
  it('does not stop cultivation, and the Chronicle says what broke once', () => {
    const game = newSimGame(3) as unknown as Game;
    const s = game.state;
    // A part of the save no tick expects to be missing.
    (s as unknown as { opportunities: unknown }).opportunities = null;
    const before = s.player.cultivation;
    const errors = console.error;
    console.error = () => {};
    try {
      game.simulate(60, 0.5);
    } finally {
      console.error = errors;
    }
    expect(s.player.cultivation).toBeGreaterThan(before);
    const said = s.log.filter((l) => l.text.startsWith('Something went wrong in'));
    expect(said.length).toBeGreaterThanOrEqual(1);
    expect(new Set(said.map((l) => l.text)).size).toBe(said.length);
  });
});

describe('insight for a Dao still waking from a past life (WNGMN05)', () => {
  it('goes to a Dao that can learn, instead of round and round until the game gives up', async () => {
    const { feedDaos } = await import('./systems/dao');
    const game = newSimGame(3) as unknown as Game;
    const s = game.state;
    s.player.realm = 12;
    // A past life knew the Dao of Gu to 5; this one has woken it only to 2, with its bar not full.
    s.legacy.remembered = { ...(s.legacy.remembered ?? { daos: {} }), daos: { ...(s.legacy.remembered?.daos ?? {}), gu: 5 } } as typeof s.legacy.remembered;
    s.daos.gu = { ...s.daos.gu, level: 2, percent: 10 };
    expect(() => feedDaos(game, ['gu'], 1000)).not.toThrow();
    expect(s.daos.gu.percent).toBe(10);
  });
});

// The Body Remembers Its Shape (Imprint Tree): a body a life before finished forgives its first two
// failed trials. Smith's Own Bones did this until the passive rework (docs/LEGACY-PASSIVE-REWORK.md 5.8),
// which gave it to The Body Remembers for every finished body.
describe('the body remembers its shape', () => {
  it('forgives the first two failed trials on a body a life before finished, and no more', () => {
    const game = forgingGame(false);
    game.state.legacy.perks.bodyRemembers = 1;
    marksOf(game.state).finished = ['ironBone'];
    game.state.legacy.carry = { life: {}, picks: {}, active: {} };
    const body = game.state.physique.bodies.find((b) => b.id === 'ironBone')!;
    const outcomes: boolean[] = [];
    for (let i = 0; i < 400 && outcomes.length < 3; i++) {
      body.stage = 0;
      body.progress = 1e9;
      game.state.buffs = [];
      if (game.attemptTrial() === false) outcomes.push(body.progress === 1e9 && !game.state.buffs.some((b) => b.id === 'temperingBacklash'));
    }
    expect(outcomes).toEqual([true, true, false]);
    expect(game.state.legacy.carry.life.imp?.forgiven?.ironBone).toBe(2);
  });
});
