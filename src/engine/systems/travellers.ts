import { STORY_BEAT_BY_ID } from '../../data/story';
import { masked } from './maskFace';
import { DAY_REAL_SEC } from '../../data/time';
import { BONDS, TALK_EVERY_DAYS, TRAVELLERS, TRAVELLER_BY_ID, TRAVELLER_LINES, type BondDef, type ChoiceCondition, type TravellerCtx, type TravellerDef } from '../../data/travellers';
import { pickLine, saltOf, type Line } from '../../data/linePicker';
import { RIVAL_BY_ID } from '../../data/rivals';
import { rivalCultivation } from './rivals';
import { KEEPSAKES, STORY_PLAYS, type KeepsakeDef } from '../../data/storyPlay';
import type { ModifierSource } from '../modifiers';
import type { GameContext, GameState } from '../state';

// People from the story who travel with you for a while (data/travellers.ts, roadmap stage 45,
// release 2). Kept apart from systems/story.ts, which reaches the page unlocks: the modifiers read
// this file, and that road would loop back on itself.

/** The choice made at a beat once told, or the story's first road for someone who was never asked. */
function made(state: GameState, beat: string): string | null {
  if (!state.story.seen.includes(beat)) return null;
  return state.story.choices[beat] ?? STORY_BEAT_BY_ID[beat]?.default ?? null;
}

function holds(state: GameState, c: ChoiceCondition): boolean {
  const m = made(state, c.beat);
  return m !== null && c.choice.includes(m);
}

/** Whether a choice of yours has sent this traveller away. */
function sentAway(state: GameState, t: TravellerDef): boolean {
  return (t.leaveIf ?? []).some((c) => holds(state, c));
}

/** Whether this traveller's road with you has come to its end, by realm, by story or by choice. */
function roadEnded(state: GameState, t: TravellerDef): boolean {
  return state.player.realm >= t.leaveAt || (t.leaveAfter ?? []).some((id) => state.story.seen.includes(id)) || sentAway(state, t);
}

/** Who travels with you now. */
export function travelling(state: GameState): TravellerDef[] {
  const st = state.story;
  return TRAVELLERS.filter(
    (t) =>
      t.joinAfter.some((id) => st.seen.includes(id)) &&
      (t.if ?? []).every((c) => holds(state, c)) &&
      !roadEnded(state, t) &&
      !st.parted.includes(t.id),
  );
}

/** Their help, while they travel with you, and the story's keepsakes this life has earned. */
export function travellerSources(state: GameState): ModifierSource[] {
  return [
    // A mask travels alone (systems/maskFace.ts): those who know your face do not walk with it.
    ...(masked(state) ? [] : travelling(state)).map((t) => ({ source: `${t.name}, travelling with you`, modifiers: t.modifiers })),
    ...keepsakes(state).map((k) => ({ source: k.name, modifiers: k.modifiers })),
  ];
}

/**
 * The story's keepsakes this life holds (data/storyPlay.ts): one for each scene played well, and the
 * few a choice gives. Worked out from the story, so nothing is handed out twice.
 */
export function keepsakes(state: GameState): KeepsakeDef[] {
  const st = state.story;
  return KEEPSAKES.filter((k) => {
    if (k.forChoice && made(state, k.forChoice.beat) === k.forChoice.choice) return true;
    return Object.entries(st.played).some(([beat, how]) => how === 'good' && STORY_PLAYS[beat]?.keepsake === k.id);
  });
}

/** What the game remembers about you and this traveller, as their lines read it. */
export function travellerCtx(state: GameState, t: TravellerDef): TravellerCtx {
  const rec = state.rivals[t.id];
  const rival = RIVAL_BY_ID[t.id];
  let ahead = false;
  if (rival) {
    const c = rivalCultivation(state, rival);
    ahead = state.player.realm * 10 + state.player.stage > c.realm * 10 + c.stage;
  }
  return {
    talks: state.story.talks,
    realm: state.player.realm,
    leaveAt: t.leaveAt,
    won: rec?.wins ?? 0,
    lost: rec?.losses ?? 0,
    grudge: rec?.grudge ?? 0,
    ahead,
    choice: (beat) => made(state, beat),
  };
}

/**
 * The line a traveller says on their `turn`th time of speaking: one that fits what you have done
 * together if there is one, else the plain rotation, and never the same line twice running.
 */
export function travellerLine(state: GameState, t: TravellerDef, turn: number): string {
  const lines: Line<TravellerCtx>[] = [...t.talk.map((text) => ({ text })), ...(TRAVELLER_LINES[t.id] ?? [])];
  return pickLine(lines, travellerCtx(state, t), turn, saltOf(t.id)) ?? t.talk[0];
}

/**
 * Who has joined and who has gone since the last look, each said in the Chronicle, and now and then
 * a line from one of them on the road. Cheap: seven travellers.
 */
export function tickTravellers(g: GameContext): void {
  const s = g.state;
  const st = s.story;
  const now = travelling(s).map((t) => t.id);
  for (const id of st.company) {
    if (now.includes(id) || st.parted.includes(id)) continue;
    const t = TRAVELLER_BY_ID[id];
    if (t) g.log(`🧭 ${sentAway(s, t) && t.sentAway ? t.sentAway : t.leaves}`, 'realm');
  }
  for (const id of now) if (!st.company.includes(id)) g.log(`🧭 ${TRAVELLER_BY_ID[id].joins}`, 'realm');
  const joined = now.some((id) => !st.company.includes(id));
  st.company = now;

  const day = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  // Nobody speaks the day they join: the join line is enough for one day.
  if (joined) st.talkDay = day;
  if (!now.length || day - st.talkDay < TALK_EVERY_DAYS) return;
  st.talkDay = day;
  const t = TRAVELLER_BY_ID[now[st.talks % now.length]];
  g.log(`🧭 ${travellerLine(s, t, Math.floor(st.talks / now.length))}`, 'info');
  st.talks++;
}

/** Part ways with a traveller before their road ends. They do not come back in this life. */
export function partWays(g: GameContext, id: string): boolean {
  const s = g.state;
  const t = TRAVELLER_BY_ID[id];
  if (!t || !travelling(s).some((x) => x.id === id)) return false;
  s.story.parted.push(id);
  s.story.company = s.story.company.filter((x) => x !== id);
  g.log(`🧭 You part ways with ${t.name}. ${t.name} goes on alone.`, 'realm');
  g.invalidate();
  return true;
}

/** What a traveller is doing in this life: with you, gone their own way, or not met yet. */
export function travellerStatus(state: GameState, t: TravellerDef): 'with' | 'parted' | 'gone' | 'sent' | 'unmet' {
  if (state.story.parted.includes(t.id)) return 'parted';
  const met = t.joinAfter.some((id) => state.story.seen.includes(id)) && (t.if ?? []).every((c) => holds(state, c));
  if (!met) return sentAway(state, t) ? 'sent' : 'unmet';
  if (sentAway(state, t)) return 'sent';
  return roadEnded(state, t) ? 'gone' : 'with';
}

export interface Bond {
  def: BondDef;
  text: string;
}

/** Bonds and debts: every story choice that still stands in this life, said as it stands now. */
export function bonds(state: GameState): Bond[] {
  // A decision taken for an older save at a scene it climbed past unread binds it to nothing it never lived.
  const unlived = (beat: string) => !state.story.choices[beat] && state.story.passed.includes(beat);
  return BONDS.filter((b) => !unlived(b.beat) && made(state, b.beat) === b.choice).map((def) => ({
    def,
    text: def.until && state.story.seen.includes(def.until) ? (def.then ?? def.text) : def.text,
  }));
}
