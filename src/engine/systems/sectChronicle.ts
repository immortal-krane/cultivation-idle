import type { GameContext } from '../state';

/** A line in your sect's chronicle (the sect page's Chronicle tab), newest first, forty kept. */
export function sectLog(ctx: GameContext, text: string): void {
  const log = ctx.state.ownSect.log;
  log.unshift({ at: ctx.state.lastUpdate, text });
  if (log.length > 40) log.length = 40;
}
