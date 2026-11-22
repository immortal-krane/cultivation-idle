import { ITEMS } from '../../data/items';
import { TEMPER_SESSION_SEC } from '../../data/physiques';
import { STILL_PACE, stageForce, SOUL_STAGES } from '../../data/soul';
import { REALMS, realmStageName } from '../../data/realms';
import type { GameContext } from '../state';
import { nextRoadRealm, roadSessionCost, roadStageTarget, spendable } from './bodyRoad';
import { secondsToNextStage } from './goals';
import { progressPerSession } from './physique';
import { deepHoursFunded, nurtureBlocker, sittingDeep, sittingRate, soulOpen, soulStageName } from './soul';

// Three answers for each road (the roadmap's stage 52, release 3): what you are training, when the
// next result comes, and what will stop you first. The numbers are the ones each page already
// shows (the Cultivation strip, the Body Road's sessions, the Soul page's Essence); this only says
// them the same way on all three. Times are estimates.

export interface RoadOutlook {
  /** What is being trained, in a few words. */
  training: string;
  /** The next result and about how long until it, or null when it cannot be told. */
  next: { what: string; sec: number | null };
  /** The first thing that will stop the work, or null when nothing will before the next result. */
  stop: string | null;
}

export function qiOutlook(g: GameContext): RoadOutlook {
  const p = g.state.player;
  const sec = secondsToNextStage(g);
  // At a realm's last stage the bar fills toward the breakthrough, not another stage.
  const peak = p.stage >= (REALMS[p.realm]?.stageNames.length ?? 1) - 1;
  return {
    training: `Qi at ${realmStageName(p.realm, p.stage)}`,
    next: { what: peak ? 'the bar full for your breakthrough' : 'the next stage', sec },
    // Meditation spends nothing; what ends it is a breakthrough only you can attempt.
    stop: sec === null ? 'The bar is full: the breakthrough waits for you' : null,
  };
}

export function bodyOutlook(g: GameContext): RoadOutlook | null {
  const s = g.state;
  const next = nextRoadRealm(s);
  if (!next?.open) return null;
  const left = Math.max(0, roadStageTarget(s) - s.bodyRoad.progress);
  const per = progressPerSession(g);
  const sessions = per > 0 ? Math.ceil(left / per) : null;
  // The supply that runs out first, above the reserves you keep.
  const cost = roadSessionCost(s);
  const limit = cost
    .map((m) => ({ itemId: m.itemId, sessions: Math.floor(spendable(s, m.itemId) / m.qty) }))
    .sort((a, b) => a.sessions - b.sessions)[0];
  const short = limit && sessions !== null && limit.sessions < sessions;
  return {
    training: `${next.name}, stage ${s.bodyRoad.stage + 1}`,
    next: { what: left > 0 ? 'the stage done' : 'the trial', sec: sessions !== null ? sessions * TEMPER_SESSION_SEC : null },
    stop: short
      ? limit.sessions === 0
        ? `You have no ${ITEMS[limit.itemId]?.name ?? 'supply'} for another session`
        : `${ITEMS[limit.itemId]?.name ?? 'A supply'} runs out after about ${limit.sessions} ${limit.sessions === 1 ? 'session' : 'sessions'}`
      : null,
  };
}

export function soulOutlook(g: GameContext): RoadOutlook | null {
  const s = g.state;
  if (!soulOpen(s)) return null;
  const soul = s.soul;
  const blocked = nurtureBlocker(s);
  const atTop = soul.stage === SOUL_STAGES.length - 1;
  const need = Math.max(0, stageForce(soul.rank) - soul.force);
  const rate = sittingRate(s);
  const deep = sittingDeep(s);
  const fundedSec = deep ? deepHoursFunded(s) * 3600 : Infinity;
  // Deep runs while the Essence lasts, then the sitting is Still at a part of the pace.
  let sec: number | null = null;
  if (rate > 0 && need > 0) {
    const deepPart = Math.min(fundedSec, need / rate);
    const rest = need - deepPart * rate;
    sec = deepPart + (rest > 0 ? rest / (rate * STILL_PACE) : 0);
  }
  return {
    training: `${soulStageName(s)}, ${deep ? 'Deep' : 'Still'}`,
    next: { what: atTop ? 'the peak of the realm' : 'the next stage', sec: need > 0 ? sec : 0 },
    stop: blocked
      ? blocked.replace(/\.$/, '')
      : deep && Number.isFinite(fundedSec) && sec !== null && fundedSec < sec
        ? `Your Essence pays for about ${Math.round(fundedSec / 60)} min of Deep; after it the sitting goes on Still, at ${Math.round(STILL_PACE * 100)}% of the pace`
        : null,
  };
}
