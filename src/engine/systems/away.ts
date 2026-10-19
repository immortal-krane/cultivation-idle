import { MONSTERS } from '../../data/combat';
import { DUNGEON_BY_ID } from '../../data/dungeons';
import { ITEMS } from '../../data/items';
import { realmStageName } from '../../data/realms';
import { SKILL_ACTIONS } from '../../data/skills';
import { DAY_REAL_SEC } from '../../data/time';
import type { ActionState } from '../state';

/**
 * What happened while you were away, told as a short passage rather than a table.
 *
 * The summary used to open on "Qi cultivated 41,233" and go on in rows. Every number was right and
 * none of them said what had happened to you. This says it the way the Chronicle would: how long
 * the world turned, what you spent it doing, where it left you, and the few moments worth telling.
 * The numbers are still there underneath for anyone who wants them. Nothing here is invented: every
 * sentence is built from something the catch-up measured.
 */

export interface AwayFacts {
  seconds: number;
  simulatedSeconds: number;
  cycles: number;
  kills: number;
  items: Record<string, number>;
  spiritStones: number;
  defeated: boolean;
  from: { realm: number; stage: number };
  to: { realm: number; stage: number };
  /** What you were doing when you left. */
  action: ActionState | null;
  /** Chronicle lines from the absence worth retelling, most important first. */
  moments: string[];
}

const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const say = (n: number) => (n < NUMBER_WORDS.length ? NUMBER_WORDS[n] : n.toLocaleString());
const plural = (n: number, one: string, many = `${one}s`) => `${say(n)} ${n === 1 ? one : many}`;
const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** How long the world turned: in-game days (DAY_REAL_SEC each), or hours when less than a day. */
export function worldTime(seconds: number): string {
  const days = seconds / DAY_REAL_SEC;
  if (days >= 1.5) return plural(Math.round(days), 'day');
  const hours = Math.max(1, Math.round(days * 24));
  return hours >= 20 ? 'a day' : plural(hours, 'hour');
}

/** The best of what you brought back: the largest gain that is not spirit stones. */
function bestHaul(items: Record<string, number>): string | null {
  const gains = Object.entries(items).filter(([id, n]) => n > 0 && ITEMS[id]);
  if (!gains.length) return null;
  gains.sort((a, b) => b[1] - a[1]);
  const [id, n] = gains[0];
  const more = gains.length > 1 ? ', among other things' : '';
  return `${n.toLocaleString()}× ${ITEMS[id].name}${more}`;
}

export function awayStory(f: AwayFacts): string[] {
  const out: string[] = [];
  const gained = f.to.realm * 100 + f.to.stage - (f.from.realm * 100 + f.from.stage);
  const where = realmStageName(f.to.realm, f.to.stage);

  // How long.
  let opening = `${capital(worldTime(f.simulatedSeconds))} passed in the world while you were gone.`;
  if (f.simulatedSeconds < f.seconds) opening += ` Heaven only counts so much absence, and it stopped counting there.`;
  out.push(opening);

  // Doing what.
  const a = f.action;
  if (a?.type === 'meditate') {
    const sat = f.cycles > 0 ? `You sat in stillness and turned your qi through ${plural(f.cycles, 'cycle')}.` : 'You sat in stillness.';
    out.push(
      gained > 0
        ? `${sat} ${capital(realmStageName(f.from.realm, f.from.stage))} gave way, and you are now at ${where}.`
        : `${sat} Your qi deepened, though ${where} has not yet given way.`,
    );
  } else if (a?.type === 'combat' || a?.type === 'dungeon' || a?.type === 'invasion') {
    const foe = a.type === 'combat' ? MONSTERS[a.monsterId]?.name : a.type === 'dungeon' ? DUNGEON_BY_ID[a.dungeonId]?.name : null;
    const haul = bestHaul(f.items);
    const hunted =
      a.type === 'combat'
        ? `You hunted ${foe ? `the ${foe}` : 'the wilds'}`
        : a.type === 'invasion'
          ? 'You held the gate against the invaders'
          : `You fought through ${foe ? `the ${foe}` : 'the dungeon'}`;
    out.push(
      f.kills > 0
        ? `${hunted} and brought down ${plural(f.kills, 'foe')}${haul ? `, coming back with ${haul}` : ''}.`
        : `${hunted}, and nothing fell.`,
    );
  } else if (a?.type === 'skill') {
    const act = SKILL_ACTIONS[a.actionId];
    const haul = bestHaul(f.items);
    out.push(`You kept at ${act ? act.name.toLowerCase() : 'your craft'}${haul ? ` and have ${haul} to show for it` : ''}.`);
  } else if (a) {
    out.push('You kept at what you were doing.');
  } else {
    out.push('You did nothing in particular, and a little qi found its way to you all the same.');
  }
  if (gained > 0 && a?.type !== 'meditate') out.push(`You are now at ${where}.`);
  if (f.spiritStones > 0 && a?.type !== 'skill') out.push(`Your purse is ${Math.floor(f.spiritStones).toLocaleString()} spirit stones heavier.`);

  // What happened along the way.
  if (f.moments.length) out.push(`Along the way: ${f.moments.slice(0, 3).map((m) => m.replace(/[.!]$/, '')).join('; ')}.`);
  if (f.defeated) out.push('Once, a fight went badly. You withdrew, and went back to meditating while you healed.');
  return out;
}
