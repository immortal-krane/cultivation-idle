import { askFaceAway } from '../engine/systems/companionAsks';
import { PERKS } from '../data/legacy';
import { perkBuyCheck } from '../engine/systems/legacy';
import { stalledWorlds } from '../engine/systems/worldGrowth';
import { MONSTERS } from '../data/combat';
import { DAOS } from '../data/daos';
import { DUNGEON_BY_ID } from '../data/dungeons';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';
import type { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { auctionOpen } from '../engine/systems/auction';
import { incubatorCount } from '../engine/systems/beasts';
import { breachReady } from '../engine/systems/gates';
import { chapterWaiting, guidanceReady } from '../engine/systems/lineage';
import { entryRequirements, visibleRealms } from '../engine/systems/secretRealm';
import { currentSect, missionProgress, tournamentsOpen } from '../engine/systems/sect';
import { battlesLeft } from '../engine/systems/sectWar';
import { here as settlementHere } from '../engine/systems/settlement';
import { dailyTaskProgress } from '../engine/systems/time';

// What the cultivator is doing, and what is waiting for them, worked out once for the sidebar's dots
// and for the Cultivator Overview (roadmap stage 37), so the two can never disagree.

/** What you are doing now, in a few words. */
export function activityLabel(s: GameState): string {
  const action = s.action;
  if (action?.type === 'meditate') return '🧘 Meditating';
  if (action?.type === 'contemplate') return `☯️ Contemplating ${DAOS[action.daoId].name}`;
  if (action?.type === 'comprehendUnique') return '☯️ Comprehending your own Dao';
  if (action?.type === 'tendWorld') return '🌏 Tending a world';
  if (action?.type === 'temper') return '🔥 Tempering body';
  if (action?.type === 'nurtureSoul') return '👁️ Nurturing the soul';
  if (action?.type === 'refineDantian') return s.dantianWork.target === 'core' ? '🌕 Refining the Golden Core' : '🏛️ Refining the Foundation';
  if (action?.type === 'skill') return `${SKILLS[SKILL_ACTIONS[action.actionId].skill].icon} ${SKILL_ACTIONS[action.actionId].name}`;
  if (action?.type === 'combat') return `⚔️ Fighting ${MONSTERS[action.monsterId].name}`;
  if (action?.type === 'invasion') return `⚔️ Holding the gate (${action.index + 1}/${s.invasion.active?.force.length ?? 1})`;
  if (action?.type === 'dungeon') return `🏯 ${DUNGEON_BY_ID[action.dungeonId].name} (${action.index + 1}/${DUNGEON_BY_ID[action.dungeonId].monsters.length})`;
  return 'Idle, a passive trickle of qi';
}

export interface Attention {
  /** Each page with something waiting for you there. */
  wants: {
    /** A Heavenly Gate ready to be breached. Never tried for you: a failure costs. */
    meridians: boolean;
    sect: boolean;
    martial: boolean;
    gu: boolean;
    lineage: boolean;
    /** Somebody you know has asked something of you, and waits for an answer (ZeroGravitas, Xie Yang, 2026-12-05). */
    companions: boolean;
    /** A Legacy perk you can take now. */
    legacy: boolean;
    /** A world in the Three Thousand whose steward cannot grow it further. */
    galaxy: boolean;
    opportunities: boolean;
    treasures: boolean;
    /** An egg in storage and an incubator free: the incubators are on the Beast Taming page. */
    eggs: boolean;
    ownSect: boolean;
    character: boolean;
    world: boolean;
  };
  /** The Almanac's daily tasks done and not yet claimed. */
  claimable: number;
  /** Secret realms open that you could enter now. */
  openRealms: number;
}

export function attention(game: Game, nowMs: number): Attention {
  const s = game.state;
  const action = s.action;
  const claimable = s.daily.tasks.filter((t, i) => !t.claimed && dailyTaskProgress(s, i).done).length;
  const sect = currentSect(s);
  const openRealms = visibleRealms(s, nowMs).filter((r) => entryRequirements(game, r, nowMs).every((q) => q.met)).length;
  const worldTown = settlementHere(s);
  // An unlocked incubator standing empty while an egg waits in storage.
  const freeIncubator = s.beasts.incubators.slice(0, incubatorCount(s)).some((inc) => inc === null);
  return {
    claimable,
    openRealms,
    wants: {
      meridians: breachReady(s),
      sect: sect !== null && s.sect.missions.some((m) => missionProgress(s, m).done),
      // A challenge standing against your name, or a bout you are owed. Leaving one unanswered
      // costs karma, which is the only reason this is worth a mark at all.
      martial: s.stele.pending !== null || (sect !== null && (tournamentsOpen(s, nowMs) > 0 || battlesLeft(s, nowMs) > 0)),
      // A starving Gu is three days from dying.
      gu: s.gu.held.some((g) => g.hungryDays > 0),
      // A master's task set while their trial still wants tasks (Legion, 2026-11-29: waiting on tasks
      // to move masters along, with nothing to say one had come).
      lineage:
        guidanceReady(s) ||
        s.lineage.disciples.some((d) => chapterWaiting(d) !== null) ||
        // Any task waiting, not only one the trial still needs: it lapses unseen under the day's other lines.
        (!!s.lineage.masterId && !!s.lineage.task),
      // A request waiting, asked of the face you are wearing: it lapses in days and costs affinity.
      companions: !!s.companions.ask && !askFaceAway(s),
      // Imprints enough for a perk you can take now, not imprints alone: it was lit for good (Legion).
      legacy: PERKS.some((p) => perkBuyCheck(s, p.id).ok),
      galaxy: stalledWorlds(s).length > 0,
      opportunities: s.opportunities.inbox.length > 0,
      treasures: s.treasures.owned.some((t) => !t.subdued),
      eggs: freeIncubator && Object.keys(s.bank).some((id) => id.startsWith('egg_') && s.bank[id] > 0),
      ownSect: s.ownSect.founded && (s.ownSect.pending.stones > 0 || Object.keys(s.ownSect.pending.items).length > 0 || !!s.ownSect.request),
      // The Almanac's daily tasks are claimed on the Character page.
      character: claimable > 0,
      world:
        // A town besieged and nobody at its gate yet (systems/invasion.ts).
        (s.invasion.active !== null && action?.type !== 'invasion') ||
        (auctionOpen(s) && (worldTown?.venues.includes('auction') ?? false) && (!s.auction.townId || s.auction.townId === worldTown?.id)) ||
        openRealms > 0 ||
        (s.worldBoss.slainAt !== null && !s.worldBoss.claimed),
    },
  };
}
