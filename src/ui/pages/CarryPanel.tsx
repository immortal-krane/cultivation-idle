// What a life carries forward (engine/systems/carry.ts): on the Legacy page while you live, and at the
// wheel. Only the perks engraved are shown, and each says what this life holds and what the next will.

import { DISCIPLE_TASKS, type CarryPerk, type DiscipleTask } from '../../data/carry';
import { DAOS, type DaoId } from '../../data/daos';
import { PERK_BY_ID } from '../../data/legacy';
import {
  bossName,
  chosenDisciple,
  chosenFamiliar,
  chosenKindness,
  chosenMargin,
  chosenVerse,
  deedLine,
  discipleOptions,
  familiarOptions,
  kindnessOptions,
  marginOptions,
  nextLifeLine,
  ownedCarryPerks,
  recipeName,
  taskBlocker,
  thisLifeLine,
  verseOptions,
} from '../../engine/systems/carry';
import { discipleBlocker, discipleNextIn, discipleTier } from '../../engine/systems/carryVisits';
import { amount } from '../../engine/numText';
import { duration } from '../format';
import { useGame } from '../useGame';

export function CarryPanel({ className = '' }: { className?: string }) {
  const s = useGame().state;
  const owned = ownedCarryPerks(s);
  if (!owned.length) return null;
  const ending = !!s.legacy.ending;
  const rows = owned.map((perk) => ({ perk, now: ending ? null : thisLifeLine(s, perk), next: nextLifeLine(s, perk) }));
  // A disciple can be chosen before a task is: that row is shown as soon as there is anyone to ask.
  const live = rows.filter((r) => r.now || r.next.ready || (r.perk === 'discipleRemembers' && discipleOptions(s).length > 0));
  const idle = rows.filter((r) => !live.includes(r));
  return (
    <section className={`panel col ${className}`} aria-label="What you carry forward">
      <h2>What you carry forward</h2>
      <span className="muted text-sm">
        A choice takes effect in the next life; where you make none, the latest is carried. What a life is born with and never uses ends with it.
      </span>
      {live.map(({ perk, now, next }) => (
        <div key={perk} className="card col stack-1">
          <strong>
            <span aria-hidden="true">{PERK_BY_ID[perk].icon}</span> {PERK_BY_ID[perk].name}
          </strong>
          {now && (
            <span className="text-sm">
              <span className="tag">{now.used ? 'Used this life' : 'Waiting this life'}</span> {now.text}
            </span>
          )}
          <span className="text-sm">
            <span className="tag">{next.ready ? 'Will carry' : 'Nothing chosen'}</span> {next.text}
          </span>
          <Choice perk={perk} />
        </div>
      ))}
      {idle.length > 0 && (
        <details>
          <summary className="muted text-sm" style={{ cursor: 'pointer' }}>
            Nothing to carry yet ({idle.length})
          </summary>
          <ul className="rebirth-ledger text-sm">
            {idle.map(({ perk, next }) => (
              <li key={perk}>
                <strong>{PERK_BY_ID[perk].name}:</strong> {next.text}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

function Pick({ label, value, options, onPick }: { label: string; value: string; options: { id: string; text: string; disabled?: boolean }[]; onPick: (id: string) => void }) {
  return (
    <label className="row wrap text-sm" style={{ gap: 6 }}>
      <span>{label}</span>
      <select value={value} onChange={(e) => onPick(e.target.value)} style={{ maxWidth: '100%', minWidth: 0 }}>
        {options.map((o) => (
          <option key={o.id} value={o.id} disabled={o.disabled}>
            {o.text}
          </option>
        ))}
      </select>
    </label>
  );
}

function Choice({ perk }: { perk: CarryPerk }) {
  const game = useGame();
  const s = game.state;
  if (perk === 'unfinishedVerse') {
    const all = verseOptions(s);
    return all.length ? (
      <Pick label="Dao to inscribe" value={chosenVerse(s)?.id ?? ''} options={all.map((o) => ({ id: o.id, text: `${DAOS[o.id].name}, +${o.points}` }))} onPick={(id) => game.carryChoose({ perk, value: id as DaoId })} />
    ) : null;
  }
  if (perk === 'familiarOpponent') {
    const all = familiarOptions(s);
    return all.length ? <Pick label="Opponent to remember" value={chosenFamiliar(s) ?? ''} options={all.map((id) => ({ id, text: bossName(id) }))} onPick={(id) => game.carryChoose({ perk, value: id })} /> : null;
  }
  if (perk === 'mastersMargin') {
    const all = marginOptions(s);
    return all.length ? <Pick label="Recipe to note" value={chosenMargin(s) ?? ''} options={all.map((id) => ({ id, text: recipeName(id) }))} onPick={(id) => game.carryChoose({ perk, value: id })} /> : null;
  }
  if (perk === 'unpaidKindness') {
    const all = kindnessOptions(s);
    return all.length ? <Pick label="Debt to carry" value={chosenKindness(s)?.key ?? ''} options={all.map((d) => ({ id: d.key, text: deedLine(d) }))} onPick={(key) => game.carryChoose({ perk, value: key })} /> : null;
  }
  if (perk === 'discipleRemembers') {
    const all = discipleOptions(s);
    if (!all.length) return null;
    const chosen = chosenDisciple(s);
    const key = (d: { uid: number; origin: string }) => `${d.origin}:${d.uid}`;
    const give = (id: string, task: DiscipleTask) => {
      const d = all.find((x) => key(x) === id);
      game.carryChoose({ perk, value: d ? { uid: d.uid, origin: d.origin, task } : null });
    };
    return (
      <div className="row wrap" style={{ gap: 8 }}>
        <Pick
          label="Disciple"
          value={chosen ? key(chosen) : ''}
          options={[{ id: '', text: 'Nobody' }, ...all.map((d) => ({ id: key(d), text: d.origin === 'sect' ? `${d.name}, of your sect` : d.name }))]}
          onPick={(id) => give(id, chosen?.task ?? 'garden')}
        />
        {chosen && (
          <Pick
            label="Task"
            value={chosen.task}
            options={DISCIPLE_TASKS.map((t) => ({ id: t.id, text: t.name, disabled: !!taskBlocker(s, t.id) }))}
            onPick={(id) => give(key(chosen), id as DiscipleTask)}
          />
        )}
        {chosen && <span className="faint text-xs">{DISCIPLE_TASKS.find((t) => t.id === chosen.task)!.line}</span>}
      </div>
    );
  }
  return null;
}

/** What The Wall Remembers gave back from the last failure at this wall, beside what failing cost. */
export function WallGaveBack({ target }: { target: number }) {
  const last = useGame().state.legacy.carry?.active.wall?.last;
  if (!last || last.realm !== target) return null;
  return (
    <span className="jade text-sm" role="status">
      🧱 The Wall Remembers gave back {amount(last.qi)} of the Qi your failure here took.
    </span>
  );
}

const SO_FAR = ['They have only just begun.', 'They have had time to do it well.', 'They have had all the time it needed.'];

/** Where the disciple who kept a task waits: on the Cave Abode page, or at your old sect's gate. */
export function DiscipleReturn({ origin }: { origin: 'abode' | 'sect' }) {
  const game = useGame();
  const s = game.state;
  const d = s.legacy.carry?.active.disciple;
  if (!d || d.who.origin !== origin) return null;
  const blocked = discipleBlocker(s);
  const next = discipleNextIn(s);
  const task = DISCIPLE_TASKS.find((t) => t.id === d.who.task)!;
  return (
    <section className="panel col mb-4" aria-label="A disciple remembers">
      <h3>
        <span aria-hidden="true">🪴</span> A disciple remembers
      </h3>
      {d.used ? (
        <span className="text-sm">{d.outcome}</span>
      ) : (
        <>
          <span className="text-sm">
            {d.who.name} ({d.who.nature}) waits {origin === 'abode' ? 'among your rooms' : `at the gate of ${d.who.sectName}`}. In a life before this one you asked: <strong>{task.name}</strong>.
          </span>
          <span className="muted text-sm">
            {SO_FAR[discipleTier(s)]}
            {next !== null ? ` Wait ${duration(next)} more and there is more to take up. You can only visit once.` : ''}
          </span>
          <div className="row wrap" style={{ gap: 8 }}>
            <button className={blocked ? '' : 'primary'} disabled={!!blocked} onClick={() => game.visitDisciple()}>
              Visit {d.who.name}
            </button>
            {blocked && <span className="faint text-xs">{blocked}</span>}
          </div>
        </>
      )}
    </section>
  );
}
