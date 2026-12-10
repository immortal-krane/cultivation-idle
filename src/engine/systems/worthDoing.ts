import { DUNGEONS } from '../../data/dungeons';
import { MONSTERS } from '../../data/combat';
import { ITEMS } from '../../data/items';
import type { GameContext } from '../state';
import { attemptsLeft, currentWorldBoss } from './worldBoss';
import { isUnlocked } from './tutorial';
import { awaitingAcceptance, missionProgress } from './sect';

// "What's the next best thing I could be doing right now?" (Kit, 2026-12-06). The top bar already
// names the one thing a cultivator's life asks next (goals.ts). This is the few things beside it worth
// a press now, each with where it is done: at most WORTH_DOING_MAX, so it paces rather than piles up.

export const WORTH_DOING_MAX = 3;

export interface WorthDoing {
  key: string;
  text: string;
  /** Where it is done: a page key, or `combat:<section>`. */
  to: string;
  /** The card there (ui/focus.ts), when there is one. */
  focus?: string;
  /** A sect mission the queue can take from here. */
  missionUid?: number;
}

/** A beast's name in a sentence: "the Frost Phoenix Wraith", but "The Unwriting" and "Qiongqi, the Winged Tiger" as they are. */
function bossName(name: string): string {
  return /^the /i.test(name) || name.includes(',') ? name : `the ${name}`;
}

/**
 * The things worth doing now that need no gear reckoning (the page adds a better piece to wear or
 * make, which it works out with its own cache): a world boss with assaults left today, a dungeon whose
 * first clear is still to be had, and, with nothing queued, a sect mission the queue can take.
 */
export function worthDoing(g: GameContext, now: number): WorthDoing[] {
  const s = g.state;
  const out: WorthDoing[] = [];
  const combat = isUnlocked(s, 'combat');

  const boss = currentWorldBoss(s);
  const left = attemptsLeft(s, now);
  if (combat && boss && s.worldBoss.slainAt === null && left > 0) {
    out.push({ key: 'worldBoss', text: `Strike ${bossName(boss.name)}: ${left} ${left === 1 ? 'assault' : 'assaults'} left today, each a share of its spoils`, to: 'combat:events-boss' });
  }

  // The first clear pays its own reward once a life; the easiest one still waiting is named.
  const firstClear = combat
    ? DUNGEONS.filter((d) => !d.key && !s.dungeonRecords[d.id]?.firstClearClaimed && (MONSTERS[d.monsters[d.monsters.length - 1]]?.realm ?? Infinity) <= s.player.realm).sort(
        (a, b) => MONSTERS[a.monsters[a.monsters.length - 1]].realm - MONSTERS[b.monsters[b.monsters.length - 1]].realm,
      )[0]
    : undefined;
  if (firstClear) {
    const gift = firstClear.firstClear.map((i) => `${i.qty > 1 ? `${i.qty}× ` : ''}${ITEMS[i.itemId]?.name ?? i.itemId}`).join(', ');
    out.push({ key: `dungeon:${firstClear.id}`, text: `Clear the ${firstClear.name} once: its first clear gives ${gift}`, to: 'combat:dungeons', focus: `dungeon:${firstClear.id}` });
  }

  // Nothing queued: a sect mission the queue can do for you, from here.
  if (s.sect.id && s.activityQueue.length === 0 && isUnlocked(s, 'sect')) {
    const m = s.sect.missions.find((x) => !awaitingAcceptance(x) && x.type !== 'cultivate' && !missionProgress(s, x).done);
    if (m) out.push({ key: `mission:${m.uid}`, text: `Your queue is empty: put a sect mission on it (${m.contribution.toLocaleString()} contribution)`, to: 'sect', missionUid: m.uid });
  }
  return out.slice(0, WORTH_DOING_MAX);
}
