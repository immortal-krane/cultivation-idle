import { describe, expect, it } from 'vitest';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { Game } from './game';
import { createInitialState } from './state';
import { endLife } from './systems/legacy';
import { introSeen } from './systems/tutorial';

// A page introduces itself once per cultivator, not once per life (audit AD-0138). The Legacy page
// promises a new life keeps "every page you have opened"; a veteran was instead handed every page's
// "Start here" card again at each birth, one Got it per page per life.

const BORN = { name: 'Bot', gender: 'female', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'basicBreathing', path: 'jian' } as const;

/** Pages with an introduction of their own, named here so a renamed page fails loudly. */
const READ = ['codex', 'combat'];
const UNREAD = 'lineage';

function firstLife(): Game {
  const g = new Game(createInitialState(4, 0), 'test');
  g.save = () => {};
  g.createCharacter({ ...BORN, root: { ...BORN.root, elements: [...BORN.root.elements] } });
  return g;
}

/** End this life and be born again, the way the Legacy page does it. */
function turnTheWheel(g: Game): void {
  endLife(g, 'voluntary');
  g.reincarnate();
  g.createCharacter({ ...BORN, root: { ...BORN.root, elements: [...BORN.root.elements] } });
}

describe('page introductions across lives', () => {
  it('names pages that exist', () => {
    for (const key of [...READ, UNREAD]) expect(UNLOCK_BY_KEY[key], key).toBeDefined();
  });

  it('a first life starts with nothing read and the opening still to walk', () => {
    const g = new Game(createInitialState(4, 0), 'test');
    g.save = () => {};
    // The prologue painting, read on the creation screen before this cultivator existed.
    g.dismissIntro('prologue');
    g.createCharacter({ ...BORN, root: { ...BORN.root, elements: [...BORN.root.elements] } });
    expect(g.state.legacy.lives).toBe(0);
    expect(g.state.tutorial.seen).toEqual([]);
    expect(g.state.tutorial.opened).toBe(false);
    expect(g.state.story.seen, 'the prologue read at creation is not told twice').toContain('p0');
    for (const key of [...READ, UNREAD]) expect(introSeen(g.state, key), key).toBe(false);
  });

  it('a second life keeps what was read', () => {
    const g = firstLife();
    g.finishOpening();
    for (const key of READ) g.dismissIntro(key);
    turnTheWheel(g);
    expect(g.state.legacy.lives).toBe(1);
    for (const key of READ) expect(introSeen(g.state, key), `${key} introduces itself again`).toBe(true);
    expect(g.state.tutorial.seen).toEqual(READ);
  });

  it('a second life is not walked through the opening again', () => {
    const g = firstLife();
    g.finishOpening();
    turnTheWheel(g);
    expect(g.state.tutorial.opened).toBe(true);
  });

  it('a page first opened in a later life still introduces itself, once', () => {
    const g = firstLife();
    g.finishOpening();
    for (const key of READ) g.dismissIntro(key);
    turnTheWheel(g);
    expect(introSeen(g.state, UNREAD)).toBe(false);
    g.dismissIntro(UNREAD);
    expect(introSeen(g.state, UNREAD)).toBe(true);
    // And it stays read through the life after that.
    turnTheWheel(g);
    expect(g.state.legacy.lives).toBe(2);
    for (const key of [...READ, UNREAD]) expect(introSeen(g.state, key), `${key} introduces itself again`).toBe(true);
  });

  it('every later life still begins its story from the prologue', () => {
    const g = new Game(createInitialState(4, 0), 'test');
    g.save = () => {};
    g.dismissIntro('prologue');
    g.createCharacter({ ...BORN, root: { ...BORN.root, elements: [...BORN.root.elements] } });
    g.finishOpening();
    for (const life of [1, 2]) {
      turnTheWheel(g);
      expect(g.state.legacy.lives).toBe(life);
      // The creation painting is a first life's; a reborn cultivator is told the prologue in the game.
      expect(g.state.story.seen, `life ${life + 1} skips the prologue`).not.toContain('p0');
      expect(g.state.tutorial.seen).not.toContain('prologue');
    }
  });

  it('"Show page introductions again" clears the list in any life', () => {
    const g = firstLife();
    g.finishOpening();
    for (const key of READ) g.dismissIntro(key);
    g.replayIntros();
    expect(g.state.tutorial.seen).toEqual([]);

    for (const key of READ) g.dismissIntro(key);
    turnTheWheel(g);
    expect(g.state.tutorial.seen).toEqual(READ);
    g.setGuidance(false);
    g.replayIntros();
    expect(g.state.tutorial.seen).toEqual([]);
    expect(g.state.tutorial.off, 'asking for the introductions turns guidance back on').toBe(false);
    for (const key of READ) expect(introSeen(g.state, key), key).toBe(false);
    // Asked for in this life, so the life after does not quietly bring back what was cleared.
    turnTheWheel(g);
    expect(g.state.tutorial.seen).toEqual([]);
  });
});
