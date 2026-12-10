import { ECHOES, VOWS } from '../../data/legacy';
import { SKILL_ORDER, SKILLS } from '../../data/skills';
import { echoOpen, rebirthLedger, vowOpen } from '../../engine/systems/legacy';
import { BEAST_BY_ID, BEAST_GIFT_BY_ID } from '../../data/beasts';
import { BEAST_WAITS_PERK, beastLevel, beastName, keptBeast } from '../../engine/systems/beasts';
import { HANDS_KEPT, handsKeptLevel } from '../../engine/systems/memory';
import { DISCIPLINES } from '../../data/disciplines';
import { disciplineOpen } from '../../engine/systems/disciplines';
import { useGame } from '../useGame';
import { CommitmentExample } from '../FoundationsCarry'; // the Foundations audit, 8 Dec 2026
import { EpochAcrossLives } from '../FoundationsUniverse'; // the Foundations audit, 8 Dec 2026

/** What going through the wheel means for this cultivator: kept, lost, gained. */
export function RebirthLedgerPanel() {
  const { keep, asleep, running, lose, gain } = rebirthLedger(useGame().state);
  const column = (title: string, lines: string[], tone: string) => (
    <div className="col" style={{ gap: 4 }}>
      <strong className={tone}>{title}</strong>
      <ul className="rebirth-ledger text-sm">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))' }}>
      {column('You gain', gain, 'gold')}
      {column('You keep', keep, 'jade')}
      {/* Kept but asleep, and still running, apart from what is there on the first day (Foundations audit, 8 Dec 2026). */}
      {asleep.length > 0 && column('Kept, waking later', asleep, 'jade')}
      {running.length > 0 && column('Goes on while you are reborn', running, 'jade')}
      {column('You lose', lose, 'warning-text')}
      {/* Your universe: the epoch now, its time left, what the next life asks again (the Foundations audit, 8 Dec 2026). */}
      <EpochAcrossLives wide />
    </div>
  );
}

/** The Echo for the coming life, from the third, and the Vow, from the fifth. */
export function WheelChoices() {
  const game = useGame();
  const s = game.state;
  if (!echoOpen(s)) return null;
  const picker = (defs: typeof ECHOES, chosen: string | null, choose: (id: string | null) => void, extra: (id: string) => string) => (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(190px, 100%), 1fr))' }}>
      <button type="button" className="small wheel-pick" aria-pressed={chosen === null} onClick={() => choose(null)}>
        {chosen === null && '✓ '}None
      </button>
      {defs.map((d) => (
        <button key={d.id} type="button" className="small wheel-pick" aria-pressed={chosen === d.id} onClick={() => choose(d.id)}>
          {chosen === d.id && '✓ '}
          <span aria-hidden="true">{d.icon}</span> {d.name}
          <br />
          <span className="text-xs">
            {d.description}
            {extra(d.id)}
          </span>
          {/* A worked example (the Foundations audit, 8 Dec 2026). */}
          <CommitmentExample id={d.id} />
        </button>
      ))}
    </div>
  );
  return (
    <section className="panel col">
      <h2>Echoes</h2>
      <span className="muted text-sm">One gift from all you have been, for the coming life. You choose again at the next birth.</span>
      {picker(ECHOES, s.legacy.echo, (id) => game.chooseEcho(id), () => '')}
      {vowOpen(s) && (
        <>
          <h2>Vows</h2>
          <span className="muted text-sm">A hardship sworn for the coming life. It pays more imprints if that life reaches your furthest realm.</span>
          {picker(VOWS, s.legacy.vow, (id) => game.chooseVow(id), (id) => `, for +${VOWS.find((v) => v.id === id)!.imprintPct}% imprints`)}
        </>
      )}
    </section>
  );
}

/** A discipline for the coming life, from the second (docs/CHALLENGE-RUNS-PLAN.md). Beside a Vow, not instead of one. */
export function DisciplineChoice() {
  const game = useGame();
  const s = game.state;
  if (!disciplineOpen(s)) return null;
  const chosen = s.legacy.discipline;
  const keptIn = (id: string) => s.legacy.disciplinesKept?.[id];
  return (
    <section className="panel col">
      <h2>Disciplines</h2>
      <span className="muted text-sm">
        A rule the coming life keeps. Reach its goal and its reward is yours in every life after, once. You can set it down at any time on the Legacy page, and
        the life goes on as any other. A Vow can be sworn beside it.
      </span>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))' }}>
        <button type="button" className="small wheel-pick" aria-pressed={chosen === null} onClick={() => game.chooseDiscipline(null)}>
          {chosen === null && '✓ '}None
        </button>
        {DISCIPLINES.map((d) => (
          <button key={d.id} type="button" className="small wheel-pick" aria-pressed={chosen === d.id} onClick={() => game.chooseDiscipline(d.id)}>
            {chosen === d.id && '✓ '}
            <span aria-hidden="true">{d.icon}</span> {d.name}
            {keptIn(d.id) ? `, kept in life ${keptIn(d.id)}` : ''}
            <br />
            <span className="text-xs">
              {d.rule} Goal: {d.goal} {keptIn(d.id) ? 'Its reward is already yours.' : `Reward: ${d.reward}`}
            </span>
            {/* A worked example (the Foundations audit, 8 Dec 2026). */}
            <CommitmentExample id={d.id} />
          </button>
        ))}
      </div>
    </section>
  );
}

/** Up to two crafts kept in hand: each begins the next life at half its best level (systems/memory.ts). */
export function HandsKeptChoice() {
  const game = useGame();
  const s = game.state;
  const kept = s.legacy.handsKept ?? [];
  const open = SKILL_ORDER.filter((id) => handsKeptLevel(s, id) >= 2);
  if (!open.length) return null;
  return (
    <section className="panel col">
      <h2>Hands that remember</h2>
      <span className="muted text-sm">
        Choose up to {HANDS_KEPT} crafts. Each begins the next life at half the best level it has reached, as far as your realm lets you use it. The choice
        stands for the lives after, until you change it.
      </span>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(200px, 100%), 1fr))' }}>
        {open.map((id) => {
          const on = kept.includes(id);
          return (
            <label key={id} className="row text-sm" style={{ gap: 6 }}>
              <input type="checkbox" checked={on} disabled={!on && kept.length >= HANDS_KEPT} onChange={(e) => game.chooseHandsKept(id, e.target.checked)} />
              <span>
                <span aria-hidden="true">{SKILLS[id].icon}</span> {SKILLS[id].name}, from level {handsKeptLevel(s, id)}
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}

/** The Beast That Waits: one beast comes home hatched in the next life, its kind, name, gift and cross kept (systems/beasts.ts). */
export function KeptBeastChoice() {
  const game = useGame();
  const s = game.state;
  if (!(s.legacy.perks[BEAST_WAITS_PERK] > 0) || !s.beasts.owned.length) return null;
  const chosen = keptBeast(s);
  return (
    <section className="panel col">
      <h2>The beast that waits</h2>
      <span className="muted text-sm">
        Choose one beast. In the next life it comes home to your beast pen as soon as you have one, already hatched: its kind, its name, its gift and its
        cross. Its level, its evolution and its blood purity stay with this life.
      </span>
      <label className="row text-sm" style={{ gap: 6 }}>
        <span>Beast</span>
        <select value={chosen?.uid ?? ''} onChange={(e) => game.chooseKeptBeast(e.target.value === '' ? null : Number(e.target.value))}>
          <option value="">None</option>
          {s.beasts.owned.map((b) => {
            const gift = b.gift ? BEAST_GIFT_BY_ID[b.gift] : undefined;
            return (
              <option key={b.uid} value={b.uid}>
                {beastName(b)}, level {beastLevel(s, b)}
                {gift ? `, ${gift.name}` : ''}
                {b.cross && BEAST_BY_ID[b.cross] ? `, crossed with ${BEAST_BY_ID[b.cross].name}` : ''}
              </option>
            );
          })}
        </select>
      </label>
    </section>
  );
}
