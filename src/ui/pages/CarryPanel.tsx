// What a life carries forward (engine/systems/carry.ts): on the Legacy page while you live, and at the
// wheel. Only the perks engraved are shown, and each says what this life holds and what the next will.

import type { ComponentType } from 'react';
import { incenseCost, DISCIPLE_TASK, DISCIPLE_TASKS, type BonesWay, type IncenseAnswer, type CarryPerk, type DiscipleTask } from '../../data/carry';
import { ACQUIRED_BY_ID } from '../../data/physiques';
import { DAOS, type DaoId } from '../../data/daos';
import { PATHS } from '../../data/combat';
import type { PathId } from '../../data/types';
import { PERK_BY_ID } from '../../data/legacy';
import {
  bossName,
  chosenDisciple,
  chosenFamiliar,
  chosenKindness,
  chosenMargin,
  chairOptions,
  chosenChair,
  bonesOptions,
  bonesWayText,
  chosenBones,
  almanacOptions,
  chosenAlmanac,
  chosenIncense,
  chosenLedger,
  incenseLine,
  incenseOptions,
  chosenTwins,
  chosenOffHand,
  chosenRoad,
  chosenVerse,
  deedLine,
  discipleOptions,
  familiarOptions,
  kindnessOptions,
  marginOptions,
  ledgerOptions,
  offHandOptions,
  pairingName,
  roadName,
  roadOptions,
  nextLifeLine,
  ownedCarryPerks,
  recipeName,
  taskBlocker,
  thisLifeLine,
  twinOptions,
  verseOptions,
} from '../../engine/systems/carry';
import { incenseAnswers, retargetBlocker, discipleBlocker, discipleNextIn, discipleTier, letterBlocker, seedOptions } from '../../engine/systems/carryVisits';
import { TREASURE_BY_ID } from '../../data/treasures';
import { ITEMS } from '../../data/items';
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
  const anyDisciple = discipleOptions(s).length > 0;
  const isLive = (r: (typeof rows)[number]) => !!r.now || r.next.ready || (r.perk === 'discipleRemembers' && anyDisciple);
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
          {now && (
            <span className="text-sm">
              <span className="tag">{now.used ? 'Used this life' : 'Waiting this life'}</span> {now.text}
            </span>
          )}
          {now && <NowAction perk={perk} />}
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

function VerseChoice() {
  const game = useGame();
  const s = game.state;
  const all = verseOptions(s);
  if (!all.length) return null;
  return <Pick label="Dao to inscribe" value={chosenVerse(s)?.id ?? ''} options={all.map((o) => ({ id: o.id, text: `${DAOS[o.id].name}, +${o.points}` }))} onPick={(id) => game.carryChoose({ perk: 'unfinishedVerse', value: id as DaoId })} />;
}

function FamiliarChoice() {
  const game = useGame();
  const s = game.state;
  const all = familiarOptions(s);
  if (!all.length) return null;
  return <Pick label="Opponent to remember" value={chosenFamiliar(s) ?? ''} options={all.map((id) => ({ id, text: bossName(id) }))} onPick={(id) => game.carryChoose({ perk: 'familiarOpponent', value: id })} />;
}

function MarginChoice() {
  const game = useGame();
  const s = game.state;
  const all = marginOptions(s);
  if (!all.length) return null;
  return <Pick label="Recipe to note" value={chosenMargin(s) ?? ''} options={all.map((id) => ({ id, text: recipeName(id) }))} onPick={(id) => game.carryChoose({ perk: 'mastersMargin', value: id })} />;
}

function KindnessChoice() {
  const game = useGame();
  const s = game.state;
  const all = kindnessOptions(s);
  if (!all.length) return null;
  return <Pick label="Debt to carry" value={chosenKindness(s)?.key ?? ''} options={all.map((d) => ({ id: d.key, text: deedLine(d) }))} onPick={(key) => game.carryChoose({ perk: 'unpaidKindness', value: key })} />;
}

function OffHandChoice() {
  const game = useGame();
  const s = game.state;
  const all = offHandOptions(s);
  if (!all.length) return null;
  return <Pick label="Path to remember" value={chosenOffHand(s)?.path ?? ''} options={all.map((o) => ({ id: o.path, text: `${PATHS[o.path].name}, level ${o.level}` }))} onPick={(id) => game.carryChoose({ perk: 'offHand', value: id as PathId })} />;
}

function RoadChoice() {
  const game = useGame();
  const s = game.state;
  const all = roadOptions(s);
  if (!all.length) return null;
  return <Pick label="Encounter to meet again" value={chosenRoad(s) ?? ''} options={all.map((id) => ({ id, text: roadName(id) }))} onPick={(id) => game.carryChoose({ perk: 'roadNotTaken', value: id })} />;
}

function LedgerChoice() {
  const game = useGame();
  const s = game.state;
  const all = ledgerOptions(s);
  if (!all.length) return null;
  return <Pick label="Pairing to write down" value={chosenLedger(s) ?? ''} options={all.map((k) => ({ id: k, text: pairingName(k) }))} onPick={(k) => game.carryChoose({ perk: 'bloodlineLedger', value: k })} />;
}

function SeedChoice() {
  const game = useGame();
  const s = game.state;
  const all = seedOptions(s);
  if (!all.length) return null;
  return (
    <Pick
      label="Crop to register"
      value={s.legacy.carry?.picks.seed ?? ''}
      options={[{ id: '', text: 'None' }, ...all.map((id) => ({ id, text: ITEMS[id]?.name ?? id }))]}
      onPick={(id) => game.setAsideSeed(id || null)}
    />
  );
}

function ChairChoice() {
  const game = useGame();
  const s = game.state;
  const all = chairOptions(s);
  if (!all.length) return null;
  return <Pick label="Letter about" value={chosenChair(s) ?? ''} options={all.map((id) => ({ id, text: TREASURE_BY_ID[id].name }))} onPick={(id) => game.carryChoose({ perk: 'emptyChair', value: id })} />;
}

function TwinChoice() {
  const game = useGame();
  const s = game.state;
  const all = twinOptions(s);
  const chosen = chosenTwins(s);
  if (!chosen) return null;
  const opts = (not: DaoId) => all.map((id) => ({ id, text: DAOS[id].name, disabled: id === not }));
  return (
    <div className="row wrap" style={{ gap: 8 }}>
      <Pick label="First" value={chosen[0]} options={opts(chosen[1])} onPick={(id) => game.carryChoose({ perk: 'twinReflections', value: [id as DaoId, chosen[1]] })} />
      <Pick label="Second" value={chosen[1]} options={opts(chosen[0])} onPick={(id) => game.carryChoose({ perk: 'twinReflections', value: [chosen[0], id as DaoId] })} />
    </div>
  );
}

function BonesChoice() {
  const game = useGame();
  const s = game.state;
  const chosen = chosenBones(s);
  if (!chosen) return null;
  const pick = (body: string, way: BonesWay) => game.carryChoose({ perk: 'smithsOwnBones', value: { body, way } });
  return (
    <div className="row wrap" style={{ gap: 8 }}>
      <Pick label="Body" value={chosen.body} options={bonesOptions(s).map((id) => ({ id, text: ACQUIRED_BY_ID[id].name }))} onPick={(id) => pick(id, chosen.way)} />
      <Pick label="Forged again" value={chosen.way} options={(['quick', 'forgive'] as const).map((w) => ({ id: w, text: bonesWayText(w) }))} onPick={(w) => pick(chosen.body, w as BonesWay)} />
    </div>
  );
}

function AlmanacChoice() {
  const game = useGame();
  const s = game.state;
  const all = almanacOptions(s);
  if (!all.length) return null;
  return <Pick label="Material to write down" value={chosenAlmanac(s) ?? ''} options={all.map((id) => ({ id, text: ITEMS[id].name }))} onPick={(id) => game.carryChoose({ perk: 'travelingAlmanac', value: id })} />;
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

function IncenseChoice() {
  const game = useGame();
  const s = game.state;
  const all = incenseOptions(s);
  if (!all.length) return null;
  return <Pick label="Place to remember" value={chosenIncense(s)?.key ?? ''} options={all.map((p) => ({ id: p.key, text: incenseLine(p) }))} onPick={(key) => game.carryChoose({ perk: 'incenseAcrossLifetimes', value: key })} />;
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

const discipleKey = (d: { uid: number; origin: string }) => `${d.origin}:${d.uid}`;

function DiscipleChoice() {
  const game = useGame();
  const s = game.state;
  const all = discipleOptions(s);
  if (!all.length) return null;
  const chosen = chosenDisciple(s);
  const give = (id: string, task: DiscipleTask) => {
    const d = all.find((x) => discipleKey(x) === id);
    game.carryChoose({ perk: 'discipleRemembers', value: d ? { uid: d.uid, origin: d.origin, task } : null });
  };
  return (
    <div className="row wrap" style={{ gap: 8 }}>
      <Pick
        label="Disciple"
        value={chosen ? discipleKey(chosen) : ''}
        options={[{ id: '', text: 'Nobody' }, ...all.map((d) => ({ id: discipleKey(d), text: d.origin === 'sect' ? `${d.name}, of your sect` : d.name }))]}
        onPick={(id) => give(id, chosen?.task ?? 'garden')}
      />
      {chosen && (
        <>
          <Pick
            label="Task"
            value={chosen.task}
            options={DISCIPLE_TASKS.map((t) => ({ id: t.id, text: t.name, disabled: !!taskBlocker(s, t.id) }))}
            onPick={(id) => give(discipleKey(chosen), id as DiscipleTask)}
          />
          <span className="faint text-xs">{DISCIPLE_TASK[chosen.task].line}</span>
        </>
      )}
    </div>
  );
}

/** The choice each perk offers; The Wall Remembers has none to make. */
const CHOICES: Partial<Record<CarryPerk, ComponentType>> = {
  unfinishedVerse: VerseChoice,
  familiarOpponent: FamiliarChoice,
  mastersMargin: MarginChoice,
  unpaidKindness: KindnessChoice,
  discipleRemembers: DiscipleChoice,
  offHand: OffHandChoice,
  roadNotTaken: RoadChoice,
  bloodlineLedger: LedgerChoice,
  lastGoodSeed: SeedChoice,
  emptyChair: ChairChoice,
  twinReflections: TwinChoice,
  smithsOwnBones: BonesChoice,
  travelingAlmanac: AlmanacChoice,
  incenseAcrossLifetimes: IncenseChoice,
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
