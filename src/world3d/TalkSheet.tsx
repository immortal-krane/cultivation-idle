import { COMPANION_BY_ID } from '../data/companions';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { isKnown } from '../engine/systems/companions';
import { isUnlocked } from '../engine/systems/tutorial';
import { Portrait } from '../ui/art/Portrait';
import { meetingArt } from '../ui/art/gameArt';
import { Modal } from '../ui/components';
import { CandidateCard } from '../ui/pages/CompanionsPage';
import { useGame } from '../ui/useGame';
import type { Npc } from './people';
import { lineFor, titleLineFor } from './talk';
import { wornTitle } from '../data/titles';

/**
 * Talking to somebody you walked up to (docs/SPEC.md (M19), M19.4).
 *
 * What there is to say depends on who they are:
 * - A wanderer you have not met: the scene of meeting them, as their encounter describes it, and
 *   the choice to introduce yourself - the same as the encounter's, and counted the same.
 * - Somebody of the cast you know: a line in their own voice, and their card - gifts and time
 *   together, by the same rules as the Dao Companion page. A rival can be challenged on the stage.
 * - A keeper: a word, and the way into their venue.
 * - Anybody else: what they have to say today.
 */
export function TalkSheet({ npc, onClose, onEnter, onGo }: { npc: Npc; onClose: () => void; onEnter?: () => void; onGo?: (page: 'martial') => void }) {
  const game = useGame();
  const s = game.state;
  const def = npc.castId ? COMPANION_BY_ID[npc.castId] : undefined;
  const day = Math.floor(Date.now() / 86_400_000);
  const salt = [...npc.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  // Somebody who is not of the cast may know you by your title, some days.
  const line = (!def && titleLineFor(wornTitle(s), day, salt)) || lineFor(npc.lines, day, salt);
  const known = def ? isKnown(s, def.id) : true;
  const courting = isUnlocked(s, 'companions');

  return (
    <Modal title={npc.name} onClose={onClose} wide art={def ? meetingArt(def.id) : undefined}>
      <div className="talk-head">
        {def ? (
          <Portrait gender={def.gender} seed={def.id} element={def.element} alignment={def.alignment} path={def.path} size={96} title={def.name} />
        ) : (
          <Portrait gender={npc.look.gender} seed={npc.id} element={null} size={72} title={npc.name} />
        )}
        <div className="col stack-1" style={{ minWidth: 0 }}>
          {def && <span className="gold">{def.title}</span>}
          {def && !known ? (
            // Not yet met: how you meet them.
            <p className="talk-scene">{def.meetText}</p>
          ) : (
            <p className="talk-line">“{line}”</p>
          )}
        </div>
      </div>

      {def && !known && (
        <div className="row wrap">
          <button className="primary" onClick={() => game.meetInPerson(def.id)}>
            Introduce yourself
          </button>
          <button onClick={onClose}>Walk on</button>
        </div>
      )}

      {def && known && (
        <>
          {courting ? (
            <CandidateCard def={def} />
          ) : (
            <p className="faint text-sm">
              Seeking a Dao companion opens later on your road ({UNLOCK_BY_KEY.companions.requirement}). For now, you know each other’s faces.
            </p>
          )}
          {def.kind === 'rival' && isUnlocked(s, 'martial') && (
            <button onClick={() => onGo?.('martial')}>Challenge them on the Martial Stage</button>
          )}
        </>
      )}

      {npc.kind === 'keeper' && onEnter && (
        <div className="row wrap">
          <button className="primary" onClick={onEnter}>
            Step inside
          </button>
          <button onClick={onClose}>Farewell</button>
        </div>
      )}
      {!def && npc.kind !== 'keeper' && (
        <div className="row">
          <button onClick={onClose}>Farewell</button>
        </div>
      )}
    </Modal>
  );
}
