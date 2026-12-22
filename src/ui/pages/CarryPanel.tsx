// What a life carries forward (engine/systems/carry.ts): on the Legacy page while you live, and at the
// wheel. Only the perks engraved are shown, and each says what this life holds and what the next will.

import type { ComponentType } from 'react';
import { incenseCost, DISCIPLE_TASK, type IncenseAnswer, type CarryPerk } from '../../data/carry';
import { DAOS, type DaoId } from '../../data/daos';
import { PERK_BY_ID } from '../../data/legacy';
import {
  chosenKindness,
  almanacOptions,
  chosenVerse,
  deedLine,
  kindnessOptions,
  nextLifeLine,
  ownedCarryPerks,
  thisLifeLine,
  verseOptions,
} from '../../engine/systems/carry';
import { incenseAnswers, retargetBlocker, discipleBlocker, discipleNextIn, discipleTier, letterBlocker } from '../../engine/systems/carryVisits';
import { ITEMS } from '../../data/items';
import { amount } from '../../engine/numText';
import { duration } from '../format';
import { useGame } from '../useGame';
import { CarryFacts } from '../FoundationsCarry'; // the Foundations audit, 8 Dec 2026

export function CarryPanel({ className = '' }: { className?: string }) {
  const s = useGame().state;
  const owned = ownedCarryPerks(s);
  if (!owned.length) return null;
  const ending = !!s.legacy.ending;
  const rows = owned.map((perk) => ({ perk, now: ending ? null : thisLifeLine(s, perk), next: nextLifeLine(s, perk) }));
  const isLive = (r: (typeof rows)[number]) => !!r.now || r.next.ready;
  const live = rows.filter(isLive);
  const idle = rows.filter((r) => !isLive(r));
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
          {/* When it pays, who receives it, when next ready, whether it needs choosing (the Foundations audit, 8 Dec 2026). */}
          <CarryFacts perk={perk} />
          {now && (
            <span className="text-sm">
              <span className="tag">{now.used ? 'Used this life' : 'Waiting this life'}</span> {now.text}
            </span>
          )}
          {now && <NowAction perk={perk} />}
          {next.text && (
            <span className="text-sm">
              <span className="tag">{next.ready ? 'Will carry' : 'Nothing chosen'}</span> {next.text}
            </span>
          )}
          <Choice perk={perk} />
        </div>
      ))}
      {idle.some((r) => r.next.text) && (
        <details>
          <summary className="muted text-sm" style={{ cursor: 'pointer' }}>
            Nothing to carry yet ({idle.filter((r) => r.next.text).length})
          </summary>
          <ul className="rebirth-ledger text-sm">
            {idle.filter((r) => r.next.text).map(({ perk, next }) => (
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

function VerseChoice() {
  const game = useGame();
  const s = game.state;
  const all = verseOptions(s);
  if (!all.length) return null;
  return <Pick label="Dao to inscribe" value={chosenVerse(s)?.id ?? ''} options={all.map((o) => ({ id: o.id, text: `${DAOS[o.id].name}, +${o.points}` }))} onPick={(id) => game.carryChoose({ perk: 'unfinishedVerse', value: id as DaoId })} />;
}

function KindnessChoice() {
  const game = useGame();
  const s = game.state;
  const all = kindnessOptions(s);
  if (!all.length) return null;
  return <Pick label="Debt to carry" value={chosenKindness(s)?.key ?? ''} options={all.map((d) => ({ id: d.key, text: deedLine(d) }))} onPick={(key) => game.carryChoose({ perk: 'unpaidKindness', value: key })} />;
}

/** Traveling Almanac: write another material over the one a life before chose, once a realm. */
function RetargetAlmanac() {
  const game = useGame();
  const s = game.state;
  const a = s.legacy.carry?.active.almanac;
  if (!a) return null;
  const all = almanacOptions(s);
  const spent = a.retargeted === s.player.realm;
  const options = (all.includes(a.itemId) ? all : [a.itemId, ...all]).map((id) => ({ id, text: ITEMS[id].name, disabled: id !== a.itemId && !!retargetBlocker(s, id) }));
  return (
    <div className="col stack-1">
      <Pick label="The almanac names" value={a.itemId} options={options} onPick={(id) => game.retargetAlmanac(id)} />
      <span className="faint text-xs">{spent ? 'Written over once in this realm; the next realm lets you change it again.' : 'Changing it starts the count of three again. Once in each realm.'}</span>
    </div>
  );
}

const INCENSE_WORDS: Record<IncenseAnswer, string> = { hospitality: 'Accept their hospitality', repairs: 'Pay for repairs', amends: 'Make amends', leave: 'Leave it so' };

function GoBack() {
  const game = useGame();
  const s = game.state;
  const answers = incenseAnswers(s);
  if (!answers.length) return null;
  const cost = incenseCost(s.player.realm);
  return (
    <div className="row wrap" style={{ gap: 8 }}>
      {answers.map((a) => {
        const paid = a === 'repairs' || a === 'amends';
        return (
          <button key={a} type="button" className="small" disabled={paid && s.spiritStones < cost} onClick={() => game.answerIncense(a)}>
            {INCENSE_WORDS[a]}
            {paid ? ` (${amount(cost)} stones)` : ''}
          </button>
        );
      })}
    </div>
  );
}

/** The letter the Empty Chair left: read it here. */
function ReadLetter() {
  const game = useGame();
  const s = game.state;
  const c = s.legacy.carry?.active.chair;
  if (!c || c.read) return null;
  const why = letterBlocker(s);
  return (
    <div className="row wrap" style={{ gap: 8, alignItems: 'center' }}>
      <button type="button" className="small" onClick={() => game.readLetter()} disabled={!!why}>
        Read the letter
      </button>
      {why && <span className="faint text-xs">{why}</span>}
    </div>
  );
}

/** What can be done this life with what the last one left. */
const NOW_ACTIONS: Partial<Record<CarryPerk, ComponentType>> = {
  emptyChair: ReadLetter,
  travelingAlmanac: RetargetAlmanac,
  incenseAcrossLifetimes: GoBack,
};

/** The choice each perk offers; The Wall Remembers has none to make. */
const CHOICES: Partial<Record<CarryPerk, ComponentType>> = {
  unfinishedVerse: VerseChoice,
  unpaidKindness: KindnessChoice,
};

function NowAction({ perk }: { perk: CarryPerk }) {
  const Act = NOW_ACTIONS[perk];
  return Act ? <Act /> : null;
}

function Choice({ perk }: { perk: CarryPerk }) {
  const Offered = CHOICES[perk];
  return Offered ? <Offered /> : null;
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
  const task = DISCIPLE_TASK[d.who.task];
  return (
    <section className="panel col mb-4" aria-label="A disciple remembers">
      <h2 className="h3">
        <span aria-hidden="true">🪴</span> A disciple remembers
      </h2>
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
