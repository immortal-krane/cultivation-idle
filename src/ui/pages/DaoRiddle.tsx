import { keyed } from '../keys';
import { useState } from 'react';
import { COMPANION_BY_ID } from '../../data/companions';
import { DAO_IDEAS } from '../../data/daoIdeas';
import { ALL_DAO_ORDER, DAOS, type DaoId } from '../../data/daos';
import { debatePartners, debaterGuesses, RIDDLE_GUESSES, RIDDLE_INSIGHT, RIDDLE_PLACES, riddleBlocker, type RiddleMark, type RiddleState } from '../../engine/systems/daoRiddle';
import { useGame } from '../useGame';

// A Riddle of the Dao (roadmap stage 54, Release 4): a short puzzle beside contemplation, once a day,
// and debates against those who share the Dao. Optional: contemplation goes on by itself either way.

const MARK: Record<RiddleMark, { sign: string; word: string; className: string }> = {
  right: { sign: '●', word: 'in its place', className: 'jade' },
  dao: { sign: '◐', word: 'of this Dao, another place', className: 'gold' },
  not: { sign: '○', word: 'not of this Dao', className: 'faint' },
};

/** The five places of a guess, by number, and a guess with none of them filled. */
const PLACE_IDS = Array.from({ length: RIDDLE_PLACES }, (_, n) => n);
const emptyPlaces = (): (number | null)[] => PLACE_IDS.map(() => null);

const tileName = (r: RiddleState, t: number) => DAO_IDEAS[r.tiles[t].dao][r.tiles[t].idea].name;

export function DaoRiddlePanel() {
  const game = useGame();
  const s = game.state;
  const r = s.daoRiddle;
  const open = ALL_DAO_ORDER.filter((id) => (s.daos[id]?.level ?? 0) >= 1);
  const [pick, setPick] = useState<DaoId | null>(null);
  if (!open.length) return null;
  const dao = chosenDao(open, pick, s.action?.type === 'contemplate' ? s.action.daoId : null);
  const under = !!r && !r.done;
  return (
    <details className="panel col mb-4">
      <summary style={{ cursor: 'pointer' }}>
        <strong>A Riddle of the Dao</strong>
        <RiddleStatus under={under} answered={!!riddleBlocker(s, dao, null)} />
      </summary>
      <div className="col stack-2" style={{ marginTop: 8 }}>
        <div className="faint text-xs detail-2">
          Twelve tiles, five of them this Dao’s own ideas: set the five in their hidden order. Each guess marks every place: ● in its place, ◐ of this Dao but in another place, ○
          not of this Dao. You have {RIDDLE_GUESSES} guesses. Solved on the first, it gives half a level’s insight, and less for each guess after. One riddle a day, and one debate a day with each
          companion or rival who shares the Dao. Contemplation goes on while you play.
        </div>
        {under && r ? <RiddleBoard r={r} /> : <RiddleChooser open={open} dao={dao} onPick={setPick} />}
      </div>
    </details>
  );
}

/** The Dao to ponder: the one picked, else the one you contemplate, else the first open. */
function chosenDao(open: DaoId[], pick: DaoId | null, contemplating: DaoId | null): DaoId {
  if (pick && open.includes(pick)) return pick;
  if (contemplating && open.includes(contemplating)) return contemplating;
  return open[0];
}

/** The riddle's state, after its heading. */
function RiddleStatus({ under, answered }: { under: boolean; answered: boolean }) {
  if (under) return <span className="text-sm gold"> · under way</span>;
  if (!answered) return <span className="text-sm gold"> · today’s is waiting</span>;
  return <span className="text-sm faint"> · answered today</span>;
}

/** Between riddles: the last one's result, the Dao to ponder, and those to debate it with. */
function RiddleChooser({ open, dao, onPick }: { open: DaoId[]; dao: DaoId; onPick: (dao: DaoId) => void }) {
  const game = useGame();
  const s = game.state;
  const own = riddleBlocker(s, dao, null);
  const last = s.daoRiddle;
  return (
    <div className="col stack-2">
      {last?.done && <RiddleResult r={last} />}
      <label className="row wrap text-sm">
        <span>Dao:</span>
        <select aria-label="The Dao to ponder" value={dao} onChange={(e) => onPick(e.target.value as DaoId)}>
          {open.map((id) => {
            // Who could still be debated on it today, so the list need not be gone through Dao by Dao (Guildhart).
            const ready = debatePartners(s, id).filter((p) => !riddleBlocker(s, id, p)).length;
            return (
              <option key={id} value={id}>
                {DAOS[id].name}
                {ready ? ` · ${ready} to debate` : ''}
              </option>
            );
          })}
        </select>
      </label>
      <div className="row wrap">
        <button className="primary small" disabled={!!own} onClick={() => game.beginDaoRiddle(dao)}>
          Ponder the {DAOS[dao].name}
        </button>
        {own && <span className="faint text-xs">{own}.</span>}
      </div>
      <DebateList dao={dao} />
    </div>
  );
}

function DebateList({ dao }: { dao: DaoId }) {
  const game = useGame();
  const s = game.state;
  const partners = debatePartners(s, dao);
  if (!partners.length) return <div className="faint text-xs">Nobody you have met walks the {DAOS[dao].name} to debate it with.</div>;
  return (
    <div className="col stack-1">
      <strong className="text-sm">Debate it</strong>
      {partners.map((id) => {
        const blocked = riddleBlocker(s, dao, id);
        return (
          <div key={id} className="row wrap text-sm">
            <button className="small" disabled={!!blocked} onClick={() => game.beginDaoRiddle(dao, id)}>
              Debate {COMPANION_BY_ID[id]?.name}
            </button>
            <span className="faint text-xs">{blocked ? `${blocked}.` : `Solve it in fewer than ${debaterGuesses(id)} guesses to win their regard.`}</span>
          </div>
        );
      })}
    </div>
  );
}

function RiddleBoard({ r }: { r: RiddleState }) {
  const game = useGame();
  const [places, setPlaces] = useState<(number | null)[]>(emptyPlaces);
  const used = new Set(places.filter((p): p is number => p !== null));
  const full = places.every((p) => p !== null);
  const put = (t: number) => {
    const i = places.indexOf(null);
    if (i < 0 || used.has(t)) return;
    setPlaces(places.map((p, j) => (j === i ? t : p)));
  };
  const guess = () => {
    if (!full) return;
    game.guessDaoRiddle(places as number[]);
    setPlaces(emptyPlaces());
  };
  const against = r.against ? COMPANION_BY_ID[r.against]?.name : null;
  return (
    <div className="col stack-2">
      <div className="text-sm">
        The {DAOS[r.dao].name}
        {against ? `, debated with ${against} (they need ${debaterGuesses(r.against!)})` : ''}: guess {r.guesses.length + 1} of {RIDDLE_GUESSES}.
      </div>
      {r.guesses.length > 0 && (
        <ol className="plain-list col stack-1" aria-label="Your guesses">
          {keyed(r.guesses, (g) => g.picks.join('-')).map(({ item: g, key }) => (
            <li key={key} className="row wrap text-xs">
              {g.picks.map((t, place) => (
                <span key={t} className="tag" title={MARK[g.marks[place]].word}>
                  <span className={MARK[g.marks[place]].className}>
                    {MARK[g.marks[place]].sign} {tileName(r, t)}
                  </span>
                  <span className="sr-only">, {MARK[g.marks[place]].word}</span>
                </span>
              ))}
            </li>
          ))}
        </ol>
      )}
      <div className="row wrap" aria-label="Your next guess">
        {PLACE_IDS.map((i) => {
          const t = places[i];
          return (
            <button
              key={i}
              className="small"
              onClick={() => setPlaces(places.map((p, j) => (j === i ? null : p)))}
              aria-label={t === null ? `Place ${i + 1}, empty` : `Place ${i + 1}: ${tileName(r, t)}, press to clear`}
            >
              {i + 1}. {t === null ? '…' : tileName(r, t)}
            </button>
          );
        })}
      </div>
      <div className="row wrap" aria-label="The tiles">
        {r.tiles.map((_, t) => (
          <button key={t} className="small" disabled={used.has(t) || full} onClick={() => put(t)}>
            {tileName(r, t)}
          </button>
        ))}
      </div>
      <div className="row wrap">
        <button className="primary small" disabled={!full} onClick={guess}>
          Guess
        </button>
        <button className="small" onClick={() => game.leaveDaoRiddle()}>
          Leave it
        </button>
      </div>
    </div>
  );
}

function RiddleResult({ r }: { r: RiddleState }) {
  const solved = r.done === 'solved';
  const order = r.secret.map((i) => DAO_IDEAS[r.dao][i].name).join(', ');
  return (
    <div className={`${solved ? 'jade' : 'muted'} text-sm`}>
      {solved
        ? `Solved in ${r.guesses.length}${r.against ? '' : `: ${Math.round(RIDDLE_INSIGHT[Math.min(r.guesses.length, RIDDLE_INSIGHT.length) - 1] * 100)}% of a level’s insight`}.`
        : 'Not solved this time.'}{' '}
      <span className="faint">The order was {order}.</span>
    </div>
  );
}
