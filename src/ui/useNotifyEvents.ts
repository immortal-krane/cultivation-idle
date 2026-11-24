import { useEffect, useRef } from 'react';
import { REALMS } from '../data/realms';
import { breakthroughChance, isAtBottleneck, nextRealmAvailable } from '../engine/systems/cultivation';
import { notify } from '../platform/notify';
import { alertWanted, getSettings, type AlertKind } from '../platform/settings';
import { queueRunning } from '../engine/systems/activityQueue';
import { nextRealmFor } from '../engine/systems/secretRealm';
import { useGame } from './useGame';

/**
 * The moments worth calling a player back for, sent as notifications (platform/notify.ts decides
 * whether one is actually shown: switched on, allowed, and the game out of sight).
 *
 * Each fires on the change, never on the state: loading a save that is already ready to break
 * through is not news, and neither is the tenth second of being ready.
 */
export function useNotifyEvents(): void {
  const game = useGame();
  const s = game.state;
  // Able to try it, not just full: a realm's other demands (a Dao's level, a lord beaten) come first.
  const ready = isAtBottleneck(s) && nextRealmAvailable(s) && breakthroughChance(game, []).requirements.every((r) => r.met);
  const emerged = !!s.seclusion.pendingReport;
  const defeats = s.stats.defeats ?? 0;
  const next = REALMS[s.player.realm + 1]?.name;
  const realm = nextRealmFor(s, Date.now());
  const realmOpen = realm?.open ? realm.def.id : null;
  const queue = queueRunning(s);
  const invaded = s.invasion.active?.townId ?? null;
  const was = useRef({ ready, emerged, defeats, realmOpen, queue, invaded });
  // Only the kinds the player has left on (Settings, the roadmap's alerts you choose).
  const send = (kind: AlertKind, title: string, body: string, tag: string) => {
    if (alertWanted(getSettings(), kind)) notify(title, body, tag);
  };

  useEffect(() => {
    const before = was.current;
    if (ready && !before.ready) send('breakthrough', 'Ready to break through', `Your base is steady. ${next ?? 'The next realm'} is one step away.`, 'breakthrough');
    if (emerged && !before.emerged) send('seclusion', 'Your seclusion has ended', 'You emerge. Come and see what the time brought.', 'seclusion');
    if (defeats > before.defeats) send('defeat', 'Driven out of a fight', 'You fled to recover, and have gone back to meditating.', 'defeat');
    if (realmOpen && realmOpen !== before.realmOpen && realm) send('secretRealm', 'A secret realm has opened', `The ${realm.def.name} is open for ${realm.def.openMinutes} minutes.`, 'secret-realm');
    if (before.queue && !queue && s.activityQueue.length === 0) send('queue', 'Your queue is done', 'Every job in it is finished. Your default activity has taken over.', 'queue');
    if (invaded && invaded !== before.invaded) send('invasion', 'Invaders on the march', 'A town is under attack. Hold its gate from Combat, World Events.', 'invasion');
    was.current = { ready, emerged, defeats, realmOpen, queue, invaded };
    // realm is read through realmOpen, its id; the object itself is new every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, emerged, defeats, next, realmOpen, queue, invaded]);
}
