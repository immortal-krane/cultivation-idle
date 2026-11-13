import { describe, expect, it } from 'vitest';
import { SECT_RANKS } from '../data/sects';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { upgradeRaw } from './save';
import { createInitialState } from './state';
import { abandonMission,
  acceptMission, generateMission, PERIL_CHANCE, PERIL_HOURS, rankTrialBlocker, RANK_TRIAL_SHARE, tickSect } from './systems/sect';

// O_foR_LiL_olD, 2026-11-04: rise in a sect by strength, and perilous missions that punish failure.

function member(rank: number, realm: number): Game {
  const g = new Game(createInitialState(61, 0), 'test');
  g.createCharacter({
    name: 'Test',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.player.karma = 0;
  g.joinSect('azureCloud');
  g.state.sect.rank = rank;
  return g;
}

describe('a trial of rank', () => {
  it('asks for the realm and half the contribution, once a day', () => {
    const g = member(1, 10);
    const next = SECT_RANKS[2];
    g.state.sect.totalContribution = 0;
    expect(rankTrialBlocker(g.state)).toMatch(/half/);
    g.state.sect.totalContribution = Math.ceil(next.contribution * RANK_TRIAL_SHARE);
    expect(rankTrialBlocker(g.state)).toBeNull();
    g.state.sect.totalContribution = next.contribution;
    expect(rankTrialBlocker(g.state)).toMatch(/already earns/);
  });

  it('won, raises you a rank whatever contribution is still owed', () => {
    const g = member(1, 12);
    g.state.sect.totalContribution = Math.ceil(SECT_RANKS[2].contribution * RANK_TRIAL_SHARE);
    const r = g.standRankTrial();
    expect(r?.won).toBe(true);
    expect(g.state.sect.rank).toBe(2);
  });

  it('is stood once a day', () => {
    const g = member(1, 12);
    g.state.sect.totalContribution = Math.ceil(SECT_RANKS[2].contribution * RANK_TRIAL_SHARE);
    g.state.sect.trialDay = Math.floor(g.state.time.worldSec / DAY_REAL_SEC);
    expect(rankTrialBlocker(g.state)).toMatch(/today/);
    g.state.time.worldSec += DAY_REAL_SEC;
    expect(rankTrialBlocker(g.state)).toBeNull();
  });
});

describe('a perilous mission', () => {
  function withPeril(): { g: Game; uid: number } {
    const g = member(2, 4);
    for (let i = 0; i < 400; i++) {
      const m = generateMission(g);
      if (m.perilous) {
        g.state.sect.missions = [m];
        // Its day starts when it is accepted (roadmap stage 36).
        expect(acceptMission(g, m.uid)).toBe(true);
        return { g, uid: m.uid };
      }
    }
    throw new Error(`no perilous mission in 400 tries at a ${PERIL_CHANCE} chance`);
  }

  it('fails when its time runs out: contribution lost, and hurt', () => {
    const { g } = withPeril();
    g.state.sect.contribution = 10_000;
    g.state.lastUpdate += (PERIL_HOURS + 1) * 3600 * 1000;
    tickSect(g);
    expect(g.state.sect.missions.some((m) => m.perilous)).toBe(false);
    expect(g.state.sect.contribution).toBeLessThan(10_000);
    expect(g.state.buffs.some((b) => b.id === 'perilFailed')).toBe(true);
  });

  it('fails when it is given up', () => {
    const { g, uid } = withPeril();
    g.state.sect.contribution = 10_000;
    abandonMission(g, uid);
    expect(g.state.sect.contribution).toBeLessThan(10_000);
  });
});

it('a save from before has never stood a trial', () => {
  const raw = JSON.parse(JSON.stringify(createInitialState(1, 0)));
  delete raw.sect.trialDay;
  raw.version = 93;
  expect(upgradeRaw(raw).sect.trialDay).toBe(-1);
});
