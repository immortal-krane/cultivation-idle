import { describe, expect, it } from 'vitest';
import { DAO_PERCENT_MAX, MAX_DAO_LEVEL, type DaoId } from '../data/daos';
import { EARLY_EXIT_DAO_HEART, EARLY_EXIT_KEEP, MOMENTS, momentsFor, SECLUSION_BY_ID } from '../data/seclusion';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { gainInsightSpilling } from './systems/dao';
import { earlyExit, inSeclusion, seclusionOutlook, termInsightLanding, tickSeclusion } from './systems/seclusion';

// The Seclusion pass: insight that is never lost, a chosen Dao, sealing again, moments behind the
// door, and what a term will give.

function game(realm = 3): Game {
  const g = new Game(createInitialState(51, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.player.ageYears = 20;
  return g;
}

describe('insight is never lost', () => {
  it('a Dao at its bottleneck passes it on to the next that can learn', () => {
    const g = game();
    g.state.daos.fire.level = 3;
    g.state.daos.fire.percent = DAO_PERCENT_MAX;
    const wood = g.state.daos.wood.percent;
    gainInsightSpilling(g, 'fire', 500);
    expect(g.state.daos.fire.percent).toBe(DAO_PERCENT_MAX);
    expect(g.state.daos.wood.percent + g.state.daos.wood.level * 100).toBeGreaterThan(wood);
  });

  it('what a chosen Dao cannot hold spills on', () => {
    const g = game();
    g.state.daos.water.percent = DAO_PERCENT_MAX - 1;
    gainInsightSpilling(g, 'water', 1e7);
    expect(g.state.daos.water.percent).toBe(DAO_PERCENT_MAX);
    const others = Object.entries(g.state.daos).filter(([id, d]) => id !== 'water' && d.percent > 0);
    expect(others.length).toBeGreaterThan(0);
  });

  it('a term sealed for insight pays the chosen Dao', () => {
    const g = game();
    expect(g.beginSeclusion('short', 'insight', 'metal')).toBe(true);
    g.state.time.worldSec += DAY_REAL_SEC * 8;
    tickSeclusion(g);
    expect(inSeclusion(g.state)).toBe(false);
    expect(g.state.daos.metal.percent + g.state.daos.metal.level * 100).toBeGreaterThan(0);
  });
});

describe('sealing again', () => {
  it('seals the same term as soon as one ends, and the report is still told', () => {
    const g = game();
    g.setSeclusionRepeat(true);
    g.beginSeclusion('short', 'qi');
    g.state.time.worldSec += DAY_REAL_SEC * 8;
    tickSeclusion(g);
    expect(inSeclusion(g.state)).toBe(true);
    expect(g.state.seclusion.termId).toBe('short');
    expect(g.state.seclusion.focus).toBe('qi');
    expect(g.state.seclusion.pendingReport).toBeTruthy();
  });
});

describe('moments behind the door', () => {
  it('come through a term, more in a longer one, and pass by themselves to the safe choice', () => {
    expect(momentsFor(7)).toBe(1);
    expect(momentsFor(3650)).toBe(4);
    const g = game();
    g.beginSeclusion('season', 'insight');
    const first = g.state.seclusion.momentDays[0];
    g.state.time.worldSec += DAY_REAL_SEC * first;
    tickSeclusion(g);
    expect(g.state.seclusion.moment).not.toBeNull();
    const heart = g.state.player.daoHeart;
    const turb = g.state.circulation.turbulence;
    g.state.time.worldSec += DAY_REAL_SEC * 30;
    tickSeclusion(g);
    expect(g.state.seclusion.moment).toBeNull();
    // Every fallback is gentle: nothing lost.
    expect(g.state.player.daoHeart).toBeGreaterThanOrEqual(heart - 0.001);
    expect(g.state.circulation.turbulence).toBeLessThanOrEqual(turb + 0.001);
  });

  it('answered by hand, each choice does what it says', () => {
    for (const kind of Object.keys(MOMENTS) as (keyof typeof MOMENTS)[]) {
      for (const c of MOMENTS[kind].choices) {
        const g = game();
        g.beginSeclusion('season', 'insight');
        g.state.seclusion.moment = { kind, expiresDay: 30 };
        g.answerMoment(c.id);
        expect(g.state.seclusion.moment, `${kind} ${c.id}`).toBeNull();
      }
    }
  });
});

describe('what a term will give', () => {
  it('its qi at your rate, and the heart it settles to', () => {
    const g = game();
    g.meditate();
    const short = seclusionOutlook(g, SECLUSION_BY_ID.short, 'qi');
    const year = seclusionOutlook(g, SECLUSION_BY_ID.year, 'qi');
    expect(short.qi).toBeGreaterThan(0);
    expect(year.qi).toBeGreaterThan(short.qi * 40);
    g.state.player.daoHeart = 40;
    expect(seclusionOutlook(g, SECLUSION_BY_ID.year, 'heart').heart).toBeGreaterThan(90);
  });
});

// A review, 2026-11-28: a term advertised 3.3Qa of insight to a cultivator whose every Dao was at
// Unity and paid none; the early-exit warning promised a Dao Heart loss the Dao of Stone prevented.
describe('what a term says it pays is what it pays', () => {
  /** Serve a short term for insight and say what the page promised and what the door gave. */
  function serve(g: Game, daoId: DaoId | null) {
    const promised = termInsightLanding(g, SECLUSION_BY_ID.short, 'insight', daoId);
    expect(g.beginSeclusion('short', 'insight', daoId)).toBe(true);
    g.state.time.worldSec += DAY_REAL_SEC * 8;
    tickSeclusion(g);
    expect(inSeclusion(g.state)).toBe(false);
    return { promised, report: g.state.seclusion.pendingReport! };
  }

  it('nothing, with every Dao at Unity and no Dao of your own', () => {
    const g = game(12);
    for (const d of Object.values(g.state.daos)) d.level = MAX_DAO_LEVEL;
    const { promised, report } = serve(g, null);
    expect(promised.offered).toBeGreaterThan(0);
    expect(promised.lands).toBe(0);
    expect(promised.into).toEqual([]);
    expect(report.insight).toBe(0);
    expect(report.insightOffered).toBe(promised.offered);
  });

  it('only the room there is, with one Dao a little short of full', () => {
    const g = game(12);
    for (const d of Object.values(g.state.daos)) d.level = MAX_DAO_LEVEL;
    g.state.daos.fire.level = 3;
    g.state.daos.fire.percent = DAO_PERCENT_MAX - 1;
    const { promised, report } = serve(g, 'fire');
    expect(promised.lands).toBeGreaterThan(0);
    expect(promised.lands).toBeLessThan(promised.offered);
    expect(promised.into).toEqual(['fire']);
    expect(report.insight).toBe(Math.round(promised.lands));
    expect(g.state.daos.fire.percent).toBeCloseTo(DAO_PERCENT_MAX, 6);
  });

  it('the Dao it spills to is named, when the chosen one is full at its bottleneck', () => {
    const g = game(12);
    for (const d of Object.values(g.state.daos)) d.level = MAX_DAO_LEVEL;
    g.state.daos.fire.level = 3;
    g.state.daos.fire.percent = DAO_PERCENT_MAX;
    g.state.daos.wood.level = 2;
    g.state.daos.wood.percent = 0;
    const { promised, report } = serve(g, 'fire');
    expect(promised.into).toEqual(['wood']);
    expect(report.insight).toBe(Math.round(promised.lands));
    expect(g.state.daos.wood.percent).toBeGreaterThan(0);
  });

  it('all of it, with Daos that have room to spare, and the same Daos in the same order', () => {
    const g = game();
    const before = Object.fromEntries(Object.entries(g.state.daos).map(([id, d]) => [id, d.level * 100 + d.percent]));
    const { promised, report } = serve(g, 'metal');
    expect(promised.lands).toBeCloseTo(promised.offered, 6);
    expect(report.insight).toBe(promised.offered);
    const moved = Object.entries(g.state.daos).filter(([id, d]) => d.level * 100 + d.percent > before[id]).map(([id]) => id);
    expect(moved.sort()).toEqual([...promised.into].sort());
  });
});

describe('breaking the seal early costs what the warning says', () => {
  function breakEarly(g: Game) {
    g.beginSeclusion('season', 'insight', 'metal');
    g.state.time.worldSec += DAY_REAL_SEC * 10;
    const said = earlyExit(g.state);
    const heart = g.state.player.daoHeart;
    const report = g.breakSeclusion();
    return { said, lost: heart - g.state.player.daoHeart, report };
  }

  it('a quarter kept and 8 Dao Heart, with no Dao of Stone', () => {
    const g = game();
    g.state.player.daoHeart = 60;
    const { said, lost } = breakEarly(g);
    expect(said).toEqual({ keep: EARLY_EXIT_KEEP, heartLoss: EARLY_EXIT_DAO_HEART });
    expect(lost).toBe(EARLY_EXIT_DAO_HEART);
  });

  it('more kept and no Dao Heart lost, with the Dao of Stone awake at Unity', () => {
    const g = game(12);
    g.state.player.daoHeart = 60;
    g.state.daos.stone.level = MAX_DAO_LEVEL;
    g.state.beyond.throne = ['stone'];
    const { said, lost } = breakEarly(g);
    expect(said.heartLoss).toBe(0);
    expect(said.keep).toBeGreaterThan(EARLY_EXIT_KEEP);
    expect(lost).toBe(0);
  });
});

describe('a save from before', () => {
  it('has no Dao chosen, no sealing again, and no moments', () => {
    const raw = JSON.parse(serialize(createInitialState(2, 0)));
    raw.version = 44;
    raw.seclusion = { termId: null, startedDay: -1, startedAt: 0, missed: [], lastTickDay: -1, focus: 'qi' };
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.seclusion).toMatchObject({ focus: 'qi', daoId: null, repeat: false, momentDays: [], moment: null });
  });
});
