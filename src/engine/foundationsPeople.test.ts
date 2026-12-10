import { describe, expect, it } from 'vitest';
import { STORY_BEAT_BY_ID } from '../data/story';
import { DAY_REAL_SEC } from '../data/time';
import { Game } from './game';
import { createInitialState } from './state';
import { personNext } from './systems/personNext';
import type { StoryView } from './systems/story';
import { sceneRecall } from './systems/storyRecall';

// A scene recalls the answer it hangs on, and each person says where you stand and what opens next
// (the Foundations audit, 8 Dec 2026).

function made(): Game {
  const g = new Game(createInitialState(5, 0), 'test');
  g.createCharacter({ name: 'T', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  return g;
}

const view = (choices: Record<string, string>, seen: string[]): StoryView => ({ name: 'T', sect: null, partner: null, origin: 'burnedVillage', seen, choices });

describe('the Foundations audit: story recall and people', () => {
  it('a scene recalls the answer it hangs on, and never one the story took for you', () => {
    const seen = ['p0', 'burnedVillage_1', 'burnedVillage_2', 'burnedVillage_3', 'burnedVillage_4'];
    const spared = sceneRecall(view({ burnedVillage_4: 'spare' }, seen), STORY_BEAT_BY_ID.burnedVillage_5b);
    expect(spared).toEqual(['In “The farmer”, you chose: Spare him.']);
    // Taken for an older save (the default road): nothing is recalled as if it were lived.
    expect(sceneRecall(view({}, seen), STORY_BEAT_BY_ID.burnedVillage_5)).toEqual([]);
    // A scene that hangs on nothing recalls nothing.
    expect(sceneRecall(view({ burnedVillage_4: 'spare' }, seen), STORY_BEAT_BY_ID.burnedVillage_2)).toEqual([]);
  });

  it('a person says where you stand, what waits, and what opens next', () => {
    const g = made();
    const s = g.state;
    const id = 'fengXiao';
    expect(personNext(s, id)).toBeNull();
    s.companions.met.push(id);
    s.companions.affinity[id] = 32;
    const a = personNext(s, id)!;
    expect(a.standing).toBe('Acquainted (32)');
    expect(a.waiting).toEqual([]);
    expect(a.next?.text).toBe('Next: a friend who trades with you at Affinity 40 (now 32).');

    s.companions.affinity[id] = 65;
    const today = Math.floor(s.time.worldSec / DAY_REAL_SEC);
    s.companions.ask = { id, kind: 'meet', itemId: null, qty: 0, monsterId: null, since: 0, regionId: 'blackwindMarsh', untilDay: today + 3, text: '' };
    const b = personNext(s, id)!;
    expect(b.standing).toBe('Kindred Spirit (65), a close friend');
    expect(b.waiting[0]).toMatch(/^Asks to meet you in .+\. Go to .+ first\. 3 days left to answer\.$/);
    expect(b.next?.text).toMatch(/^Next: (the Dao vow opens at Affinity 80 \(now 65\)|sworn \w+ at Affinity 100 \(now 65\))\.$/);
  });

  it('your Dao companion says when the next outing or bond perk opens', () => {
    const g = made();
    const s = g.state;
    const id = 'yunQingxuan';
    s.companions.met.push(id);
    s.companions.affinity[id] = 90;
    s.companions.partner = id;
    expect(personNext(s, id)!.next?.text).toBe('Next: an outing together is open now.');
    s.companions.outingDoneDay = Math.floor(s.time.worldSec / DAY_REAL_SEC);
    expect(personNext(s, id)!.next?.text).toBe('Next: Heart-Linked at bond level 3 (now 1).');
  });
});
