import { useEffect, useRef } from 'react';
import { OPPORTUNITY_BY_ID } from '../data/opportunities';
import { fillText } from '../engine/systems/opportunities';
import { Modal } from './components';
import { ChoiceCard } from './pages/OpportunitiesPage';
import { useGame } from './useGame';

/** A traveller met in the walk: their encounter, answered here. Closes once it is answered. */
export function MeetingSheet({ uid, onClose }: { uid: number; onClose: (said: string | null) => void }) {
  const game = useGame();
  const inst = game.state.opportunities.inbox.find((o) => o.uid === uid);
  const def = inst ? OPPORTUNITY_BY_ID[inst.id] : undefined;
  const logged = game.state.log.length;
  const before = useRef(logged);
  useEffect(() => {
    // Answered: say what came of it, and close.
    if (!inst) onClose(game.state.log.length > before.current ? (game.state.log[game.state.log.length - 1]?.text ?? null) : null);
  }, [inst, game, onClose]);
  if (!inst || !def) return null;
  return (
    <Modal title={`${def.icon} ${fillText(inst, def.title)}`} onClose={() => onClose(null)}>
      <p className="talk-scene">{fillText(inst, def.text)}</p>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(230px, 100%), 1fr))' }}>
        {def.choices.map((c) => (
          <ChoiceCard key={c.id} inst={inst} choice={c} />
        ))}
      </div>
      <p className="faint text-xs">Walk away and they wait among your opportunities until tomorrow.</p>
    </Modal>
  );
}
