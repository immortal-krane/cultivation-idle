import { MONSTERS, PATHS } from '../../data/combat';
import { realmStageName } from '../../data/realms';
import { SAVE_VERSION, type GameState } from '../state';
import { activityLabel } from './away';
import { currentRequirement } from './cultivation';

/**
 * A short bug report (the roadmap's "Between the stages": a Report Bug button). It says the build,
 * the page, where the cultivator stands and what they were doing, with the few numbers that most
 * often explain a problem. It never holds the account, the cultivator's name, chats or the save:
 * only what is written here, which the player reads before copying it.
 */
export interface ReportContext {
  /** The page open when the report was asked for. */
  page: string;
  version: string;
  built: string;
  /** web or itch. */
  edition: string;
  /** The window's size, which says phone or computer without naming the device. */
  width: number;
  height: number;
}

const round = (n: number) => (Number.isFinite(n) ? Math.round(n).toLocaleString('en-US') : String(n));

export function bugReport(state: GameState, ctx: ReportContext, expected: string, happened: string): string {
  const p = state.player;
  const lines = [
    'Ascendant Dao bug report',
    `Build: ${ctx.version}, built ${ctx.built}, ${ctx.edition}`,
    `Screen: ${ctx.width}×${ctx.height} (${ctx.width < 768 ? 'phone size' : 'computer size'})`,
    `Page: ${ctx.page}`,
    `Realm: ${realmStageName(p.realm, p.stage)}, life ${state.legacy.lives + 1}, ${PATHS[p.activePath]?.name ?? p.activePath} path`,
    `Doing: ${activityLabel(state.action)}`,
    `Queue: ${state.activityQueue.length} ${state.activityQueue.length === 1 ? 'job' : 'jobs'}`,
    `Numbers: cultivation ${round(p.cultivation)} of ${round(currentRequirement(state))}, vitality ${round(p.hp)}, qi ${round(p.qi)}, toxicity ${round(p.toxicity)}`,
  ];
  if (state.lastDefeat) lines.push(`Last fight lost: to ${MONSTERS[state.lastDefeat.monsterId]?.name ?? state.lastDefeat.monsterId}`);
  lines.push(`Save version: ${SAVE_VERSION}`);
  lines.push('', `What happened: ${happened.trim() || '(not said)'}`, `What I expected: ${expected.trim() || '(not said)'}`);
  return lines.join('\n');
}
