import { describe, expect, it } from 'vitest';
import { BLOODLINES, CHILD_TRAIT_CHANCE, PLAIN_GUARD, stanceInTrial } from '../data/bodyRoad';
import { BIND_XP_SHARE, EVOLUTIONS } from '../data/beasts';
import { CLARITY_FOR_TRIAL, REMNANT_FROM, SOUL_ANCHORS } from '../data/soul';
import { duration } from '../ui/format';
import { newSimGame } from './balance/sim';
import type { BeastInstance } from './state';
import { nextRoadRealm } from './systems/bodyRoad';
import { bindStakes, bloodlineHeirs, bloodlineOrigin, evolveStakes, soulRecoverSec, soulTrialStakes, stanceSwitchLine } from './systems/foundationsBodySoulBeast';

// The Foundations audit, 8 Dec 2026: a stance says what switching does to the next trial, a bloodline
// where it came from and who can carry it on, a soul trial what failing costs (never which answer is
// right), and evolving or binding a beast which one changes, for good or not, and what is lost.

describe('the Foundations audit: body, soul and beast stakes', () => {
  it('a stance not worn says what it does to the next trial, against the stance worn now', () => {
    const g = newSimGame(1);
    const s = g.state;
    s.bodyRoad.realm = 3;
    s.bodyRoad.stance = null;
    const kind = nextRoadRealm(s)!.trial!.kind;
    const mountain = stanceInTrial('mountain', kind);
    const line = stanceSwitchLine(s, 'mountain')!;
    expect(line).toContain('Switching to Mountain: in your next trial');
    expect(line).toContain(`a perfect guard turns ${Math.round(mountain.guard.perfect * 100)}% (now ${Math.round(PLAIN_GUARD.perfect * 100)}%)`);
    s.bodyRoad.stance = 'mountain';
    expect(stanceSwitchLine(s, 'mountain')).toBeNull();
    expect(stanceSwitchLine(s, 'swallow')).toContain('of impacts slipped (now 0%)');
    expect(stanceSwitchLine(s, null)).toContain('Standing down');
  });

  it('a chosen bloodline says where it came from and who can carry it on', () => {
    const g = newSimGame(1);
    const s = g.state;
    s.bodyRoad.realm = 5;
    expect(bloodlineOrigin(s)).toBeNull();
    expect(g.chooseBloodline(BLOODLINES.find((b) => !b.find)!.id)).toBe(true);
    s.bodyRoad.purity = 40;
    expect(bloodlineOrigin(s)).toBe('Where it came from: chosen at Blood Refining this life.');
    const heirs = bloodlineHeirs(s);
    expect(heirs[0]).toContain(`${Math.round(CHILD_TRAIT_CHANCE * 100)}% chance`);
    expect(heirs[0]).toContain('at purity 20');
    expect(heirs[2]).toContain('starts at purity 20');
    s.legacy.bodyRoad.bloodline = s.bodyRoad.bloodline;
    expect(bloodlineOrigin(s)).toContain('A past life awakened it');
  });

  it('a soul trial says what failing costs and gives the memory as a clue, never the answer', () => {
    const g = newSimGame(1);
    const s = g.state;
    s.soul.rank = REMNANT_FROM - 1;
    s.soul.clarity = 80;
    s.soul.remnant = false;
    s.soul.anchor = SOUL_ANCHORS[0].id;
    const st = soulTrialStakes(s, duration)!;
    expect(st.fail).toBe(
      `Fail and the trial ends there: Clarity falls from 80 to 0. Every stage is kept. No answer can be given until Clarity is back to ${CLARITY_FOR_TRIAL}: about ${duration(soulRecoverSec())} of Still Contemplation, or 2 Soul Nourishing Pills.`,
    );
    expect(st.remnant).toContain('Your first answer binds');
    if (st.clue) expect(st.clue).not.toMatch(/pass/i);
    s.soul.remnant = true;
    expect(soulTrialStakes(s, duration)!.remnant).toContain('bound already');
  });

  it('evolving names the beast and says it is for good; binding says what the spare takes with it', () => {
    const g = newSimGame(1);
    const s = g.state;
    const species = Object.keys(EVOLUTIONS)[0];
    const make = (uid: number, extra: Partial<BeastInstance> = {}): BeastInstance => ({ uid, species, xp: 1000, bound: 0, purity: 60, ...extra });
    s.beasts.owned = [make(901), make(902, { gift: 'quick', nick: 'Pip' })];
    s.abode.rooms.beastPen = 5;
    s.beasts.companions = [901];
    const evo = evolveStakes(s, 901);
    expect(evo[0]).toMatch(/^Changes: .* #901, at your side, companion place 1\.$/);
    expect(evo[1]).toContain('cannot go back');
    const bind = bindStakes(s, 902, 901);
    expect(bind[0]).toContain('Lost for good: Pip #902');
    expect(bind[0]).toContain('its Quick');
    expect(bind[0]).toContain(`Only ${Math.round(BIND_XP_SHARE * 100)}%`);
    expect(bind[1]).toContain('It stays in its place, stronger.');
  });
});
