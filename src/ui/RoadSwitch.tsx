import { REALMS } from '../data/realms';
import { SOUL_RANK_BY } from '../data/soul';
import type { GameState } from '../engine/state';
import { roadRealmDef } from '../engine/systems/bodyRoad';
import { isUnlocked } from '../engine/systems/tutorial';
import { cultivatorArt } from './art/gameArt';
import { useGo } from './go';
import { useGame } from './useGame';
import './roadSwitch.css';

type Road = 'qi' | 'body' | 'soul';

const ROADS: {
  id: Road;
  name: string;
  page: 'cultivation' | 'physique' | 'soul';
}[] = [
  { id: 'qi', name: 'Qi', page: 'cultivation' },
  { id: 'body', name: 'Body', page: 'physique' },
  { id: 'soul', name: 'Soul', page: 'soul' },
];

/** What is under way on each road: the pulse the sidebar's Physique and Soul entries used to carry. */
function busy(s: GameState): Record<Road, boolean> {
  const t = s.action?.type;
  return {
    qi: t === 'meditate',
    body: t === 'temper',
    soul: t === 'nurtureSoul',
  };
}

/**
 * The three roads side by side (the interface redesign, 2026-11-24): Qi, Body and Soul, each known
 * by the owner's own seated painting of it (art/cultivators) and the step it stands at, one press
 * from each other. One home for all three: the sidebar has a single Cultivation entry, and this
 * strip sits first on each road's page, in the same place on all three (the interface cleanup,
 * 2026-11-25). A road that has not opened is not shown, and while only Qi is open there is nothing
 * to switch between, so nothing is drawn at all.
 */
export function RoadSwitch({ here }: { here: Road }) {
  const game = useGame();
  const go = useGo();
  const s = game.state;
  const open = ROADS.filter((r) => r.id === 'qi' || isUnlocked(s, r.page));
  if (open.length < 2) return null;
  const where: Record<Road, string> = {
    qi: REALMS[s.player.realm]?.name ?? '',
    body: roadRealmDef(s)?.name ?? 'Not yet begun',
    soul: SOUL_RANK_BY[s.soul.rank]?.name ?? 'Not yet sensed',
  };
  const under = busy(s);
  return (
    // Its own band at the head of the page, the same on all three roads (roadSwitch.css, .page-roads).
    // data-bleed: runs out through the page's padding to its edges, on purpose (e2e/overflow.spec.ts).
    <div className="page-roads" data-bleed>
      <nav className="road-switch" aria-label="Cultivation roads">
        {open.map((r) => {
          const art = cultivatorArt(r.id);
          const current = r.id === here;
          return (
            <button key={r.id} type="button" className={`road-tab ${current ? 'active' : ''}`} aria-current={current ? 'page' : undefined} onClick={() => !current && go(r.page)}>
              <span className={`road-thumb road-${r.id}`} aria-hidden="true">
                {art && <img src={art} alt="" />}
              </span>
              <span className="road-words">
                <span className="road-name">
                  {r.name}
                  {under[r.id] && (
                    <>
                      <span className="road-busy" aria-hidden="true" />
                      <span className="sr-only">, under way</span>
                    </>
                  )}
                </span>
                <span className="road-where">{where[r.id]}</span>
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
