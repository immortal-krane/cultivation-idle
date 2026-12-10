import { MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import type { GameState } from '../state';
import {
  AVATAR_REALM,
  CAVE_HEAVEN_REALM,
  campaignLeft,
  EDICT_REALM,
  edictBlocker,
  GOLDEN_REALM,
  goldenBodyReady,
  karmicThreads,
  landTributeBlocker,
  LAW_REALM,
  lawSlots,
  LECTURE_REALM,
  RETINUE_REALM,
  RIFT_REALM,
  TERRITORY_REALM,
  territoryChallenged,
  THREAD_REALM,
} from './immortal';
import { localDateKey } from './time';

// What the immortal powers ask of you now (the Foundations audit, 8 Dec 2026). Two answers to "a
// wall of new options": when a power opens, name the one thing you can now do (rifts, avatar,
// lectures, cave heaven), until you first do it; and on return, list only what needs you now
// (land under challenge, an edict or thread waiting, a guard home from campaign, an empty Law slot,
// a golden body spent for the day), not every system. Read from state alone: no saved fields.

/** The one power that just opened at your realm and that you have not yet used. */
export interface NewPower {
  id: 'rift' | 'avatar' | 'lecture' | 'caveHeaven';
  /** The verb: "step into a void rift". */
  verb: string;
  /** The panel it lives in, below on the Cultivation page. */
  panel: string;
}

/** The power your current realm opened, while it is still unused; null otherwise. */
export function newImmortalPower(state: GameState): NewPower | null {
  const im = state.immortal;
  const realm = state.player.realm;
  if (realm === RIFT_REALM && !im.riftDay) return { id: 'rift', verb: 'step into a void rift, once a day where one is open', panel: 'Void rifts' };
  if (realm === AVATAR_REALM && !im.avatar.actionId && im.avatar.progressSec === 0)
    return { id: 'avatar', verb: 'set your avatar to work a gathering profession', panel: 'Your avatar' };
  if (realm === LECTURE_REALM && !im.lectureDay) return { id: 'lecture', verb: 'lecture on a Dao you know well, once a day', panel: 'Dao lectures' };
  if (realm === CAVE_HEAVEN_REALM && im.caveHeaven === 0 && !im.caveDay)
    return { id: 'caveHeaven', verb: 'grow your abode into a cave heaven', panel: 'Your cave heaven' };
  return null;
}

/** One thing among the immortal powers that needs you now. */
export type ImmortalDuty =
  | { kind: 'territoryChallenged'; regionId: string }
  | { kind: 'tributeReady'; regionId: string }
  | { kind: 'edict'; endsInSec: number | null }
  | { kind: 'thread'; name: string; gold: boolean }
  | { kind: 'guardHome'; name: string }
  | { kind: 'lawSlot'; free: number }
  | { kind: 'goldenSpent' };

const EDICT_BUFF = 'edict';

/** Only the active obligations, most pressing first. Empty when nothing needs you. */
export function immortalDuties(state: GameState, now: number): ImmortalDuty[] {
  const realm = state.player.realm;
  const im = state.immortal;
  const out: ImmortalDuty[] = [];
  const land = im.territory.regionId;
  if (realm >= TERRITORY_REALM && land) {
    if (territoryChallenged(state, now)) out.push({ kind: 'territoryChallenged', regionId: land });
    else if (!landTributeBlocker(state, now)) out.push({ kind: 'tributeReady', regionId: land });
  }
  if (realm >= EDICT_REALM && !edictBlocker(state, now)) {
    const running = state.buffs.find((b) => b.id === EDICT_BUFF);
    out.push({ kind: 'edict', endsInSec: running ? running.remainingSec : null });
  }
  if (realm >= RETINUE_REALM) {
    im.retinue.forEach((g, i) => {
      if (campaignLeft(state, i) === 0) out.push({ kind: 'guardHome', name: g.name });
    });
  }
  if (realm >= THREAD_REALM && im.threadDay !== localDateKey(now)) {
    const strongest = karmicThreads(state)[0];
    if (strongest) out.push({ kind: 'thread', name: strongest.name, gold: strongest.kind === 'gold' });
  }
  if (realm >= LAW_REALM) {
    const inLaws = new Set<DaoId>(im.laws.flat());
    const freeMastered = (Object.keys(state.daos) as DaoId[]).filter((id) => (state.daos[id]?.level ?? 0) >= MAX_DAO_LEVEL && !inLaws.has(id)).length;
    const free = lawSlots(state) - im.laws.length;
    if (free > 0 && freeMastered >= 2) out.push({ kind: 'lawSlot', free });
  }
  if (realm >= GOLDEN_REALM && !goldenBodyReady(state, now)) out.push({ kind: 'goldenSpent' });
  return out;
}
