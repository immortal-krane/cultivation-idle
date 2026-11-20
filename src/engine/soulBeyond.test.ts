import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import { SECRET_REALMS } from '../data/secretRealms';
import {
  MARGIN_PER_REALM,
  MARGIN_SEE_BLOW,
  MARGIN_SEE_DOOR,
  palaceArtMult,
  PERSONAL_ANSWERS,
  SOUL_ANCHORS,
  SOUL_RANKS,
  SOUL_STAGES,
  SOUL_TRIAL_TO,
  soulDamageBonusPct,
  soulImprints,
  soulSense,
  TRUE_SELF_RANK,
} from '../data/soul';
import { Game } from './game';
import { createInitialState } from './state';
import { bossForewarned } from './systems/combat';
import { chooseFloor } from './systems/secretRealm';
import { senseMargin, spiritualSense } from './systems/sense';
import { reachWithSoul, setPalaceArt, soulTalent, worldBlocker } from './systems/soul';

// The Soul Road, release 4 (docs/SOUL-ROAD-PLAN.md): six realms past the Eternal Soul, the palace
// art, the World Soul, and the Sense margin.

function game(realm: number, rank: number): Game {
  const g = new Game(createInitialState(29, 0), 'test');
  g.createCharacter({ name: 'Test', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.player.soulStrength = 'divine';
  g.state.soul.rank = rank;
  g.state.soul.anchor = 'name';
  return g;
}

describe('past the Eternal Soul', () => {
  it('six more realms, each gated by a qi realm past Dao Ancestor, with a trial and a personal answer', () => {
    const beyond = SOUL_RANKS.filter((r) => r.rank > 12);
    expect(beyond.map((r) => r.name)).toEqual(['Soul Palace', 'World Soul', 'Chaos Soul', 'Origin Soul', 'Unbound Soul', 'True Self']);
    for (const r of beyond) {
      expect(r.realmReq, r.name).toBeGreaterThan(17);
      expect(SOUL_TRIAL_TO[r.rank]?.choices.length, r.name).toBe(3);
      for (const a of SOUL_ANCHORS) expect(PERSONAL_ANSWERS[r.rank]?.[a.id], `${r.name} ${a.id}`).toBeTruthy();
    }
    expect(soulTalent(game(41, 12).state).ceiling).toBe(TRUE_SELF_RANK);
  });

  it('4 Imprints and +30 Sense a realm go on; soul damage holds at +30%', () => {
    expect(soulImprints(13) - soulImprints(12)).toBe(4);
    expect(soulSense(13, 0) - soulSense(12, 0)).toBe(30);
    for (let r = 13; r <= TRUE_SELF_RANK; r++) expect(soulDamageBonusPct(r, 0)).toBe(30);
    expect(soulDamageBonusPct(12, SOUL_STAGES.length - 1)).toBe(30);
  });

  it('the palace art strikes a quarter harder, half again with the Unbound Soul, a third again at the True Self', () => {
    expect(palaceArtMult(12)).toBe(1);
    expect(palaceArtMult(13)).toBe(1.25);
    expect(palaceArtMult(17)).toBeCloseTo(1.875, 5);
    expect(palaceArtMult(18)).toBeCloseTo(2.5, 5);
    const g = game(18, 13);
    expect(setPalaceArt(g, 'soulNeedle')).toBe(false);
    g.state.player.learnedTechniques.push('soulNeedle');
    expect(setPalaceArt(g, 'soulNeedle')).toBe(true);
    g.state.player.learnedTechniques.push('cloudPiercingThrust');
    expect(setPalaceArt(g, 'cloudPiercingThrust')).toBe(false);
  });

  it('the World Soul draws a chance encounter once a day', () => {
    const g = game(24, 13);
    expect(worldBlocker(g.state)).toMatch(/World Soul/);
    g.state.soul.rank = 14;
    expect(reachWithSoul(g)).toBe(true);
    expect(g.state.opportunities.inbox.length).toBeGreaterThan(0);
    expect(worldBlocker(g.state)).toMatch(/once today/);
  });
});

describe('the Sense margin', () => {
  it('is your Sense less what the foe’s realm alone gives, so only the soul builds it', () => {
    const g = game(17, 0);
    expect(senseMargin(g.state, 17)).toBe(spiritualSense(g.state) - MARGIN_PER_REALM * 17);
    g.state.soul.rank = 12;
    g.state.soul.stage = 3;
    expect(senseMargin(g.state, 17)).toBeGreaterThanOrEqual(MARGIN_SEE_BLOW);
  });

  it('at 150 a boss’s blow is seen coming, and the Origin Soul adds its warning', () => {
    const g = game(17, 0);
    const boss = Object.values(MONSTERS).find((m) => m.boss && m.realm === 17)!;
    g.state.soul.rank = 0;
    expect(bossForewarned(g.state, boss.realm)).toBe(0);
    g.state.soul.rank = 12;
    g.state.soul.stage = 3;
    expect(bossForewarned(g.state, boss.realm)).toBeCloseTo(0.1, 5);
    g.state.soul.rank = 16;
    expect(bossForewarned(g.state, boss.realm)).toBeCloseTo(0.2, 5);
  });

  it('at 300 both doors of a secret realm’s fork are seen', () => {
    const def = SECRET_REALMS.find((d) => d.floors >= 6)!;
    const g = game(def.minRealm, 0);
    g.state.sense.tempered = MARGIN_SEE_DOOR + MARGIN_PER_REALM * def.maxRealm;
    g.state.secretRealms.run = {
      realmId: def.id, openingId: 1, closesAt: Date.now() + 3_600_000, floor: 1, hp: 1e12, supplies: 5,
      bag: {}, secured: {}, bagStones: 0, securedStones: 0, steleUsed: false,
      event: { type: 'spring', resolved: true, result: null, success: true },
    };
    let saw = false;
    for (let n = 0; n < 200 && !saw; n++) {
      const run = g.state.secretRealms.run!;
      run.floor = 1;
      run.event = { type: 'spring', resolved: true, result: null, success: true };
      chooseFloor(g, 'deeper', Date.now());
      const ev = g.state.secretRealms.run!.event;
      if (ev.type === 'fork') {
        expect(ev.seen).toEqual([true, true]);
        saw = true;
      }
    }
    expect(saw).toBe(true);
  });
});
