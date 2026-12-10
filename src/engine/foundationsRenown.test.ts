import { describe, expect, it } from 'vitest';
import { DISCIPLE_BACKGROUNDS } from '../data/discipleStories';
import { MASTER_BY_ID, TAKE_DISCIPLE_REALM } from '../data/lineage';
import { Game } from './game';
import { createInitialState } from './state';
import { lineageFirstStep, teachingOffer } from './systems/lineageFirstStep';
import { currentRegionId } from './systems/place';
import { whoKnowsYou } from './systems/whoKnowsYou';

// The Foundations audit, 8 Dec 2026: who knows you and as whom before a costly social choice, and
// the first thing to do on Master & Disciples.

function game(realm = 0): Game {
  const g = new Game(createInitialState(41, 0), 'test');
  g.createCharacter({
    name: 'Lin Yuan',
    root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] },
    physique: null,
    luck: 50,
    manual: 'azureWoodScripture',
    path: 'jian',
  });
  g.state.player.realm = realm;
  return g;
}

describe('who knows you (the Foundations audit, 8 Dec 2026)', () => {
  it('names the person and the land apart, by your own name or the mask', () => {
    const g = game(4);
    const own = whoKnowsYou(g.state, 'linTian');
    expect(own.face).toBe('Lin Yuan');
    expect(own.person).toContain('Lin Tian knows you as Lin Yuan');
    expect(own.land).toContain('nobody knows Lin Yuan');

    g.state.renown.lands[currentRegionId(g.state)] = { fame: 65, infamy: 0 };
    expect(whoKnowsYou(g.state).land).toContain('Lin Yuan is famed');
    expect(whoKnowsYou(g.state).person).toBeNull();

    expect(g.makeMask('Masked Blade')).toBe(true);
    const masked = whoKnowsYou(g.state, 'linTian');
    expect(masked.face).toBe('Masked Blade');
    expect(masked.person).toContain('Lin Tian knows you only as Masked Blade');
    // The land knows the mask, a stranger, not the famed own name.
    expect(masked.land).toContain('you are only Masked Blade, a stranger');
    expect(masked.land).toContain('not Lin Yuan');

    g.wearMask(false);
    expect(whoKnowsYou(g.state, 'linTian').person).toContain('does not know you are Masked Blade');
  });
});

describe('the first step on Master & Disciples (the Foundations audit, 8 Dec 2026)', () => {
  it('offers a master you qualify for, then guidance, and teaching once it opens', () => {
    const g = game(0);
    const first = lineageFirstStep(g.state);
    expect(first.kind).toBe('takeMaster');
    if (first.kind !== 'takeMaster') return;
    expect(first.text).toContain(MASTER_BY_ID[first.masterId].name);
    expect(teachingOffer(g.state)).toContain('opens at');

    expect(g.takeMaster(first.masterId)).toBe(true);
    expect(lineageFirstStep(g.state).kind).toBe('guidance');
    g.askGuidance();
    expect(lineageFirstStep(g.state).kind).toBe('wait');

    g.state.player.realm = TAKE_DISCIPLE_REALM;
    g.state.lineage.candidates = [
      { uid: 900, name: 'Wen Lu', gender: 'female', grade: 'human', realm: 0, progress: 0, taughtCount: 0, takenAt: 0, background: DISCIPLE_BACKGROUNDS[0].id, closeness: 0, read: 0, choice: null, timeDate: null },
    ];
    expect(teachingOffer(g.state)).toContain('You can take a disciple now');
    const take = lineageFirstStep(g.state);
    expect(take.kind).toBe('takeDisciple');
    expect(take.text).toContain('Wen Lu');
  });
});
