// The Foundations audit, 8 Dec 2026: Beyond Heaven's buttons say whether they spend, fight or collect,
// and each power names its action and whose world or life it changes.
import { describe, expect, it } from 'vitest';
import { realmTitle } from '../data/realms';
import { createInitialState } from './state';
import { NAME_REALM, OWN_REALM_COST, WELL_FILL_SEC } from './systems/beyond';
import { PRINCIPLE_REALM } from './systems/beyondOrigin';
import { beyondActionTag, thresholdLine } from './systems/foundationsBeyond';

describe('Beyond Heaven says what each button does', () => {
  it('tags each realm power as spending, a fight, or collecting, and names whose world each power changes', () => {
    const s = createInitialState(7, 0);
    s.player.realm = PRINCIPLE_REALM;
    s.beyond.wellSec = WELL_FILL_SEC * 2;

    const shape = beyondActionTag(s, 'shapeRealm');
    expect(shape.kind).toBe('spends');
    expect(shape.tag).toMatch(new RegExp(`^Spends ${OWN_REALM_COST} `));
    expect(shape.tag.endsWith(':')).toBe(true);
    expect(beyondActionTag(s, 'storm')).toMatchObject({ kind: 'starts', tag: 'Starts a fight:' });
    expect(beyondActionTag(s, 'tribute')).toMatchObject({ kind: 'collects', tag: 'Collect:' });
    const well = beyondActionTag(s, 'well');
    expect(well).toMatchObject({ kind: 'collects', tag: 'Collect:' });
    expect(well.note).toContain('2 draws are ready');

    const principles = thresholdLine(s, 'principles');
    expect(principles.reached).toBe(true);
    expect(principles.action).toBe('Rewrite the principles');
    expect(principles.changes).toMatch(/^Changes your world/);

    expect(thresholdLine(s, 'shapes').changes).toContain('Your friend’s universe stays as it was');
    expect(thresholdLine(s, 'echoes').action).toBeNull();

    const name = thresholdLine(s, 'name');
    expect(name.reached).toBe(false);
    expect(name.changes).toBe('Changes every life after this.');
    expect(name.text).toContain(`Opens at ${realmTitle(NAME_REALM)}`);
  });
});
