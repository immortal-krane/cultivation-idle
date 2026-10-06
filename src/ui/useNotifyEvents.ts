import { useEffect, useRef } from 'react';
import { REALMS } from '../data/realms';
import { isAtBottleneck, nextRealmAvailable } from '../engine/systems/cultivation';
import { notify } from '../platform/notify';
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
  const ready = isAtBottleneck(s) && nextRealmAvailable(s);
  const emerged = !!s.seclusion.pendingReport;
  const defeats = s.stats.defeats ?? 0;
  const next = REALMS[s.player.realm + 1]?.name;
  const realm = nextRealmFor(s, Date.now());
  const realmOpen = realm?.open ? realm.def.id : null;
  const was = useRef({ ready, emerged, defeats, realmOpen });

  useEffect(() => {
    const before = was.current;
    if (ready && !before.ready) notify('Ready to break through', `Your base is steady. ${next ?? 'The next realm'} is one step away.`, 'breakthrough');
    if (emerged && !before.emerged) notify('Your seclusion has ended', 'You emerge. Come and see what the time brought.', 'seclusion');
    if (defeats > before.defeats) notify('Driven out of a fight', 'You fled to recover, and have gone back to meditating.', 'defeat');
    if (realmOpen && realmOpen !== before.realmOpen && realm) notify('A secret realm has opened', `The ${realm.def.name} is open for ${realm.def.openMinutes} minutes.`, 'secret-realm');
    was.current = { ready, emerged, defeats, realmOpen };
    // realm is read through realmOpen, its id; the object itself is new every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, emerged, defeats, next, realmOpen]);
}
