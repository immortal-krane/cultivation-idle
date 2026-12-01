import { ITEMS } from '../../data/items';
import { REALMS } from '../../data/realms';
import { SECLUSION_BY_ID } from '../../data/seclusion';
import { WORLD_BOSS_RESPAWN_HOURS } from '../../data/worldBosses';
import type { GameContext } from '../state';
import { breakthroughChance, breakthroughPills, pillsTaken } from './cultivation';
import { upcomingFestivals } from './festivals';
import { deathAge } from './legacy';
import { BREAKTHROUGH_GRADES, currentDeed, gradeChecks, gradeNow, plainGraded, PEAK_DEED_CHANCE } from './peak';
import { termRealSeconds } from './seclusion';
import { realmDef } from './secretRealm';

// Before a step you cannot take back (roadmap stage 59, release 1): one short list of what is not
// ready, each line with what going anyway costs. Empty when everything is ready, so the step goes
// ahead with no list at all.

export interface NotReady {
  /** What is not ready. */
  text: string;
  /** What going anyway costs. */
  cost: string;
}

const pct = (x: number) => `${Math.round(x * 100)}%`;

function span(sec: number): string {
  if (sec < 90) return `${Math.max(1, Math.round(sec))} s`;
  if (sec < 5400) return `${Math.round(sec / 60)} min`;
  if (sec < 48 * 3600) return `${Math.round(sec / 3600)} h`;
  return `${Math.round(sec / 86400)} days`;
}

/** Before a breakthrough: pills left out, the deed, the grade within reach, injuries and toxicity. */
export function beforeBreakthrough(g: GameContext, pillIds: string[]): NotReady[] {
  const s = g.state;
  const target = REALMS[s.player.realm + 1];
  if (!target) return [];
  const out: NotReady[] = [];
  const now = breakthroughChance(g, pillIds);
  // What the chance would be with one more part, through the same floor and cap: a part that cannot
  // move it (held at 1% or at the ceiling) is not said to cost anything.
  const clamp = (raw: number) => Math.max(0.01, Math.min(now.cap, raw));
  const without = (value: number) => clamp(now.raw - value) - now.chance;
  const chanceCost = (gain: number, also?: string) => (gain > 0.004 ? `${pct(gain)} less chance${also ? ` and ${also}` : ''}` : (also ?? null));

  // A pill you hold for this breakthrough and did not tick (the finest grade of each).
  const taken = new Set(pillsTaken(s, pillIds).map((id) => ITEMS[id].baseId ?? id));
  const left = pillsTaken(s, breakthroughPills(s)).filter((id) => !taken.has(ITEMS[id].baseId ?? id));
  for (const id of left) {
    const gain = breakthroughChance(g, [...pillIds, id]).chance - now.chance;
    if (gain > 0.004) out.push({ text: `You hold ${ITEMS[id].name} and did not tick it.`, cost: `${pct(gain)} less chance` });
  }

  const deed = currentDeed(s);
  if (deed && !deed.done) {
    const finer = plainGraded(target.index) ? 'a step lower on the grade' : `a poorer ${target.id === 'foundation' ? 'Foundation' : target.id === 'coreFormation' ? 'Golden Core' : target.id === 'nascentSoul' ? 'Nascent Soul' : 'result'}`;
    out.push({ text: `The deed at the peak is not done: ${deed.name}. ${deed.ask}`, cost: chanceCost(clamp(now.raw + PEAK_DEED_CHANCE) - now.chance, finer)! });
  }

  // The grade, where the rest of its list is within reach (the deed is said above).
  if (plainGraded(target.index)) {
    const checks = gradeChecks(s);
    const grade = gradeNow(s);
    if (grade !== 'heavenly') {
      const missing = checks.slice(1).filter((c) => !c.met).map((c) => c.label);
      if (missing.length) {
        const have = BREAKTHROUGH_GRADES.find((x) => x.id === grade)!;
        const top = BREAKTHROUGH_GRADES[BREAKTHROUGH_GRADES.length - 1];
        out.push({
          text: `This breakthrough would be ${have.name}. A finer one asks: ${missing.join('; ')}.`,
          cost: have.statPct ? `base stats +${have.statPct}% in ${target.name}, where Heavenly gives +${top.statPct}%` : `no gain to base stats, where Heavenly gives +${top.statPct}%`,
        });
      }
    }
  }

  const injuries = s.buffs.filter((b) => b.kind === 'injury');
  if (injuries.length) {
    const longest = Math.max(...injuries.map((b) => b.remainingSec));
    const cost = chanceCost(without(now.parts.find((p) => p.label === 'Injuries')?.value ?? 0));
    if (cost) out.push({ text: `${injuries.map((b) => b.name).join(' and ')} ${injuries.length === 1 ? 'heals' : 'heal'} in ${span(longest)}.`, cost });
  }
  const tox = now.parts.find((p) => p.label === 'Pill toxicity');
  const toxCost = tox ? chanceCost(without(tox.value)) : null;
  if (toxCost) out.push({ text: 'Pill toxicity is over what your body can carry. It falls by itself while you wait.', cost: toxCost });
  return out;
}

/** Before a seclusion: the queue it holds up, what returns or begins while the door is shut, and the years it spends. */
export function beforeSeclusion(g: GameContext, termId: string, now: number): NotReady[] {
  const s = g.state;
  const term = SECLUSION_BY_ID[termId];
  if (!term) return [];
  const out: NotReady[] = [];
  const sec = termRealSeconds(s, term);
  const until = now + sec * 1000;

  const jobs = s.activityQueue.length;
  if (jobs > 0) out.push({ text: `${jobs} ${jobs === 1 ? 'job waits' : 'jobs wait'} in your queue.`, cost: `only meditation goes on behind the door: the rest waits until it opens, in ${span(sec)}` });

  const wb = s.worldBoss;
  if (wb.slainAt !== null) {
    const back = wb.slainAt + WORLD_BOSS_RESPAWN_HOURS * 3600_000;
    if (back > now && back < until) out.push({ text: `The world boss returns in ${span((back - now) / 1000)}, while the door is shut.`, cost: 'its first hours go by without you, unless you leave early' });
  }
  const fest = upcomingFestivals(now).find((f) => f.start > now && f.start < until);
  if (fest) out.push({ text: `The ${fest.def.name} begins in ${span((fest.start - now) / 1000)}, while the door is shut.`, cost: 'you miss its start, unless you leave early' });

  const years = term.days / 365;
  const remaining = deathAge(s, g.mods()) - s.player.ageYears;
  if (Number.isFinite(remaining) && remaining > 0 && years > remaining * 0.25) {
    out.push({ text: `The term spends about ${Math.round(years)} of the ${Math.floor(remaining)} years you have left.`, cost: 'years a breakthrough or a longevity pill would have to give back' });
  }
  return out;
}

/** Before leaving a secret realm: the guardian not faced, supplies unspent, and no way back into this opening. */
export function beforeLeavingRealm(g: GameContext, now: number): NotReady[] {
  const run = g.state.secretRealms.run;
  if (!run) return [];
  const def = realmDef(g.state, run.realmId);
  if (!def) return [];
  const out: NotReady[] = [];
  if (run.floor < def.floors) out.push({ text: `You are on floor ${run.floor} of ${def.floors}; the guardian waits below.`, cost: "the deeper floors and the guardian's spoils" });
  else if (run.event.type === 'guardian' && !run.event.resolved) out.push({ text: 'The guardian stands before you, not yet faced.', cost: "the guardian's spoils" });
  if (run.supplies > 0) out.push({ text: `${run.supplies} ${run.supplies === 1 ? 'supply' : 'supplies'} left unspent.`, cost: 'they stay behind' });
  if (run.closesAt > now) out.push({ text: `This opening stays open another ${span((run.closesAt - now) / 1000)}.`, cost: 'you cannot enter it again once you step out' });
  return out;
}
