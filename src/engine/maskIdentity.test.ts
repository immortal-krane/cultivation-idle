import { describe, expect, it } from 'vitest';
import { ABODE_LOCATIONS, ROOMS } from '../data/abode';
import { COMPANIONS } from '../data/companions';
import { RIVALS } from '../data/rivals';
import { Game } from './game';
import { collectSources } from './modifiers';
import { upgradeRaw } from './save';
import { createInitialState, SAVE_VERSION } from './state';
import { abodeModifierSources, qiDensity } from './systems/abode';
import { askBlocker, askFaceAway } from './systems/companionAsks';
import { affinity, partnerAllyPower, vowRequirements } from './systems/companions';
import { masked } from './systems/maskFace';
import { witness } from './systems/natures';
import { renown } from './systems/renown';

// The mask as its own identity (docs/MASK-IDENTITY-PLAN.md; JOLicorice).

function game(): Game {
  const g = new Game(createInitialState(17, 0), 'test');
  g.createCharacter({ name: 'Two Faces', gender: 'male', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  g.state.player.realm = 2;
  return g;
}

const friend = COMPANIONS.find((c) => c.kind !== 'rival')!.id;
const rival = RIVALS[0].id;

describe('two faces', () => {
  it('the mask has its own relations, and your own come back when it comes off', () => {
    const g = game();
    const s = g.state;
    s.companions.affinity[friend] = 70;
    s.rivals[rival].relation = -60;
    g.makeMask('The Grey Fox');
    expect(masked(s)).toBe(true);
    expect(affinity(s, friend)).toBe(0);
    expect(s.rivals[rival].relation).toBe(0);
    s.companions.affinity[friend] = 30;
    s.rivals[rival].relation = 40;
    g.wearMask(false);
    expect(affinity(s, friend)).toBe(70);
    expect(s.rivals[rival].relation).toBe(-60);
    g.wearMask(true);
    expect(affinity(s, friend)).toBe(30);
    expect(s.rivals[rival].relation).toBe(40);
  });

  it('your Dao companion is never fooled, and a mask cannot swear the vow', () => {
    const g = game();
    const s = g.state;
    s.companions.partner = friend;
    s.companions.affinity[friend] = 90;
    g.makeMask('The Grey Fox');
    expect(affinity(s, friend)).toBe(90);
    s.companions.partner = null;
    expect(vowRequirements(s, friend).find((r) => r.label.includes('mask'))?.met).toBe(false);
  });

  it('seen through, every relation falls to the lower of the two faces', () => {
    const g = game();
    const s = g.state;
    s.companions.affinity[friend] = 70;
    s.rivals[rival].relation = -60;
    g.makeMask('The Grey Fox');
    s.companions.affinity[friend] = 20;
    s.rivals[rival].relation = 50;
    const m = renown(s).mask!;
    for (let i = 0; i < 2000 && !m.exposed; i++) {
      s.time.worldSec += 3;
      witness(g, 'cruel', 'Masked');
    }
    expect(m.exposed).toBe(true);
    expect(masked(s)).toBe(false);
    expect(affinity(s, friend)).toBe(20);
    expect(s.rivals[rival].relation).toBe(-60);
    expect(m.relations).toBeNull();
  });
});

describe('what a mask leaves behind', () => {
  it('the abode gives nothing and its qi is an open hillside', () => {
    const g = game();
    const s = g.state;
    s.abode.location = ABODE_LOCATIONS[ABODE_LOCATIONS.length - 1].id;
    const room = ROOMS.find((r) => r.perLevel.length)!;
    s.abode.rooms[room.id] = 1;
    const home = qiDensity(s);
    const label = abodeModifierSources(s)[0].source;
    g.makeMask('The Grey Fox');
    expect(qiDensity(s)).toBeLessThan(home);
    expect(qiDensity(s)).toBe(ABODE_LOCATIONS[0].qiDensity);
    expect(collectSources(s).some((x) => x.source === label)).toBe(false);
    g.wearMask(false);
    expect(collectSources(s).some((x) => x.source === label)).toBe(true);
  });

  it('the partner does not fight beside a mask, and the sect and Martial Stage are shut', () => {
    const g = game();
    const s = g.state;
    s.companions.partner = friend;
    expect(partnerAllyPower(s, 100)).toBeGreaterThan(0);
    g.makeMask('The Grey Fox');
    expect(partnerAllyPower(s, 100)).toBe(0);
    expect(g.enterOpenTournament()).toBeNull();
    expect(g.runTournament()).toBeNull();
    expect(s.log.some((l) => l.text.includes('Martial Stage fights under true names'))).toBe(true);
  });

  it('a request asked of one face waits while the other is worn', () => {
    const g = game();
    const s = g.state;
    s.companions.ask = { id: friend, kind: 'meet', itemId: null, qty: 1, monsterId: null, since: 0, regionId: 'x', untilDay: 99, text: 'Come' };
    g.makeMask('The Grey Fox');
    expect(askFaceAway(s)).toBe(true);
    expect(askBlocker(s)).toMatch(/own face/);
    g.wearMask(false);
    expect(askFaceAway(s)).toBe(false);
  });

  it('a mask worn in an older save sets your own face aside', () => {
    const g = game();
    g.state.companions.affinity[friend] = 70;
    const raw = JSON.parse(JSON.stringify(g.state));
    raw.version = 157;
    raw.renown.mask = { name: 'Old Fox', on: true, lands: {}, exposed: false };
    const up = upgradeRaw(raw);
    expect(up.version).toBe(SAVE_VERSION);
    expect(up.renown.mask!.relations!.affinity[friend]).toBe(70);
    expect(up.companions.affinity[friend] ?? 0).toBe(0);
  });
});
