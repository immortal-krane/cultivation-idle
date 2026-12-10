// Carried perks and the wheel's commitments, said where they act (the Foundations audit, 8 Dec 2026).
// The words come from engine/systems/foundationsCarry.ts and foundationsVows.ts.
import type { CarryPerk } from '../data/carry';
import { PERK_BY_ID } from '../data/legacy';
import { CARRY_FACTS, carriedHere, carryNextReady } from '../engine/systems/foundationsCarry';
import { commitmentExample, commitmentStanding } from '../engine/systems/foundationsVows';
import { duration } from './format';
import { useGame } from './useGame';

/** A carry perk's trigger, recipient, next ready time and whether it asks for a choice, for its card. */
export function CarryFacts({ perk }: { perk: CarryPerk }) {
  const s = useGame().state;
  const f = CARRY_FACTS[perk];
  const next = carryNextReady(s, perk);
  return (
    <span className="col muted text-xs" style={{ gap: 2 }}>
      <span>When: {f.trigger}</span>
      <span>Goes to: {f.recipient}</span>
      {next && <span>{next.inSec !== undefined ? `${next.text} ${duration(next.inSec)}.` : next.text}</span>}
      <span>{f.choose ? 'Choose before the wheel, here or at rebirth. If you choose nothing, the latest is carried.' : 'Nothing to choose: it carries by itself.'}</span>
    </span>
  );
}

/** What a past life carried into this one and has not yet paid out, on the page where it pays. */
export function CarriedHere({ pageKey }: { pageKey: string }) {
  const s = useGame().state;
  const lines = carriedHere(s, pageKey);
  if (!lines.length) return null;
  return (
    <section className="panel col mb-4" aria-label="Carried from a past life">
      {lines.map((l) => (
        <span key={l.perk} className="text-sm">
          <span aria-hidden="true">{PERK_BY_ID[l.perk]?.icon}</span> <strong>Carried from a past life ({PERK_BY_ID[l.perk]?.name}):</strong> {l.text}
        </span>
      ))}
    </section>
  );
}

/** The worked example for an Echo, Vow or Discipline, as one small line. */
export function CommitmentExample({ id }: { id: string }) {
  const text = commitmentExample(id);
  return text ? <span className="text-xs" style={{ display: 'block' }}>{text}</span> : null;
}

/** How this life stands by its Echo, Vow or Discipline: kept, holding, or not yet. */
export function CommitmentStanding({ kind }: { kind: 'echo' | 'vow' | 'discipline' }) {
  const st = commitmentStanding(useGame().state, kind);
  if (!st) return null;
  return (
    <span className={`text-xs ${st.standing === 'kept' ? 'jade' : st.standing === 'notYet' ? 'warning-text' : 'muted'}`} style={{ display: 'block' }}>
      {st.text}
    </span>
  );
}
