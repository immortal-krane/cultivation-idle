import { ABANDON_MASTER_DAO_HEART, ABANDON_MASTER_KARMA, MASTER_BY_ID } from '../data/lineage';
import { currentMaster } from '../engine/systems/lineage';
import { lineageFirstStep, teachingOffer } from '../engine/systems/lineageFirstStep';
import { ConfirmButton } from './components';
import { useGame } from './useGame';

/**
 * The first thing to do on Master & Disciples, as one line and one button, and teaching offered as
 * soon as it opens (the Foundations audit, 8 Dec 2026). Shown until you have both a master and a
 * disciple; after that the page's own sections lead.
 */
export function LineageFirstStep({ onMessage }: { onMessage: (m: string) => void }) {
  const game = useGame();
  const s = game.state;
  const settled = (!!currentMaster(s) || s.lineage.formerMasters.length > 0) && s.lineage.disciples.length > 0;
  if (settled) return null;
  const step = lineageFirstStep(s);
  const teaching = teachingOffer(s);
  const master = step.kind === 'takeMaster' ? MASTER_BY_ID[step.masterId] : null;
  return (
    <section className="panel col stack-1 mb-4" data-focus="lineage-first-step">
      <strong>{step.text}</strong>
      {step.kind === 'takeMaster' && master && (
        <ConfirmButton
          className="primary small"
          question={`Bow to ${master.name}? You may have only one master, and leaving them later costs ${-ABANDON_MASTER_KARMA} karma and ${-ABANDON_MASTER_DAO_HEART} Dao Heart.`}
          confirm="Bow"
          onConfirm={() => game.takeMaster(master.id)}
        >
          Ask {master.name} to take you in
        </ConfirmButton>
      )}
      {step.kind === 'guidance' && (
        <button className="primary small" style={{ alignSelf: 'flex-start' }} onClick={() => onMessage(game.askGuidance() ?? '')}>
          Ask for guidance
        </button>
      )}
      {step.kind === 'takeDisciple' && (
        <button className="primary small" style={{ alignSelf: 'flex-start' }} onClick={() => game.takeDisciple(step.uid)}>
          Take them on
        </button>
      )}
      {step.kind === 'teach' && (
        <button className="primary small" style={{ alignSelf: 'flex-start' }} onClick={() => onMessage(game.teachDisciple(step.uid) ?? '')}>
          Teach a lesson
        </button>
      )}
      {teaching && step.kind !== 'takeDisciple' && <span className="muted text-sm">{teaching}</span>}
    </section>
  );
}
