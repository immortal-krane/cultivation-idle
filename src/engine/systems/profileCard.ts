import { ACHIEVEMENT_BY_ID } from '../../data/achievements';
import { MANUALS } from '../../data/manuals';
import type { ProfileCard } from '../../data/profileCard';
import { isProfileStatus } from '../../data/profileStatus';
import { raceOf } from '../../data/races';
import { alignmentOf } from '../../data/sects';
import { wornTitle } from '../../data/titles';
import type { GameContext } from '../state';

/**
 * What this cultivator shows on a profile card (data/profileCard.ts): the fields the portrait is
 * drawn from, and a status chosen from the fixed list. Never anything typed.
 */
export function profileCardOf(ctx: GameContext): ProfileCard {
  const s = ctx.state;
  const p = s.player;
  return {
    name: (p.name || 'Nameless Cultivator').replace(/\s+/g, ' ').trim().slice(0, 24),
    title: wornTitle(s)?.slice(0, 40) ?? null,
    race: raceOf(s).id,
    path: p.activePath,
    realm: p.realm,
    stage: Math.min(9, p.stage),
    achievements: Object.keys(s.legacy.achievements).filter((id) => ACHIEVEMENT_BY_ID[id]).length,
    element: MANUALS[p.manual]?.element ?? null,
    alignment: alignmentOf(p.karma),
    gender: p.gender,
    status: isProfileStatus(p.profileStatus) ? p.profileStatus : null,
  };
}
