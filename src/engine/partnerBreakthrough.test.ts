import { describe, expect, it } from 'vitest';
import { COMPANIONS } from '../data/companions';
import { REALMS } from '../data/realms';
import { newSimGame } from './balance/sim';
import { serialize, upgradeRaw } from './save';
import { companionCultivation, companionProgress, eligibleCompanions, liftPartner, partnerCanBreakThrough } from './systems/companions';

// A partner's breakthrough you saw through left them at the same stage (Aaru, 2026-11-11).

describe('your partner breaks through', () => {
  for (const kind of ['wanderer', 'rival'] as const) {
    it(`a ${kind} partner at a peak enters the next realm, and keeps it`, () => {
      const g = newSimGame(3);
      const s = g.state;
      const partner = COMPANIONS.find((c) => c.kind === kind)!;
      s.companions.partner = partner.id;
      // Put them at the peak of whatever realm they are in.
      const p = companionProgress(s, partner.id);
      const realm = Math.floor(p);
      s.companions.lift[partner.id] = realm + 0.999 - p;
      const before = companionCultivation(s, partner.id);
      expect(before.stage).toBe(REALMS[realm].stageNames.length - 1);
      expect(liftPartner(g)).toBeTruthy();
      const after = companionCultivation(s, partner.id);
      expect(after).toEqual({ realm: realm + 1, stage: 0 });
      // A stage further, not a realm, from the middle of one.
      liftPartner(g);
      expect(companionCultivation(s, partner.id)).toEqual({ realm: realm + 1, stage: 1 });
    });
  }

  it('a partner who has reached the ceiling is not offered a breakthrough that cannot happen', () => {
    const g = newSimGame(3);
    const s = g.state;
    const partner = COMPANIONS.find((c) => c.kind === 'wanderer')!;
    s.companions.partner = partner.id;
    expect(partnerCanBreakThrough(s)).toBe(true);
    expect(eligibleCompanions(s, { stage: 'partner', breakthrough: true })).toHaveLength(1);
    // Past the last realm there is nowhere left to go.
    s.companions.lift[partner.id] = REALMS.length;
    const lift = s.companions.lift[partner.id];
    expect(partnerCanBreakThrough(s)).toBe(false);
    expect(eligibleCompanions(s, { stage: 'partner', breakthrough: true })).toHaveLength(0);
    expect(liftPartner(g)).toBeNull();
    expect(s.companions.lift[partner.id]).toBe(lift);
  });

  it('a save from before has no lift yet', () => {
    const raw = JSON.parse(serialize(newSimGame(3).state));
    raw.version = 107;
    delete raw.companions.lift;
    expect(upgradeRaw(raw).companions.lift).toEqual({});
  });
});
