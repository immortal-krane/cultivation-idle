import { MONSTERS } from '../../data/combat';
import { MASTER_BY_ID } from '../../data/lineage';
import { realmTitle } from '../../data/realms';
import { RIVAL_BY_ID } from '../../data/rivals';
import type { GameContext, GameState, LifeRecord, PastLife } from '../state';
import { lifeOrdinal } from './lifeEchoes';

/**
 * The meeting at the Hall of Past Lives (a review, 2026-11-18). The hall says every face in it is one
 * you have worn; on your first visit in a life, one figure steps forward and speaks from your last
 * life's record (systems/lifeMarks.ts): your first master if you had one, else your rival, else that
 * life's own face. What it says names the weapon you carried, the escape you barely made, the foe you
 * brought down or the realm you reached: whatever that life is remembered by.
 *
 * It is worked out from the record, never stored: the same words in the Chronicle as you arrive and
 * in the Codex's story journal after, for as long as this life has stood in the hall.
 */

export const PAST_LIFE_HALL = 'hallOfPastLives';

const foe = (id: string | null) => (id ? (MONSTERS[id]?.name ?? null) : null);

/** The life the hall remembers: the last one that ended with a record kept. */
function lastRecorded(s: GameState): (PastLife & { marks: LifeRecord }) | null {
  for (let i = s.legacy.pastLives.length - 1; i >= 0; i--) {
    const p = s.legacy.pastLives[i];
    if (p.marks) return p as PastLife & { marks: LifeRecord };
  }
  return null;
}

/** What the figure says: the one thing that life is best remembered by. */
function remembers(p: PastLife & { marks: LifeRecord }): string {
  const m = p.marks;
  if (m.weapon?.name) {
    const ended = foe(m.weapon.felled);
    return `“${m.weapon.name},” comes the voice. “I remember the weight of it in your hand${ended ? `, the day it ended ${ended}` : ''}. You will carry something else now. Carry it as well.”`;
  }
  if (m.narrowest) {
    const n = m.narrowest;
    const what = n.kind === 'storm' ? `the tribulation of ${n.what}` : (foe(n.what) ?? 'that last fight');
    return `“You nearly did not walk away from ${what}. You were ${n.age}. I am glad you did, or there would be nobody here to meet.”`;
  }
  const felled = foe(m.greatestFoe);
  if (felled) return `“${felled}. That one was yours. Nobody in this hall has forgotten it, and neither should you.”`;
  return `“You reached ${realmTitle(p.realm)}, that time. Go further in this one.”`;
}

/** The meeting, as words: who steps forward and what is said. Null with no past life on record. */
export function pastLifeMeeting(s: GameState): { who: string; text: string } | null {
  const p = lastRecorded(s);
  if (!p) return null;
  const when = `${lifeOrdinal(p.life)}, when you were ${p.name}`;
  const master = p.marks.firstMaster ? MASTER_BY_ID[p.marks.firstMaster] : null;
  const rival = p.marks.rival ? RIVAL_BY_ID[p.marks.rival.id] : null;
  let who: string;
  let opening: string;
  if (master) {
    who = master.name;
    opening = `Among the standing figures, one steps forward: ${master.name}, your first master in ${when}.`;
  } else if (rival) {
    const r = p.marks.rival!;
    who = rival.name;
    opening = `Out of the colonnade steps ${rival.name}, your rival in ${when}, the count still standing: ${r.wins} bouts won by you, ${r.losses} lost.`;
  } else {
    who = p.name;
    opening = `One of the faces comes down from its place, and it is your own: ${p.name}, of ${lifeOrdinal(p.life)}.`;
  }
  return { who, text: `${opening} ${remembers(p)} Then the figure is one among many again.` };
}

/** Whether this life has stood in the hall yet: then the journal keeps what was said there. */
export function metPastLife(s: GameState): boolean {
  return s.map.visited.includes(PAST_LIFE_HALL) && !!lastRecorded(s);
}

/** On arriving somewhere: the first time this life you stand in the hall, the meeting happens. */
export function meetPastLife(ctx: GameContext, regionId: string, firstVisit: boolean): void {
  if (!firstVisit || regionId !== PAST_LIFE_HALL) return;
  const meeting = pastLifeMeeting(ctx.state);
  if (meeting) ctx.log(`🕯️ ${meeting.text}`, 'realm');
}
