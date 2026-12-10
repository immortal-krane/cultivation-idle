import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import type { GameState } from '../state';
import { ECHO_REALM, NAME_REALM, OWN_REALM_COST, PRIMORDIAL } from './beyond';
import { ACROSS_REALM, PRINCIPLE_REALM, wellReady } from './beyondOrigin';
import { itemCount } from './inventory';

// The Foundations audit, 8 Dec 2026: Beyond Heaven's buttons did not say what pressing them does.
// Two plain helpers for the page (ui/FoundationsBeyond.tsx):
//
//   beyondActionTag: on a made realm, the tribute, the storm and the well, whether the button SPENDS
//   stock, STARTS a fight, or simply COLLECTS what is ready, as a short leading word.
//   thresholdLine: for the principles, borrowed shapes, echoes and the name in the Dao, which realm
//   opens it, which action does it, and whose world or life it changes.
//
// Nothing here changes a rule: each word is read from the same constants the actions use.

export type BeyondActionKind = 'spends' | 'starts' | 'collects';
export type BeyondAction = 'shapeRealm' | 'tribute' | 'storm' | 'well';

export interface BeyondActionTag {
  kind: BeyondActionKind;
  /** The leading words on the button, ending in a colon. */
  tag: string;
  /** One short line under it: what else the press uses up or risks. */
  note: string;
}

/** What pressing one of Beyond Heaven's realm-power buttons does: spend, fight, or collect. */
export function beyondActionTag(state: GameState, action: BeyondAction): BeyondActionTag {
  if (action === 'shapeRealm') {
    const have = itemCount(state, PRIMORDIAL);
    return {
      kind: 'spends',
      tag: `Spends ${OWN_REALM_COST} ${ITEMS[PRIMORDIAL].name}:`,
      note: `You have ${have}. Shaping starts no fight: you enter it later from Combat, World Events.`,
    };
  }
  if (action === 'storm') {
    return {
      kind: 'starts',
      tag: 'Starts a fight:',
      note: 'Once a day. Losing costs nothing but the health it takes; winning tempers you.',
    };
  }
  if (action === 'tribute') {
    return { kind: 'collects', tag: 'Collect:', note: 'Free, one kind a day: taking one uses up today’s tribute.' };
  }
  const ready = wellReady(state);
  return { kind: 'collects', tag: 'Collect:', note: `Free. ${ready} ${ready === 1 ? 'draw is' : 'draws are'} ready; each press takes one.` };
}

export type BeyondThreshold = 'principles' | 'shapes' | 'echoes' | 'name';

export interface ThresholdLine {
  realm: number;
  /** That realm's title. */
  realmName: string;
  reached: boolean;
  /** The button that does it, as the page labels it, or null when nothing needs pressing. */
  action: string | null;
  /** Whose world or life it changes. */
  changes: string;
  /** The whole line, for the page. */
  text: string;
}

const THRESHOLDS: Record<BeyondThreshold, { realm: number; action: string | null; changes: string }> = {
  principles: { realm: PRINCIPLE_REALM, action: 'Rewrite the principles', changes: 'Changes your world, until you rewrite it again.' },
  shapes: { realm: ACROSS_REALM, action: 'Bring back', changes: 'Changes your world for a day. Your friend’s universe stays as it was.' },
  echoes: { realm: ECHO_REALM, action: null, changes: 'Changes this life: your past lives fight beside you, and are not changed.' },
  name: { realm: NAME_REALM, action: 'Write it', changes: 'Changes every life after this.' },
};

/** Which realm opens this, the action that does it, and whose world or life it changes. */
export function thresholdLine(state: GameState, which: BeyondThreshold): ThresholdLine {
  const t = THRESHOLDS[which];
  const reached = state.player.realm >= t.realm;
  const realmName = realmTitle(t.realm);
  const at = `${reached ? 'Open to you' : `Opens at ${realmName}`}: `;
  const does = t.action ? `“${t.action}” below does it.` : 'nothing to press, it comes on its own.';
  return { realm: t.realm, realmName, reached, action: t.action, changes: t.changes, text: `${at}${does} ${t.changes}` };
}
