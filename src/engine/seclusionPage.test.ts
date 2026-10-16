import { describe, expect, it } from 'vitest';
import { DAO_PERCENT_MAX } from '../data/daos';
import { MOMENTS, momentsFor, SECLUSION_BY_ID } from '../data/seclusion';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { serialize, upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { gainInsightSpilling } from './systems/dao';
import { inSeclusion, seclusionOutlook, tickSeclusion } from './systems/seclusion';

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
