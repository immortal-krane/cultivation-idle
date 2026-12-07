import { ITEMS } from '../data/items';
import { MONSTERS } from '../data/combat';
import { INVASION_KINDS } from '../data/invasions';
import { MERCHANTS } from '../data/merchants';
import { SETTLEMENT_BY_ID, SETTLEMENT_BY_REGION } from '../data/settlements';
import { TERROR_LAIR, TERROR_STUDIED, TERROR_TRAIL } from '../data/terrors';
import { REQUEST_WORDS, RUMOUR_WORDS } from '../data/wilds';
import { currentRegionId, isTravelling, regionName } from '../engine/systems/map';
import { merchantWhere } from '../engine/systems/merchants';
import {
  boardDaysLeft,
  boardFor,
  deliverBlocker,
  listenBlocker,
  requestProgress,
  requestsHeld,
  rumourDaysLeft,
  rumoursHeld,
  rumourText,
  takeBlocker,
  terrorBlocker,
  terrorHabitLine,
  terrorOf,
} from '../engine/systems/wilds';
import { throneHeld } from '../engine/systems/arcs';
import { DAY_REAL_SEC } from '../data/time';
import { Bar, ConfirmButton } from './components';
import { duration, fmtInt } from './format';
import { useGame } from './useGame';
import { useGo } from './go';

/**
 * A world that moves (roadmap stage 57, Release 2; systems/wilds.ts): a land's terror on its place
 * sheet, the request board in its town, the talk in its teahouse, and what is heading your way.
 */

const STAGE_WORDS = {
  rumoured: 'Only a name in the town’s talk. Hunt here to find its trail.',
  trail: 'You have found its trail. Keep hunting here to follow it to its lair.',
  lair: 'You know its lair. Go in when you are ready, or keep hunting here to learn where it is weak.',
  studied: 'You know its lair and where it is weak: it will meet you with a fifth less vitality.',
  slain: 'Dead, this life. The roads into this land are quieter for it.',
};

/** A land's terror, on its place sheet: what is known, how far it is tracked, and the way into its lair. */
export function TerrorPanel({ regionId, onFight }: { regionId: string; onFight: () => void }) {
  const game = useGame();
  const s = game.state;
  const t = terrorOf(s, regionId);
  if (!t) return null;
  const habit = terrorHabitLine(s, regionId);
  const blocker = terrorBlocker(game, regionId);
  const next = t.tracks < TERROR_TRAIL ? TERROR_TRAIL : t.tracks < TERROR_LAIR ? TERROR_LAIR : TERROR_STUDIED;
  return (
    <section className="panel col stack-2">
      <div className="spread wrap">
        <strong>👣 {t.def.name}</strong>
        <span className="muted text-sm">The terror of this land</span>
      </div>
      <span className="muted text-sm">{t.def.tale}</span>
      <span className="text-sm">{STAGE_WORDS[t.stage]}</span>
      {t.stage !== 'slain' && t.stage !== 'studied' && (
        <Bar value={t.tracks} max={next} label={`${t.tracks} of ${next} tracks`} ariaLabel={`Tracks toward ${t.def.name}`} />
      )}
      {(t.stage === 'lair' || t.stage === 'studied') && <span className="text-sm">Its lair: {t.def.lair}.</span>}
      {habit && <span className="text-sm">Its habit: {habit}</span>}
      {(t.stage === 'lair' || t.stage === 'studied') && (
        <div className="row wrap">
          <ConfirmButton
            className="primary small"
            disabled={!!blocker}
            title={blocker ?? undefined}
            question={`Go into ${t.def.lair} to meet ${t.def.name}? It is far stronger than this land’s lord, and you fight it once.`}
            confirm="Go in"
            onConfirm={() => game.fightTerror(regionId) && onFight()}
          >
            Go into its lair
          </ConfirmButton>
          {blocker && <span className="muted text-sm">{blocker}</span>}
        </div>
      )}
    </section>
  );
}

/** The town's board, for somebody standing in it: three requests a week. */
export function RequestBoard({ townId }: { townId: string }) {
  const game = useGame();
  const s = game.state;
  const board = boardFor(s, townId);
  const held = requestsHeld(s).filter((r) => r.townId === townId && r.kind === 'deliver');
  return (
    <section className="panel col stack-2">
      <div className="spread wrap">
        <strong>📜 Request board</strong>
        <span className="muted text-sm">New requests in {boardDaysLeft(s) === 1 ? 'a day' : `${boardDaysLeft(s)} days`}</span>
      </div>
      {held.map((r) => (
        <div key={r.id} className="spread wrap stall-row">
          <span className="col" style={{ gap: 2 }}>
            <span className="text-sm">{r.text}</span>
            <span className="muted text-xs">
              You hold {requestProgress(s, r)} of {r.qty} · pays 💠 {fmtInt(r.pay)}
            </span>
          </span>
          <button className="small primary" disabled={!!deliverBlocker(s, r)} title={deliverBlocker(s, r) ?? undefined} onClick={() => game.deliverRequest(r.id)}>
            Hand over
          </button>
        </div>
      ))}
      {board.length === 0 && <span className="muted text-sm">Nothing left on the board this week.</span>}
      {board.map((r) => {
        const blocker = takeBlocker(s, r);
        return (
          <div key={r.id} className="spread wrap stall-row">
            <span className="col" style={{ gap: 2 }}>
              <span className="text-sm">
                {REQUEST_WORDS[r.kind].icon} <strong>{REQUEST_WORDS[r.kind].name}</strong>: {r.text}
              </span>
              <span className="muted text-xs">Pays 💠 {fmtInt(r.pay)}</span>
            </span>
            <button className="small" disabled={!!blocker} title={blocker ?? undefined} onClick={() => game.takeRequest(townId, r.id)}>
              Take it
            </button>
          </div>
        );
      })}
    </section>
  );
}

/** In the teahouse: listen once a day, and what you have heard so far. */
export function TeahouseTalk() {
  const game = useGame();
  const s = game.state;
  const blocker = listenBlocker(s);
  return (
    <div className="col stack-2">
      <div className="spread wrap">
        <strong>Talk at the tables</strong>
        <button className="small" disabled={!!blocker} title={blocker ?? undefined} onClick={() => game.listenInTeahouse()}>
          Listen
        </button>
      </div>
      <span className="muted text-xs">
        {blocker ?? 'One rumour a day here. Some are true. Go to the land it names to find out.'}
      </span>
    </div>
  );
}

/**
 * What you carry and what is heading your way: on the Almanac, and on the World page (Kit, 2026-12-06:
 * "There are quests in specific locations, what do these get me? Where are those tracked besides the
 * city-specific popup?"), each request with what it pays and a Go to where it is done.
 */
export function OnTheRoads({ className = '' }: { className?: string } = {}) {
  const game = useGame();
  const go = useGo();
  const s = game.state;
  const here = currentRegionId(s);
  const now = Date.now();
  const lines: string[] = [];
  const coming = s.invasion.coming;
  if (coming) {
    const town = SETTLEMENT_BY_ID[coming.townId];
    const left = Math.max(0, (s.invasion.nextAt - now) / 1000);
    lines.push(`${INVASION_KINDS[coming.kind].icon} ${INVASION_KINDS[coming.kind].name} gathers in ${regionName(coming.from)}, marching on ${town?.name ?? 'a town'}${town?.regionId === here ? ', here' : ''}: at the gates in ${duration(left)}.`);
  }
  // A pretender to your throne (roadmap stage 57, Release 4).
  const throne = throneHeld(s);
  if (throne && s.arcs.pretender) {
    const left = Math.max(0, s.arcs.pretender.untilDay - Math.floor(s.time.worldSec / DAY_REAL_SEC));
    lines.push(`👑 A pretender contests your throne of ${throne.name}: answer them from ${regionName(throne.capital)}'s place on the World page within ${left} days.`);
  }
  const town = SETTLEMENT_BY_REGION[here];
  if (town && !isTravelling(s)) {
    for (const m of MERCHANTS) {
      const w = merchantWhere(s, m);
      if (!w.here && w.town.id === town.id) lines.push(`${m.icon} ${m.name}, ${m.title}, is on the road here: in ${duration(w.secondsLeft)}.`);
    }
  }
  const rumours = rumoursHeld(s);
  const requests = requestsHeld(s);
  if (!lines.length && !rumours.length && !requests.length) return null;
  return (
    <section className={`panel col stack-2 ${className}`.trim()}>
      <strong>On the roads</strong>
      {requests.length > 0 && (
        <span className="muted text-xs">
          Requests taken from town boards. Each pays spirit stones when done: a cull or a grudge wherever you are when the last one falls, a delivery when you hand it in at its town.
        </span>
      )}
      {lines.map((l) => (
        <span key={l} className="text-sm">
          {l}
        </span>
      ))}
      {rumours.map((r) => (
        <div key={r.id} className="spread wrap">
          <span className="text-sm">
            {RUMOUR_WORDS[r.kind].icon} {rumourText(r)} <span className="muted text-xs">({rumourDaysLeft(s, r)} days before it goes stale)</span>
          </span>
          <button className="small" onClick={() => game.dropRumour(r.id)}>
            Let it go
          </button>
        </div>
      ))}
      {requests.map((r) => (
        <div key={r.id} className="col" style={{ gap: 2 }}>
          <div className="spread wrap">
            <span className="text-sm">
              {REQUEST_WORDS[r.kind].icon} {r.text}
            </span>
            <span className="row" style={{ gap: 4 }}>
              <button
                className="small"
                title={r.kind === 'deliver' ? `To ${SETTLEMENT_BY_ID[r.townId]?.name ?? 'the town'}` : `Hunt ${MONSTERS[r.target]?.name ?? 'it'} in ${regionName(r.regionId)}`}
                onClick={() => (r.kind === 'deliver' ? go(`world:${SETTLEMENT_BY_ID[r.townId]?.regionId ?? r.regionId}`) : go(`combat:${r.regionId}`, `beast:${r.target}`))}
              >
                Go
              </button>
              <ConfirmButton className="small" question="Give up this request? It does not come back to the board." confirm="Give it up" onConfirm={() => game.dropRequest(r.id)}>
                Give up
              </ConfirmButton>
            </span>
          </div>
          <Bar
            value={requestProgress(s, r)}
            max={r.qty}
            label={`${requestProgress(s, r)} of ${r.qty} ${r.kind === 'deliver' ? (ITEMS[r.target]?.name ?? r.target) : (MONSTERS[r.target]?.name ?? r.target)} · pays 💠 ${fmtInt(r.pay)}${r.kind === 'deliver' ? ` in ${SETTLEMENT_BY_ID[r.townId]?.name}` : ''}`}
          />
        </div>
      ))}
    </section>
  );
}
