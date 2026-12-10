import { useState } from 'react';
import { geniusEdge } from '../data/cast';
import { PATHS } from '../data/combat';
import { COMPANION_BY_ID } from '../data/companions';
import { ELEMENT_INFO, ROOT_GRADES } from '../data/roots';
import { relationLabel, RIVAL_BY_ID } from '../data/rivals';
import { GENDER_INFO } from '../data/pronouns';
import { personBeast, personGear } from '../engine/systems/cast';
import { companionRealmLabel, companionStats, FEAT_STRENGTH } from '../engine/systems/companions';
import { playerDuelStats, rivalLine } from '../engine/systems/rivals';
import { Portrait } from './art/Portrait';
import { Modal } from './components';
import { DuelMatchup, PowerCompare } from './Power';
import { duelSide } from './powerTone';
import { useGame } from './useGame';
import { FEATS_COUNTED } from '../data/deeds';
import { WhoKnowsYouNote } from './WhoKnowsYou'; // the Foundations audit, 8 Dec 2026
// The Foundations audit, 8 Dec 2026: one place per person for now, waiting and next.
import { PersonNext } from './PersonNext';

/**
 * A page for each person you meet (the cast pass, 2026-10-19): where they stand, what they are, what
 * they carry, how they would fare against you, and what has passed between you. A player asked for
 * "a page for each with full stats, their beasts and gear".
 */
export function PersonButton({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const def = COMPANION_BY_ID[id];
  if (!def) return null;
  return (
    <>
      <button className="small" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={`About ${def.name}`}>
        About
      </button>
      {open && <PersonSheet id={id} onClose={() => setOpen(false)} />}
    </>
  );
}

function PersonSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const game = useGame();
  const s = game.state;
  const def = COMPANION_BY_ID[id];
  const me = playerDuelStats(game);
  const them = companionStats(s, id);
  const gear = personGear(s, id);
  const beast = personBeast(s, id);
  const rival = def.kind === 'rival' ? s.rivals[id] : null;
  const el = def.element ? ELEMENT_INFO[def.element] : null;
  return (
    <Modal title={`${def.name}, ${def.title}`} onClose={onClose} wide>
      <div className="row stack-3 wrap">
        <Portrait gender={def.gender} seed={def.id} element={def.element} alignment={def.alignment} path={def.path} size={96} title={def.name} />
        <div className="kv">
          <span>Cultivation</span>
          <span>{companionRealmLabel(s, id)}</span>
          <span>Spirit root</span>
          <span>{ROOT_GRADES[def.root]?.name ?? def.root}</span>
          <span>Path</span>
          <span>{PATHS[def.path].name}</span>
          <span>Element</span>
          <span style={el ? { color: el.color } : undefined}>{el ? el.name : 'None'}</span>
          <span>Talent</span>
          <span>×{def.talent}</span>
          <span>Gender</span>
          <span>{GENDER_INFO[def.gender].name}</span>
        </div>
      </div>
      {geniusEdge(id) > 0 && <span className="jade text-sm">A genius: fights as if well past the realm {def.name} stands at.</span>}
      <div className="section-title">What {def.name} carries</div>
      <div className="kv text-sm">
        <span>Weapon</span>
        <span>{gear.weapon ? `${gear.weapon.icon} ${gear.weapon.name}` : 'Bare hands'}</span>
        <span>Robe</span>
        <span>{gear.robe ? `${gear.robe.icon} ${gear.robe.name}` : 'Travelling clothes'}</span>
        <span>Beast</span>
        <span>{beast ? `${beast.icon} ${beast.name}` : 'None'}</span>
      </div>
      <div className="section-title">What {def.name} has been doing</div>
      {(s.cast.deeds[id] ?? []).length ? (
        <ul className="col text-sm" style={{ gap: 4, margin: 0, paddingLeft: 18 }}>
          {[...(s.cast.deeds[id] ?? [])].reverse().map((d, i) => (
            <li key={i}>
              {d.text}
              {d.feat && <span className="jade text-xs"> · a feat</span>}
            </li>
          ))}
        </ul>
      ) : (
        <span className="muted text-sm">Nothing you have heard of yet. Give it a month.</span>
      )}
      {def.kind !== 'rival' && (s.cast.feats[id] ?? 0) > 0 && (
        <span className="faint text-xs">
          {s.cast.feats[id]} {s.cast.feats[id] === 1 ? 'feat' : 'feats'} of their own: +{Math.round(FEAT_STRENGTH * Math.min(FEATS_COUNTED, s.cast.feats[id]) * 100)}% strength.
        </span>
      )}
      <div className="section-title">Against you</div>
      <DuelMatchup me={me} them={them} />
      <PowerCompare mine={duelSide(me)} theirs={duelSide(them)} name={def.name} />
      <div className="section-title">Between you</div>
      {/* Where you stand, what waits, what opens next (the Foundations audit, 8 Dec 2026). */}
      <PersonNext id={id} />
      <div className="kv text-sm">
        {/* Affinity's stage and number lead the Now row above (the Foundations audit, 8 Dec 2026). */}
        {rival && (
          <>
            <span>Relationship</span>
            <span>
              {relationLabel(rival.relation).name} ({rival.relation >= 0 ? '+' : ''}
              {Math.round(rival.relation)})
            </span>
            <span>Duels</span>
            <span>
              {rival.wins} won, {rival.losses} lost
            </span>
          </>
        )}
        {s.companions.partner === id && (
          <>
            <span>Bond</span>
            <span>Your Dao companion</span>
          </>
        )}
        {s.companions.exes.includes(id) && (
          <>
            <span>Bond</span>
            <span className="warning-text">A broken vow</span>
          </>
        )}
      </div>
      {/* Who knows you here, and as whom: the Foundations audit, 8 Dec 2026. */}
      <div className="mt-2"><WhoKnowsYouNote personId={id} /></div>
      {rival && RIVAL_BY_ID[id] && <p className="muted text-sm mt-2">{rivalLine(s, RIVAL_BY_ID[id])}</p>}
    </Modal>
  );
}
