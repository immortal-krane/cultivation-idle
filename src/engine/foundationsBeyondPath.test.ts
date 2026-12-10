// The Foundations audit, 8 Dec 2026: each realm of the Path Beyond the Dao leads with its one decision.
import { describe, expect, it } from 'vitest';
import { CREATION_REALM, ETERNITY_REALM, PACT_REALM, UNBIND_REALM, UNWRITE_REALM, VOID_REALM } from '../data/beyondPath';
import { Game } from './game';
import { createInitialState } from './state';
import { pathDecision, secondsToTomorrow } from './systems/pathDecision';
import { localDateKey } from './systems/time';

const NOW = new Date(2026, 10, 6, 12).getTime();

function at(realm: number): Game {
  const g = new Game(createInitialState(7, 0), 'test');
  g.createCharacter({ name: 'Walker', root: { grade: 'human', elements: [{ element: 'wood', purity: 60 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.player.realm = realm;
  return g;
}

describe('the path beyond names each realm\'s decision', () => {
  it('gives every realm one choice with its real stakes and daily waits', () => {
    const g = at(ETERNITY_REALM);
    const s = g.state;
    const say = (r: number) => pathDecision(s, r, NOW)!;
    expect(say(VOID_REALM).choice).toBe('when to turn back');
    expect(say(VOID_REALM).stakes).toContain('16% harder');
    expect(say(VOID_REALM).stakes).toContain('keeps 50%');
    expect(say(PACT_REALM).stakes).toContain('up to +25%');
    expect(say(PACT_REALM).stakes).toContain('up to -15%');
    expect(say(UNBIND_REALM).choice).toBe('which rule to untie');
    expect(say(CREATION_REALM).stakes).toContain('up to 105%');
    expect(say(UNWRITE_REALM).stakes).toContain('once a life');
    expect(say(ETERNITY_REALM).stakes).toContain('14% harder');
    expect(say(ETERNITY_REALM).stakes).toContain('+40%');
    expect(pathDecision(s, 35, NOW)).toBeNull();

    // Nothing waits until something has been spent today.
    expect(say(PACT_REALM).waitSec).toBeNull();
    s.beyond.pactDay = localDateKey(NOW);
    s.beyond.ladder.shutDay = localDateKey(NOW);
    expect(say(PACT_REALM).waitSec).toBe(12 * 3600);
    expect(say(ETERNITY_REALM).waitSec).toBe(secondsToTomorrow(NOW));

    // Out on a walk, the stakes are the purse in hand.
    s.beyond.voidWalk = { depth: 3, stones: 1000, items: 0 };
    expect(say(VOID_REALM).stakes).toContain('keep 500');

    s.beyond.unwritten = true;
    expect(say(UNWRITE_REALM).stakes).toContain('spent for this life');
  });
});
